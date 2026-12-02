// @vitest-environment jsdom
// Sync only what changed: what is read from the server, and when.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { syncCollection, newestStamp, countsAgree, FULL_EVERY, OVERLAP_MS } from '../../services/deltaSync';
import { staleTrashIds } from '../../hooks/useFirestoreData';

const ts = (ms) => ({ toMillis: () => ms });
const doc = (id, ms, pending = false) => ({
  id, data: () => ({ name: id }), get: (k) => (k === 'updatedAt' && ms != null ? ts(ms) : undefined),
  metadata: { hasPendingWrites: pending },
});
const snap = (docs) => ({ docs, size: docs.length, empty: docs.length === 0 });
const flush = () => new Promise((r) => setTimeout(r, 0));

function fakeFs({ cache = [], server = [], count, offline = false } = {}) {
  const calls = { cacheListen: 0, fullListen: 0, delta: [], fromServer: 0, count: 0 };
  const fs = {
    calls,
    query: (ref, filter) => ({ ref, filter }),
    where: (field, op, value) => ({ field, op, value }),
    fromMillis: (ms) => ms,
    onSnapshot: (q, opts, next) => { calls.cacheListen++; expect(opts.source).toBe('cache'); next(snap(cache)); return () => {}; },
    listen: (q, name, next) => {
      if (q.filter) calls.delta.push(q.filter.value); else { calls.fullListen++; next(snap(server)); }
      return () => {};
    },
    getDocsFromCache: async () => snap(cache),
    getDocsFromServer: async () => { if (offline) throw { code: 'unavailable' }; calls.fromServer++; return snap(server); },
    getCountFromServer: async () => { if (offline) throw { code: 'unavailable' }; calls.count++; return { data: () => ({ count: count ?? server.length }) }; },
    report: vi.fn(),
  };
  return fs;
}

const NOW = 1_800_000_000_000;
const KEY = 'et.sync.full.transactions.u1';
const start = (fs, onDocs = () => {}) => syncCollection({ uid: 'u1', name: 'transactions', ref: 'txns', fs, onDocs, now: () => NOW });

describe('sync only what changed', () => {
  beforeEach(() => localStorage.clear());

  it('a device that never read its ledger reads it all once, then listens for changes only', async () => {
    const server = [doc('a', NOW - 5000), doc('b', NOW - 1000)];
    const fs = fakeFs({ server });
    const seen = [];
    start(fs, (docs) => seen.push(docs.length));
    await flush();
    expect(seen).toEqual([0]);                 // nothing shown before the server answered (cache attaches after)
    expect(fs.calls.fromServer).toBe(1);
    expect(fs.calls.delta).toEqual([NOW - 1000 - OVERLAP_MS]);
    expect(localStorage.getItem(KEY)).toBe(String(NOW));
  });

  it('an ordinary open: shows this device’s copy at once, one count, changes only', async () => {
    localStorage.setItem(KEY, String(NOW - 864e5));
    const cache = [doc('a', NOW - 9000), doc('b', NOW - 2000)];
    const fs = fakeFs({ cache, server: cache });
    const seen = [];
    start(fs, (docs) => seen.push(docs.length));
    expect(seen).toEqual([]);                  // async start
    await flush();
    expect(seen[0]).toBe(2);
    expect(fs.calls.count).toBe(1);
    expect(fs.calls.fromServer).toBe(0);       // nothing re-read
    expect(fs.calls.fullListen).toBe(0);
    expect(fs.calls.cacheListen).toBe(1);
    expect(fs.calls.delta).toEqual([NOW - 2000 - OVERLAP_MS]);
  });

  it('counts differ (deleted elsewhere while closed): the whole ledger is read once', async () => {
    localStorage.setItem(KEY, String(NOW - 864e5));
    const fs = fakeFs({ cache: [doc('a', 1), doc('b', 2)], server: [doc('a', 1)] });
    start(fs);
    await flush();
    expect(fs.calls.fromServer).toBe(1);
    expect(localStorage.getItem(KEY)).toBe(String(NOW));
  });

  it('a full read at least every two weeks', async () => {
    localStorage.setItem(KEY, String(NOW - FULL_EVERY - 1));
    const cache = [doc('a', 1)];
    const fs = fakeFs({ cache, server: cache });
    start(fs);
    await flush();
    expect(fs.calls.count).toBe(0);
    expect(fs.calls.fromServer).toBe(1);
  });

  it('offline with a copy on the device: shows it and keeps the change listener', async () => {
    localStorage.setItem(KEY, String(NOW - 864e5));
    const fs = fakeFs({ cache: [doc('a', 1000)], offline: true });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    start(fs);
    await flush();
    expect(fs.calls.cacheListen).toBe(1);
    expect(fs.calls.fullListen).toBe(0);
    expect(fs.calls.delta).toHaveLength(1);
    warn.mockRestore();
  });

  it('offline with nothing on the device: falls back to the whole-collection listener', async () => {
    const fs = fakeFs({ offline: true, server: [doc('a', 1)] });
    const seen = [];
    start(fs, (docs) => seen.push(docs.length));
    await flush();
    expect(fs.calls.fullListen).toBe(1);
    expect(fs.calls.delta).toEqual([]);
    expect(seen).toEqual([1]);
  });

  it('stopped before the server answered: nothing is attached', async () => {
    const fs = fakeFs({ server: [doc('a', 1)] });
    const stop = start(fs);
    stop();
    await flush();
    expect(fs.calls.cacheListen + fs.calls.fullListen + fs.calls.delta.length).toBe(0);
  });

  it('helpers', () => {
    expect(newestStamp([doc('a', 5), doc('b', null), doc('c', 9)])).toBe(9);
    expect(newestStamp([])).toBe(0);
    expect(countsAgree(3, 3)).toBe(true);
    expect(countsAgree(2, 3)).toBe(false);
    expect(countsAgree(2, 3, 1)).toBe(true);     // one added here, not on the server yet
    expect(countsAgree(4, 3, 1)).toBe(false);
  });
});

describe('deleted on another device', () => {
  it('finds trashed entries still in the ledger', () => {
    const trash = [
      { id: 't1', itemType: 'expense', originalData: { id: 't1' } },
      { id: 'i1', itemType: 'income', originalData: { id: 'i1' } },
      { id: 'gone', itemType: 'expense', originalData: { id: 'gone' } },
      { id: 'b1', itemType: 'billing', originalData: { id: 'b1' } },
    ];
    expect(staleTrashIds(trash, [{ id: 't1' }, { id: 'b1' }], [{ id: 'i1' }])).toEqual([
      { kind: 'transaction', id: 't1' }, { kind: 'income', id: 'i1' },
    ]);
    expect(staleTrashIds([], [], [])).toEqual([]);
  });
});
