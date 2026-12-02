// ─── Sync only what changed ──────────────────────────────────────
// A live listener on a whole collection is billed one read per document
// every time it starts after more than 30 minutes away — so every app open
// re-read every entry the person ever made. Instead, for the big ledgers
// (transactions, income):
//
//   1. The page shows what this device already has: a listener on the
//      on-device cache only (source: 'cache'), which costs no reads and still
//      sees every local write, every change another query brings in, and
//      every server acknowledgement.
//   2. A count query (one read per 1,000 entries) checks that the device has
//      as many entries as the server. If not (entries deleted elsewhere while
//      the app was closed, a cleared cache) — or this device has never read
//      the whole ledger, or not for FULL_EVERY — the whole ledger is read once.
//   3. A small live listener asks the server only for entries changed since
//      the newest one this device has (every write stamps updatedAt with the
//      server's time, services/firestore.js); what it brings lands in the
//      cache, and so on the page.
//
// Anything going wrong falls back to the old way: one live listener on the
// whole collection. A device that has never read its ledger waits for the
// server before showing anything — an empty first paint would look like a
// new account (tour, empty-state notes, recurring posts).
// When this device last read a whole ledger (localStorage can be missing or throw)
const storage = {
  get(k) { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } },
  set(k, v) { try { globalThis.localStorage?.setItem(k, v); } catch { /* private window */ } },
};

export const FULL_EVERY = 14 * 864e5;   // re-read everything at least this often
export const OVERLAP_MS = 10 * 60e3;    // ask for a little before the newest stamp

const fullKey = (uid, name) => `et.sync.full.${name}.${uid}`;

/** Newest updatedAt (ms) among snapshot docs; 0 when none has one. */
export function newestStamp(docs) {
  let max = 0;
  for (const d of docs ?? []) {
    const v = d.get ? d.get('updatedAt') : d.updatedAt;
    const ms = typeof v?.toMillis === 'function' ? v.toMillis() : 0;
    if (ms > max) max = ms;
  }
  return max;
}

/** Does the server's count agree with this device? Writes still on their way
    (added here, not yet on the server) may make the device hold a few more. */
export function countsAgree(serverCount, cachedCount, pending = 0) {
  return serverCount === cachedCount || (pending > 0 && serverCount <= cachedCount && serverCount >= cachedCount - pending);
}

/**
 * Keep one collection on screen while reading as little as possible.
 * `fs` holds the Firestore functions (injected, so tests can stand in):
 *   { query, where, onSnapshot, listen, getDocsFromCache, getDocsFromServer,
 *     getCountFromServer, fromMillis, report }
 * onDocs(snapshotDocs) fires with every document in the collection.
 * Returns unsubscribe.
 */
export function syncCollection({ uid, name, ref, fs, onDocs, now = () => Date.now() }) {
  let stopped = false;
  let unsubCache = null;
  let unsubDelta = null;
  const all = fs.query(ref);

  const attachCache = () => {
    if (stopped || unsubCache) return;
    unsubCache = fs.onSnapshot(all, { source: 'cache' },
      (snap) => onDocs(snap.docs),
      (err) => fs.report(err, name));
  };
  const attachDelta = (newestMs) => {
    if (stopped || unsubDelta) return;
    const since = fs.fromMillis(Math.max(0, newestMs - OVERLAP_MS));
    unsubDelta = fs.listen(fs.query(ref, fs.where('updatedAt', '>=', since)), name, () => {});
  };
  // The old way: the whole collection, live from the server
  const fallback = () => {
    if (stopped) return;
    unsubCache?.();
    unsubCache = fs.listen(all, name, (snap) => onDocs(snap.docs));
  };

  (async () => {
    let cached = null;
    try { cached = await fs.getDocsFromCache(all); } catch { cached = null; }
    if (stopped) return;

    const last = Number(storage.get(fullKey(uid, name))) || 0;
    const haveCache = !!cached && !cached.empty;
    const needFull = !haveCache || !last || now() - last > FULL_EVERY;
    if (haveCache) attachCache();          // instant first paint from this device

    let newest = haveCache ? newestStamp(cached.docs) : 0;
    try {
      let readAll = needFull;
      if (!readAll) {
        const pending = cached.docs.filter((d) => d.metadata?.hasPendingWrites).length;
        const count = (await fs.getCountFromServer(all)).data().count;
        readAll = !countsAgree(count, cached.size, pending);
      }
      if (stopped) return;
      if (readAll) {
        const fresh = await fs.getDocsFromServer(all);   // also clears what was deleted elsewhere
        if (stopped) return;
        storage.set(fullKey(uid, name), String(now()));
        newest = Math.max(newest, newestStamp(fresh.docs));
      }
    } catch (err) {
      if (stopped) return;
      // Offline or refused: with entries on this device, show them and let the
      // small listener catch up when the connection is back
      if (!haveCache) { fallback(); return; }
      console.warn(`[sync] ${name}: server check failed, using this device's copy`, err?.code ?? err);
    }
    attachCache();
    attachDelta(newest);
  })();

  return () => { stopped = true; unsubCache?.(); unsubDelta?.(); };
}
