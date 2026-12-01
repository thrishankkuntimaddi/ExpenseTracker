import { describe, it, expect, vi } from 'vitest';
import {
  heldList, holdingState, heldEffects, heldByAccount, heldTotals, findHolding,
  makeMove, addKept, addMove, removeMove, markReached, updateHolding,
} from '../held';
import { accountBalances, accountEntries, homeBalance, materialise, starterAnchors, MAIN, CASH, anchorFor } from '../accounts';
import { netWorth } from '../netWorth';

const d = (day, month = 11) => new Date(2026, month, day, 12).toISOString();   // Dec 2026
const TODAY = '2026-12-10';

// Your own money: ₹8,000 in SBI, ₹500 cash — set on Dec 1
const ACCTS = {
  accounts: [
    { id: 'sbi', name: 'SBI', kind: 'bank', color: 1, opening: 8000, openingDate: '2026-12-01', anchoredAt: new Date(2026, 11, 1, 9).getTime() },
    { id: 'wallet', name: 'Cash', kind: 'cash', color: 3, opening: 500, openingDate: '2026-12-01', anchoredAt: new Date(2026, 11, 1, 9).getTime() },
  ],
  accountsLegacy: 'sbi',
};
const at = (day, h = 13) => new Date(2026, 11, day, h).getTime();
const mv = (o) => makeMove({ at: at(Number(o.date.slice(8, 10))), ...o });

const kept = (amount = 5000, day = 2, accountId = 'sbi') => addKept([], { person: 'Muzamil', move: mv({ id: 'm1', kind: 'in', amount, date: d(day), at: at(day), accountId }) });

describe('kept with me — Muzamil sends ₹5,000 to keep', () => {
  it('the bank shows ₹13,000, but ₹5,000 of it is his', () => {
    const settings = { ...ACCTS, held: kept() };
    const b = accountBalances([], [], settings, TODAY);
    const sbi = b.accounts.find((a) => a.id === 'sbi');
    expect(sbi.balance).toBe(13000);
    expect(sbi.held).toBe(5000);
    expect(sbi.heldBy).toEqual([{ holdingId: 'hm1', person: 'Muzamil', amount: 5000 }]);
    expect(b.total).toBe(13500);
    expect(b.held).toBe(5000);
  });

  it('Home never counts it as yours', () => {
    expect(homeBalance([], [], { held: kept() }, TODAY)).toBe(0);
  });

  it('owed, with me, on the way', () => {
    const s = holdingState(kept()[0]);
    expect(s).toMatchObject({ kept: 5000, back: 0, owed: 5000, withMe: 5000, onTheWay: 0, open: true });
    expect(s.where).toEqual([{ id: 'sbi', amount: 5000 }]);
    expect(heldTotals({ held: kept() })).toEqual({ owed: 5000, withMe: 5000, onTheWay: 0, people: 1 });
  });

  it('more later goes onto the same holding', () => {
    const list = addKept(kept(), { person: ' muzamil ', move: mv({ id: 'm2', kind: 'in', amount: 1000, date: d(3), accountId: 'sbi' }) });
    expect(list).toHaveLength(1);
    expect(holdingState(list[0]).owed).toBe(6000);
  });
});

describe('moving it — drawn out and kept as cash in the purse', () => {
  const list = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'move', amount: 5000, date: d(4), accountId: 'sbi', toAccountId: 'wallet' }));
  const settings = { ...ACCTS, held: list };

  it('the money moves, and so does whose it is', () => {
    const b = accountBalances([], [], settings, TODAY);
    const sbi = b.accounts.find((a) => a.id === 'sbi'), cash = b.accounts.find((a) => a.id === 'wallet');
    expect([sbi.balance, sbi.held]).toEqual([8000, 0]);
    expect([cash.balance, cash.held]).toEqual([5500, 5000]);
    expect(holdingState(list[0]).where).toEqual([{ id: 'wallet', amount: 5000 }]);
  });

  it('moving more than is there only moves what is his', () => {
    const l = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'move', amount: 7000, date: d(4), accountId: 'sbi', toAccountId: 'wallet' }));
    expect(holdingState(l[0]).where).toEqual([{ id: 'wallet', amount: 5000 }]);
  });
});

