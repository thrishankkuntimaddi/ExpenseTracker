// ─── Kept with me: other people's money you hold ─────────────────
// A friend sends you ₹5,000 to keep — their savings, not yours to spend.
// It sits in your bank (the bank shows ₹13,000) but Home, budgets and stats
// never count it as yours. Later you may move it (draw it out and keep it in
// your purse), and when they ask you give it back — cash, UPI, or through
// someone else ("Preetham, send it on to Muzamil"); then it stays open, "on
// the way", until it reaches them.
//
// settings.held = [{
//   id, person: 'Muzamil', note?, createdAt (ms),
//   moves: [{
//     id, kind: 'in' | 'move' | 'out', amount, date (ISO), at (ms, logged),
//     accountId      in: where it landed · move: from · out: paid from
//     toAccountId?   move: where it went
//     via?           out: 'direct' | 'person'
//     viaName?       out via person: who carries it ('Preetham')
//     reached?       out via person: it got to them (true) or not yet
//     reachedDate?   ISO, when it did
//     note?
//   }],
// }]
//
// Two things come out of the moves:
//   • what they do to your accounts — real money: in +, move −/+, out −.
//     utils/accounts.js adds these to the balances, so each bank shows
//     what the bank app says.
//   • where the person's money is now (location), replayed in order. A
//     give-back takes from the account it was paid from first, then from
//     wherever else their money was — paying Muzamil by UPI while his cash
//     sits in your purse turns that cash into yours.
// Kept out of transactions on purpose: it is neither income nor spending.

import { moneyScale } from './money';
const paise = (n) => Math.round((Number(n) || 0) * moneyScale());
const r2 = (p) => Math.round(p) / moneyScale() || 0;
const ms = (iso) => { const t = Date.parse(iso ?? ''); return Number.isFinite(t) ? t : 0; };

export const HELD_KINDS = {
  in:   { label: 'Kept with you' },
  move: { label: 'Moved' },
  out:  { label: 'Given back' },
};

/** Every holding, cleaned of anything malformed. */
export function heldList(settings) {
  const raw = settings?.held;
  if (!Array.isArray(raw)) return [];
  return raw.filter((h) => h && typeof h === 'object' && h.id && typeof h.person === 'string')
    .map((h) => ({ ...h, moves: Array.isArray(h.moves) ? h.moves.filter((m) => m && m.id && HELD_KINDS[m.kind] && paise(m.amount) > 0) : [] }));
}

/** Moves in the order they happened (date, then when logged). */
export const orderedMoves = (h) => [...(h?.moves ?? [])].sort((a, b) => ms(a.date) - ms(b.date) || (a.at ?? 0) - (b.at ?? 0));

const same = (id) => id;

/** Take `p` paise of the person's money out of `loc`, from `first` first, then the biggest piles. Returns what was found. */
function take(loc, first, p) {
  let left = p;
  const from = (id) => {
    const have = loc.get(id) ?? 0;
    const n = Math.min(have, left);
    if (n > 0) { loc.set(id, have - n); left -= n; }
  };
  if (first != null) from(first);
  [...loc.entries()].sort((a, b) => b[1] - a[1]).forEach(([id]) => { if (left > 0) from(id); });
  return p - left;
}

/**
 * One holding, worked out.
 * `resolve(accountId)` maps an id to an account that exists (closed or deleted → where it belongs).
 * @returns {{ kept, back, owed, withMe, onTheWay, over, where: Array<{ id, amount }>, transit: Array<move>, open, lastDate, moves }}
 *   kept     everything they gave you to keep
 *   back     what has reached them
 *   owed     what you still owe them (kept − back)
 *   withMe   what of theirs sits in your accounts now
 *   onTheWay sent through someone, not there yet
 *   over     given back beyond what you kept (your own money)
 */
export function holdingState(h, resolve = same) {
  const loc = new Map();
  let kept = 0, back = 0, sent = 0, transit = 0;
  const transitMoves = [];
  const moves = orderedMoves(h);
  moves.forEach((m) => {
    const p = paise(m.amount);
    const acc = resolve(m.accountId);
    if (m.kind === 'in') {
      kept += p;
      loc.set(acc, (loc.get(acc) ?? 0) + p);
    } else if (m.kind === 'move') {
      const to = resolve(m.toAccountId);
      if (!to || to === acc) return;
      const n = take(loc, acc, p);
      if (n > 0) loc.set(to, (loc.get(to) ?? 0) + n);
    } else if (m.kind === 'out') {
      sent += p;
      take(loc, acc, p);
      if (m.via === 'person' && !m.reached) { transit += p; transitMoves.push(m); } else back += p;
    }
  });
  const withMe = [...loc.values()].reduce((s, v) => s + v, 0);
  const owedP = kept - back;
  return {
    kept: r2(kept), back: r2(back),
    owed: r2(Math.max(0, owedP)),
    withMe: r2(withMe),
    onTheWay: r2(transit),
    over: r2(Math.max(0, sent - kept)),
    where: [...loc.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([id, v]) => ({ id, amount: r2(v) })),
    transit: transitMoves,
    open: owedP > 0 || transit > 0,
    lastDate: moves.length ? moves[moves.length - 1].date : null,
    moves,
  };
}

