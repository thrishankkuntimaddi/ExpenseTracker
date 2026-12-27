// ─── Monthly budgets ─────────────────────────────────────────────
// settings.budgets = { total: number|null, categories: { [categoryKey]: number }, deductions?: [{ id, name, amount }] }
// All maths here is pure; the UI only renders what computeBudgetStatus returns.
import { localMonthKey, localDateKey } from './dateHelpers';
import { categoryOf, categoryMeta, categoryTotals } from './categories';
import { sumAmounts, incomeKind } from './finance';
import { monthBills } from './bills';
import { occurrencesBetween, toKey } from './recurring';
import { moneyScale } from './money';

export const EMPTY_BUDGETS = { total: null, categories: {} };

export function hasAnyBudget(budgets) {
  if (!budgets) return false;
  if (Number(budgets.total) > 0) return true;
  return Object.values(budgets.categories ?? {}).some((v) => Number(v) > 0);
}

function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** 'ok' | 'pace' (on track to exceed) | 'warn' (≥85 %) | 'over' */
export function budgetStatusFor(limit, spent, projected) {
  if (!(limit > 0)) return 'none';
  const pct = (spent / limit) * 100;
  if (pct >= 100) return 'over';
  if (pct >= 85) return 'warn';
  if (projected > limit) return 'pace';
  return 'ok';
}

/**
 * @param {object}  p
 * @param {object}  p.budgets      settings.budgets
 * @param {array}   p.transactions ALL transactions (filtered here by month)
 * @param {string}  p.monthKey     'YYYY-MM' to evaluate
 * @param {object}  p.rules        category rules (settings.categoryRules)
 * @param {Date}    p.now
 */
export function computeBudgetStatus({ budgets, transactions = [], monthKey, rules = {}, now = new Date() }) {
  const b = budgets ?? EMPTY_BUDGETS;
  const key = monthKey ?? localMonthKey(now.toISOString());
  const dim = daysInMonth(key);
  const nowMonth = localMonthKey(now.toISOString());

  let daysElapsed;
  if (key === nowMonth) daysElapsed = now.getDate();
  else if (key < nowMonth) daysElapsed = dim;
  else daysElapsed = 0;
  const daysLeft = Math.max(0, dim - daysElapsed);
  const isCurrent = key === nowMonth;

  const monthTxns = transactions.filter((t) => t.type === 'expense' && localMonthKey(t.date) === key);
  const spentToday = isCurrent
    ? sumAmounts(monthTxns.filter((t) => localDateKey(t.date) === localDateKey(now.toISOString())))
    : 0;

  const project = (spent) => (daysElapsed > 0 ? (spent / daysElapsed) * dim : 0);
  const pacePct = dim > 0 ? (daysElapsed / dim) * 100 : 0;

  const totalLimit = Number(b.total) > 0 ? Number(b.total) : null;
  const totalSpent = sumAmounts(monthTxns);
  const totalProjected = project(totalSpent);
  const remaining = totalLimit != null ? totalLimit - totalSpent : null;
  // "Safe to spend today": what's left spread over the remaining days,
  // counting today as one of them and adding back what was already spent today.
  const safeToday = totalLimit != null && isCurrent
    ? Math.max(0, (remaining + spentToday) / Math.max(1, daysLeft + 1))
    : null;

  const total = {
    limit: totalLimit,
    spent: totalSpent,
    remaining,
    pct: totalLimit ? (totalSpent / totalLimit) * 100 : 0,
    projected: totalProjected,
    status: budgetStatusFor(totalLimit, totalSpent, totalProjected),
    safeToday,
    spentToday,
  };

  const perCat = {};
  monthTxns.forEach((t) => {
    const c = categoryOf(t, rules);
    perCat[c] = (perCat[c] ?? 0) + Math.round((Number(t.amount) || 0) * moneyScale());
  });

  const categories = Object.entries(b.categories ?? {})
    .filter(([, v]) => Number(v) > 0)
    .map(([catKey, limit]) => {
      const spent = (perCat[catKey] ?? 0) / moneyScale();
      const lim = Number(limit);
      const projected = project(spent);
      return {
        key: catKey,
        label: categoryMeta(catKey).label,
        limit: lim,
        spent,
        remaining: lim - spent,
        pct: (spent / lim) * 100,
        projected,
        status: budgetStatusFor(lim, spent, projected),
      };
    })
    .sort((a, b2) => b2.pct - a.pct);

  const alerts = [
    ...(total.status === 'over' || total.status === 'warn' || total.status === 'pace' ? [{ key: 'total', ...total, label: 'Monthly budget' }] : []),
    ...categories.filter((c) => c.status !== 'ok'),
  ];

  return {
    monthKey: key, isCurrent, daysInMonth: dim, daysElapsed, daysLeft, pacePct,
    hasBudget: hasAnyBudget(b),
    total, categories, alerts,
  };
}