describe('giving it back', () => {
  it('in cash from the purse: closed', () => {
    const l = addMove(addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'move', amount: 5000, date: d(4), accountId: 'sbi', toAccountId: 'wallet' })),
      'hm1', mv({ id: 'm3', kind: 'out', amount: 5000, date: d(8), accountId: 'wallet' }));
    const s = holdingState(l[0]);
    expect(s).toMatchObject({ owed: 0, withMe: 0, back: 5000, open: false });
    const b = accountBalances([], [], { ...ACCTS, held: l }, TODAY);
    expect(b.accounts.find((a) => a.id === 'wallet').balance).toBe(500);
    expect(b.held).toBe(0);
  });

  it('by UPI from SBI while his cash sits in the purse: the purse cash becomes yours', () => {
    const l = addMove(addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'move', amount: 5000, date: d(4), accountId: 'sbi', toAccountId: 'wallet' })),
      'hm1', mv({ id: 'm3', kind: 'out', amount: 5000, date: d(8), accountId: 'sbi' }));
    const b = accountBalances([], [], { ...ACCTS, held: l }, TODAY);
    expect(b.accounts.find((a) => a.id === 'sbi').balance).toBe(3000);
    expect(b.accounts.find((a) => a.id === 'wallet')).toMatchObject({ balance: 5500, held: 0 });
    expect(b.total - b.held).toBe(8500);   // still all yours: 8,000 + 500
  });

  it('part of it: the rest stays his', () => {
    const l = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'out', amount: 2000, date: d(5), accountId: 'sbi' }));
    expect(holdingState(l[0])).toMatchObject({ owed: 3000, withMe: 3000, open: true });
  });

  it('through Preetham: stays open, on the way, until it reaches Muzamil', () => {
    let l = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'out', amount: 5000, date: d(6), accountId: 'sbi', via: 'person', viaName: ' Preetham ' }));
    expect(l[0].moves[1]).toMatchObject({ via: 'person', viaName: 'Preetham', reached: false });
    let s = holdingState(l[0]);
    expect(s).toMatchObject({ owed: 5000, withMe: 0, onTheWay: 5000, open: true });
    expect(s.transit.map((m) => m.id)).toEqual(['m2']);
    // The money left SBI the day it went to Preetham
    expect(accountBalances([], [], { ...ACCTS, held: l }, TODAY).accounts.find((a) => a.id === 'sbi').balance).toBe(8000);
    expect(heldTotals({ held: l })).toEqual({ owed: 5000, withMe: 0, onTheWay: 5000, people: 1 });

    l = markReached(l, 'hm1', 'm2', d(7));
    s = holdingState(l[0]);
    expect(s).toMatchObject({ owed: 0, onTheWay: 0, back: 5000, open: false });
    expect(l[0].moves[1].reachedDate).toBe(d(7));
    // and undone
    l = markReached(l, 'hm1', 'm2', null, false);
    expect(holdingState(l[0]).open).toBe(true);
    expect(l[0].moves[1].reachedDate).toBeUndefined();
  });

  it('"via" without a name is a direct give-back', () => {
    expect(makeMove({ id: 'x', kind: 'out', amount: 10, date: d(1), accountId: 'sbi', via: 'person', viaName: '  ' })).toMatchObject({ via: 'direct' });
  });

  it('gave back more than kept: closed, the extra is noted', () => {
    const l = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'out', amount: 5500, date: d(5), accountId: 'sbi' }));
    expect(holdingState(l[0])).toMatchObject({ owed: 0, over: 500, open: false });
  });
});