/**
 * What every move does to your accounts (real money), for the balances:
 * [{ id: accountId, key: ISO date, p: paise, at, holding, move }]
 */
export function heldEffects(settings, resolve = same) {
  const out = [];
  heldList(settings).forEach((h) => h.moves.forEach((m) => {
    const p = paise(m.amount);
    const acc = resolve(m.accountId);
    const push = (id, v) => out.push({ id, date: m.date, p: v, at: m.at ?? 0, holding: h, move: m });
    if (m.kind === 'in') push(acc, p);
    else if (m.kind === 'out') push(acc, -p);
    else if (m.kind === 'move') {
      const to = resolve(m.toAccountId);
      if (to && to !== acc) { push(acc, -p); push(to, p); }
    }
  }));
  return out;
}

/** Map(accountId → [{ holdingId, person, amount }]) — whose money sits in each account now. */
export function heldByAccount(settings, resolve = same) {
  const map = new Map();
  heldList(settings).forEach((h) => {
    holdingState(h, resolve).where.forEach(({ id, amount }) => {
      if (!map.has(id)) map.set(id, []);
      map.get(id).push({ holdingId: h.id, person: h.person, amount });
    });
  });
  return map;
}

/** Across everyone: { owed, withMe, onTheWay, people } */
export function heldTotals(settings, resolve = same) {
  let owed = 0, withMe = 0, onTheWay = 0, people = 0;
  heldList(settings).forEach((h) => {
    const s = holdingState(h, resolve);
    if (!s.open) return;
    people += 1;
    owed += paise(s.owed); withMe += paise(s.withMe); onTheWay += paise(s.onTheWay);
  });
  return { owed: r2(owed), withMe: r2(withMe), onTheWay: r2(onTheWay), people };
}

/** The open holding for this person (names match ignoring case and spaces), if any. */
export function findHolding(list, person) {
  const k = String(person ?? '').trim().toLowerCase();
  return k ? list.find((h) => h.person.trim().toLowerCase() === k && holdingState(h).open) ?? null : null;
}

/* ── Changes (pure: list in, list out) ────────────────────────── */

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && v !== null));

/** A move, with only the fields it needs. */
export function makeMove({ id, kind, amount, date, at = Date.now(), accountId, toAccountId, via, viaName, note }) {
  const base = { id, kind, amount: r2(paise(amount)), date, at, accountId, note: note?.trim() || undefined };
  if (kind === 'move') return clean({ ...base, toAccountId });
  if (kind === 'out') {
    const byPerson = via === 'person' && viaName?.trim();
    return clean({ ...base, via: byPerson ? 'person' : 'direct', ...(byPerson ? { viaName: viaName.trim(), reached: false } : {}) });
  }
  return clean(base);
}

/** Money kept for `person`: added to their open holding, or a new one. */
export function addKept(list, { holdingId, person, note, move, now = Date.now() }) {
  const name = String(person ?? '').trim();
  const open = holdingId ? list.find((h) => h.id === holdingId) : findHolding(list, name);
  if (open) return list.map((h) => (h.id === open.id ? { ...h, moves: [...(h.moves ?? []), move] } : h));
  return [...list, clean({ id: `h${move.id}`, person: name, note: note?.trim() || undefined, createdAt: now, moves: [move] })];
}

export const addMove = (list, holdingId, move) => list.map((h) => (h.id === holdingId ? { ...h, moves: [...(h.moves ?? []), move] } : h));
export const removeMove = (list, holdingId, moveId) => list
  .map((h) => (h.id === holdingId ? { ...h, moves: (h.moves ?? []).filter((m) => m.id !== moveId) } : h))
  .filter((h) => h.moves.length > 0);
export const markReached = (list, holdingId, moveId, date, reached = true) => list.map((h) => (h.id !== holdingId ? h : {
  ...h,
  moves: (h.moves ?? []).map((m) => (m.id !== moveId ? m : reached ? { ...m, reached: true, reachedDate: date } : (({ reachedDate: _d, ...rest }) => ({ ...rest, reached: false }))(m))),
}));
export const updateHolding = (list, holdingId, patch) => list.map((h) => (h.id === holdingId ? clean({ ...h, ...patch }) : h));
export const removeHolding = (list, holdingId) => list.filter((h) => h.id !== holdingId);
