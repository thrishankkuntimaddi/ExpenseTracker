// ─── Payments that look like bills ───────────────────────────────
// Rent on the 5th, a gym, Netflix, an EMI, a SIP: paid once a month, on
// about the same day, for about the same amount — but typed by hand every
// time. Found here so the Bills page can offer to add each as a regular
// payment in one tap (reminders, one-tap Pay, the month's plan).
// Pure — unit-tested.
import { localDateKey, localMonthKey } from './dateHelpers';
import { categoryOf } from './categories';
import { rawOf } from './fx';

/* Everyday spending that repeats by habit, not by bill */
const NOT_BILLS = new Set(['food', 'groceries', 'transport', 'fuel', 'shopping', 'travel', 'gifts']);
const WINDOW_MONTHS = 4;        // this month and the three before
const MIN_MONTHS = 2;           // paid in at least this many of them
const AMOUNT_SLACK = 0.15;      // ±15 % of the usual amount
const DAY_SLACK = 6;            // paid within this many days of the usual day

export const normName = (s) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const shiftMonth = (mk, n) => { const [y, m] = mk.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Is this rule about the same payment as `key` (a normalised name)? */
function sameAs(rule, key) {
  const r = normName(rule?.name);
  if (!r || !key) return false;
  if (r === key) return true;
  const short = r.length < key.length ? r : key;
  return short.length >= 4 && (r.includes(key) || key.includes(r));
}

/**
 * Suggestions: [{ key, kind: 'expense'|'savings', name, amount, currency?,
 *   dayOfMonth, category?, savingsType?, accountId?, months, paidThisMonth }],
 * biggest first. `rules` are the recurring rules already set up; `dismissed`
 * the keys the person said aren't bills.
 */
export function suggestBills({ transactions = [], rules = [], categoryRules = {}, dismissed = [], todayKey }) {
  const thisMonth = todayKey.slice(0, 7);
  const window = new Set(Array.from({ length: WINDOW_MONTHS }, (_, i) => shiftMonth(thisMonth, -i)));
  const skip = new Set(dismissed);
  const groups = new Map();

  for (const view of transactions) {
    if (view?.type !== 'expense' && view?.type !== 'savings') continue;
    if (view.recurringId || view.isCarryForward || String(view.id ?? '').startsWith('rec_')) continue;
    const mk = localMonthKey(view.date);
    if (!window.has(mk)) continue;
    const name = normName(view.name);
    if (name.length < 3) continue;
    const key = `${view.type}:${name}`;
    const t = rawOf(view);   // in the currency it was paid in
    const g = groups.get(key) ?? { key, kind: view.type, name: String(view.name).trim(), items: [] };
    g.items.push({ mk, day: Number(localDateKey(view.date).slice(8)), date: localDateKey(view.date), amount: Number(t.amount) || 0, currency: t.currency, cat: view.type === 'expense' ? categoryOf(view, categoryRules) : null, savingsType: view.savingsType, accountId: view.accountId });
    groups.set(key, g);
  }

  const out = [];
  for (const g of groups.values()) {
    if (skip.has(g.key)) continue;
    const byMonth = new Map();
    for (const i of g.items) byMonth.set(i.mk, [...(byMonth.get(i.mk) ?? []), i]);
    if (byMonth.size < MIN_MONTHS) continue;
    if ([...byMonth.values()].some((list) => list.length > 1)) continue;   // more than once a month: a habit, not a bill
    const items = g.items.sort((a, b) => (a.date < b.date ? -1 : 1));
    const last = items.at(-1);
    if (last.mk < shiftMonth(thisMonth, -1)) continue;                     // stopped: not paid last month or this one
    if (items.some((i) => i.currency !== last.currency)) continue;
    const usual = median(items.map((i) => i.amount));
    if (!(usual > 0) || items.some((i) => Math.abs(i.amount - usual) > usual * AMOUNT_SLACK)) continue;
    const day = Math.round(median(items.map((i) => i.day)));
    if (items.some((i) => Math.abs(i.day - day) > DAY_SLACK)) continue;
    if (g.kind === 'expense' && NOT_BILLS.has(last.cat)) continue;
    if (rules.some((r) => sameAs(r, normName(g.name)))) continue;          // already a bill

    out.push({
      key: g.key, kind: g.kind, name: g.name, amount: last.amount,
      ...(last.currency ? { currency: last.currency } : {}),
      dayOfMonth: day,
      ...(g.kind === 'expense' && last.cat ? { category: last.cat } : {}),
      ...(g.kind === 'savings' ? { savingsType: last.savingsType ?? 'other' } : {}),
      ...(last.accountId ? { accountId: last.accountId } : {}),
      months: byMonth.size,
      paidThisMonth: byMonth.has(thisMonth),
    });
  }
  return out.sort((a, b) => b.amount - a.amount);
}

/**
 * The rule form's starting values for a suggestion. Paid already this month →
 * the rule starts next month, so it isn't asked for (or posted) twice.
 */
export function presetFromSuggestion(s, todayKey) {
  const [y, m] = todayKey.split('-').map(Number);
  const next = new Date(y, m, 1);
  const startDate = s.paidThisMonth
    ? `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-01`
    : todayKey;
  const { key: _k, months: _m, paidThisMonth: _p, ...rest } = s;
  return { ...rest, frequency: 'monthly', startDate };
}