/**
 * A starting budget from the previous three full months: the average
 * monthly spend per category (rounded up to ₹100) and in total (to ₹500).
 */
export function suggestBudget(transactions = [], rules = {}, now = new Date()) {
  const pad2 = (n) => String(n).padStart(2, '0');
  const keys = [1, 2, 3].map((i) => { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; });
  const past = transactions.filter((t) => keys.includes(localMonthKey(t.date)));
  const months = new Set(past.map((t) => localMonthKey(t.date))).size || 1;
  const totals = categoryTotals(past, rules);
  const perCat = Object.fromEntries(totals.map((c) => [c.key, Math.ceil(c.amount / months / 100) * 100]).filter(([, v]) => v > 0));
  const all = Math.ceil(totals.reduce((s, c) => s + c.amount, 0) / months / 500) * 500;
  return { perCat, all, months, top: totals.slice(0, 3).map((c) => ({ ...c, monthly: c.amount / months })), hasData: totals.length > 0 };
}

/* ── The month's plan ──────────────────────────────────────────────
   income − fixed payments (rent, EMIs, insurance, SIPs … from Bills)
          − the spending budget
          = what's left to save or spare.
   Salary deductions (tax, PF …) never reach your account; they're listed
   so you can see the gross figure, not subtracted again.
   budgets.deductions = [{ id, name, amount }] */
export function monthPlan({ budgets, rules: recurringRules = [], transactions = [], income = [], monthKey, todayKey }) {
  const inMonth = (e) => localMonthKey(e.date) === monthKey;
  const received = income.filter((i) => inMonth(i) && !i.isCarryForward && incomeKind(i) === 'income').reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const [y, m] = monthKey.split('-').map(Number);
  const before = toKey(new Date(y, m - 1, 0)), last = toKey(new Date(y, m, 0));
  const expected = recurringRules.filter((r) => r.kind === 'income' && r.active !== false)
    .reduce((s, r) => s + occurrencesBetween(r, before, last).length * (Number(r.amount) || 0), 0);
  const useExpected = received === 0 && expected > 0;
  const incomeBase = useExpected ? expected : received;

  const ids = new Set([...transactions, ...income].map((e) => e.id));
  const bills = monthBills(recurringRules, ids, monthKey, todayKey ?? toKey(new Date()));
  const fixedItems = bills.items.filter((i) => i.status !== 'skipped');
  const fixedSavings = fixedItems.filter((i) => i.rule.kind === 'savings').reduce((s, i) => s + i.amount, 0);
  const fixed = bills.total;

  const deductions = (Array.isArray(budgets?.deductions) ? budgets.deductions : []).filter((d) => d && Number(d.amount) > 0);
  const deductionTotal = deductions.reduce((s, d) => s + Number(d.amount), 0);
  const spendBudget = Number(budgets?.total) > 0 ? Number(budgets.total) : null;

  // What was left of last month and carried into this one is money to plan with too
  const carried = income.filter((i) => inMonth(i) && i.isCarryForward).reduce((s, i) => s + (Number(i.amount) || 0), 0);
  // Everything that already left your hands this month, apart from the fixed
  // payments counted above — so "left" is never more than you really have
  const gone = transactions.filter((t) => inMonth(t) && !t.isCarryForward).reduce((s, t) => {
    const a = Number(t.amount) || 0;
    if (t.type === 'expense') return t.paidFrom === 'savings' ? s : s + a;
    if (t.type === 'savings') return s + a;
    if (t.type === 'person' && ['lent', 'repaid', 'given_gift'].includes(t.direction)) return s + a;
    return s;
  }, 0);
  const spent = Math.max(0, Math.round((gone - bills.paid) * moneyScale()) / moneyScale());
  const overBudget = spendBudget != null && spent > spendBudget;
  const spending = Math.max(spendBudget ?? 0, spent);

  return {
    carried, spent, overBudget, spending,
    incomeBase, received, expected, useExpected,
    fixed, fixedSavings, fixedSpend: fixed - fixedSavings, fixedItems, fixedPaid: bills.paid,
    spendBudget, deductions, deductionTotal, gross: incomeBase + deductionTotal,
    free: Math.round((incomeBase + carried - fixed - spending) * moneyScale()) / moneyScale(),
  };
}

export const DEDUCTION_PRESETS = ['Income tax (TDS)', 'Provident fund (PF)', 'Professional tax', 'Group insurance'];
