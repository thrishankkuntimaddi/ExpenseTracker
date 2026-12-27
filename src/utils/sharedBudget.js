// ─── Shared budgets (couples, families) ──────────────────────────
// One monthly limit several people spend against. Each person's app works
// out their OWN spending for the month — in the categories the budget
// counts, in the budget's currency — and shares only those totals
// (services/sharedBudgets.js). Nobody sees anyone else's entries.
// Pure — unit-tested.
import { localMonthKey, localDateKey } from './dateHelpers';
import { categoryOf } from './categories';
import { rawOf } from './fx';
import { roundMoney } from './money';

export const MAX_MEMBERS = 8;
const r3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;   // sums and comparisons, any currency

/** Spending that counts towards a shared budget: everyday expenses (not moves between accounts, not carry-forward, not paid from savings). */
export const countsForBudget = (t) => t?.type === 'expense' && !t.isCarryForward && t.paidFrom !== 'savings';

/**
 * This person's spending in `month` for the budget: { total, cats: { key: amount } }.
 * `categories` empty → every category. Entries are views (utils/fx) in
 * `displayCurrency`; when the budget is in another currency each one is
 * converted at its own day's rate with `rate(from, to, dayKey)`. An entry
 * whose rate isn't known yet is left out rather than counted wrong.
 */
export function mySpend(transactions = [], { month, categories = [], currency, displayCurrency, categoryRules = {}, rate }) {
  const only = categories.length ? new Set(categories) : null;
  const cats = {};
  let total = 0;
  for (const t of transactions) {
    if (!countsForBudget(t) || localMonthKey(t.date) !== month) continue;
    const cat = categoryOf(t, categoryRules);
    if (only && !only.has(cat)) continue;
    let amount = Number(t.amount) || 0;
    if (currency && displayCurrency && currency !== displayCurrency) {
      const raw = rawOf(t);
      const from = raw.currency ?? displayCurrency;
      const k = from === currency ? 1 : rate?.(from, currency, localDateKey(t.date));
      if (!k) continue;
      amount = (Number(raw.amount) || 0) * k;
    }
    if (!amount) continue;
    total += amount;
    cats[cat] = (cats[cat] ?? 0) + amount;
  }
  const own = currency ?? displayCurrency;
  return { total: roundMoney(total, own), cats: Object.fromEntries(Object.entries(cats).map(([k, v]) => [k, roundMoney(v, own)]).filter(([, v]) => v)) };
}

/** Same totals? (so nothing is written when nothing changed) */
export function sameSpend(a, b) {
  if (!a || !b || r3(a.total) !== r3(b.total)) return false;
  const ka = Object.keys(a.cats ?? {}), kb = Object.keys(b.cats ?? {});
  return ka.length === kb.length && ka.every((k) => r3(a.cats[k]) === r3(b.cats?.[k]));
}

/**
 * The budget, everyone together, for one month.
 * `spend`: the month's spend docs [{ uid, total, cats }]; only people still on
 * the budget count. → { spent, limit, left, pct, over, people: [{ uid, name, photo, amount, share, me }], cats: [{ key, amount }] }
 */
export function combine(budget, spend = [], myUid) {
  const members = budget?.memberUids ?? [];
  const byUid = new Map(spend.filter((s) => members.includes(s.uid)).map((s) => [s.uid, s]));
  const spent = r3(members.reduce((s, uid) => s + (Number(byUid.get(uid)?.total) || 0), 0));
  const limit = Number(budget?.limit) || 0;
  const cats = {};
  byUid.forEach((s) => Object.entries(s.cats ?? {}).forEach(([k, v]) => { cats[k] = (cats[k] ?? 0) + (Number(v) || 0); }));
  const people = members.map((uid) => {
    const amount = r3(byUid.get(uid)?.total);
    const p = budget?.people?.[uid] ?? {};
    return { uid, name: p.name || 'Someone', photo: p.photo || null, amount, share: spent > 0 ? amount / spent : 0, me: uid === myUid };
  }).sort((a, b) => b.amount - a.amount);
  return {
    spent, limit, left: r3(limit - spent), pct: limit > 0 ? spent / limit : 0, over: limit > 0 && spent > limit,
    people,
    cats: Object.entries(cats).map(([key, amount]) => ({ key, amount: r3(amount) })).filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount),
  };
}

/** Where the month is heading at today's pace (this month only, from the
    7th — a couple of days of rent and groceries say nothing about the month). */
export function paceFor(spent, monthKey, todayKey, currency) {
  if (todayKey.slice(0, 7) !== monthKey) return null;
  const [y, m] = monthKey.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const day = Number(todayKey.slice(8));
  if (day < 7) return null;
  return { projected: roundMoney((spent / Math.max(1, day)) * days, currency), daysLeft: days - day };
}

/* ── Invites ─────────────────────────────────────────────────────── */
const ID_RE = /^[A-Za-z0-9]{16,40}$/;

/** A pasted link (…/join?budget=<id>) or a bare code → the budget id, or null. */
export function parseBudgetInvite(text) {
  const t = String(text ?? '').trim();
  if (ID_RE.test(t)) return t;
  const m = t.match(/[?&]budget=([A-Za-z0-9]{16,40})/);
  return m ? m[1] : null;
}

export function budgetInviteMessage(budget, link, fromName) {
  return [
    `💰 ${fromName ? `${fromName} invited you` : 'You’re invited'} to share the budget “${budget.name}” on Expense Tracker.`,
    '',
    'Each of you keeps your own entries private — only how much you each spent this month is added up, so you both see what’s left.',
    '',
    `Join here: ${link}`,
  ].join('\n');
}