describe('accounts stay true', () => {
  it('kept before the balance was set is already in it; logged late counts', () => {
    // Dated Nov 30 (before the Dec 1 opening) but logged Dec 5 → counts
    const l = addKept([], { person: 'Muzamil', move: makeMove({ id: 'm1', kind: 'in', amount: 5000, date: new Date(2026, 10, 30, 12).toISOString(), at: at(5), accountId: 'sbi' }) });
    expect(accountBalances([], [], { ...ACCTS, held: l }, TODAY).accounts.find((a) => a.id === 'sbi').balance).toBe(13000);
    // …logged before the balance was set → it was already in that balance
    const early = addKept([], { person: 'Muzamil', move: makeMove({ id: 'm1', kind: 'in', amount: 5000, date: new Date(2026, 10, 30, 12).toISOString(), at: new Date(2026, 10, 30, 12).getTime(), accountId: 'sbi' }) });
    expect(accountBalances([], [], { ...ACCTS, held: early }, TODAY).accounts.find((a) => a.id === 'sbi').balance).toBe(8000);
  });

  it('setting the balance today keeps it what the bank says', () => {
    const settings = { ...ACCTS, held: kept(5000, 10) };
    const anchor = anchorFor('sbi', 13000, [], [], settings, TODAY);
    const s2 = { ...settings, accounts: settings.accounts.map((a) => (a.id === 'sbi' ? { ...a, ...anchor } : a)) };
    expect(accountBalances([], [], s2, TODAY).accounts.find((a) => a.id === 'sbi')).toMatchObject({ balance: 13000, held: 5000 });
  });

  it('before accounts are set up: Bank · UPI holds it, and setting up keeps it', () => {
    const inc = [{ id: 'i', type: 'income', name: 'Salary', amount: 8000, date: d(1) }];
    const settings = { held: kept(5000, 2, MAIN) };
    const b = accountBalances([], inc, settings, TODAY);
    expect(b.accounts.find((a) => a.id === MAIN)).toMatchObject({ balance: 13000, held: 5000 });
    expect(b.accounts.find((a) => a.id === CASH).balance).toBe(0);
    expect(homeBalance([], inc, settings, TODAY)).toBe(8000);
    // Home and the accounts agree once his money is taken out
    expect(b.total - b.held).toBe(8000);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 10, 18));
    const saved = { ...settings, accounts: materialise([], inc, settings, TODAY) };
    vi.useRealTimers();
    expect(accountBalances([], inc, saved, TODAY).accounts.find((a) => a.id === MAIN).balance).toBe(13000);
    // Kept on an earlier day: already inside the opening. Kept today: added by today's moves instead.
    expect(starterAnchors([], inc, settings, TODAY)[MAIN].opening).toBe(13000);
    const todays = { held: kept(5000, 10, MAIN) };
    expect(starterAnchors([], inc, todays, TODAY)[MAIN].opening).toBe(8000);
    expect(accountBalances([], inc, todays, TODAY).accounts.find((a) => a.id === MAIN).balance).toBe(13000);
  });

  it('a closed or removed account: his money falls back to where old entries go', () => {
    const settings = { ...ACCTS, held: kept(5000, 2, 'gone') };
    expect(accountBalances([], [], settings, TODAY).accounts.find((a) => a.id === 'sbi').held).toBe(5000);
  });

  it('the account sheet lists it, marked as his', () => {
    const l = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'out', amount: 5000, date: d(6), accountId: 'sbi', via: 'person', viaName: 'Preetham' }));
    const rows = accountEntries('sbi', [], [], { ...ACCTS, held: l });
    expect(rows.map((r) => [r.source, r.p, r.entry.name])).toEqual([
      ['held', -5000, 'Muzamil\'s money — via Preetham'],
      ['held', 5000, 'Muzamil\'s money — kept'],
    ]);
  });

  it('net worth: his money in your bank is not yours', () => {
    const nw = netWorth({ transactions: [], income: [], settings: { ...ACCTS, held: kept() }, todayKey: TODAY });
    expect(nw.liabilities.find((x) => x.key === 'held')).toMatchObject({ value: 5000 });
    expect(nw.netWorth).toBe(8500);
  });
});

describe('the list', () => {
  it('ignores junk and empty moves', () => {
    expect(heldList({ held: [null, { id: 'a' }, { id: 'b', person: 'X', moves: [{ id: 'z', kind: 'in', amount: 0 }, { id: 'y', kind: 'nope', amount: 5 }] }] }))
      .toEqual([{ id: 'b', person: 'X', moves: [] }]);
    expect(heldList({})).toEqual([]);
  });
  it('finds only open holdings by name', () => {
    const closed = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'out', amount: 5000, date: d(5), accountId: 'sbi' }));
    expect(findHolding(kept(), 'MUZAMIL')?.id).toBe('hm1');
    expect(findHolding(closed, 'Muzamil')).toBeNull();
  });
  it('removing the last move removes the holding; notes can be cleared', () => {
    expect(removeMove(kept(), 'hm1', 'm1')).toEqual([]);
    const l = updateHolding(updateHolding(kept(), 'hm1', { note: 'for his bike' }), 'hm1', { note: '' });
    expect(l[0].note).toBeUndefined();
  });
  it('effects and locations line up', () => {
    const l = addMove(kept(), 'hm1', mv({ id: 'm2', kind: 'move', amount: 2000, date: d(4), accountId: 'sbi', toAccountId: 'wallet' }));
    expect(heldEffects({ held: l }).map((e) => [e.id, e.p])).toEqual([['sbi', 500000], ['sbi', -200000], ['wallet', 200000]]);
    expect(Object.fromEntries([...heldByAccount({ held: l })].map(([k, v]) => [k, v[0].amount]))).toEqual({ sbi: 3000, wallet: 2000 });
  });
});
