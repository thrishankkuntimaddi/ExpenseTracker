import { describe, it, expect } from 'vitest';
import { mySpend, sameSpend, combine, paceFor, parseBudgetInvite, countsForBudget } from '../sharedBudget';

const at = (day) => `${day}T06:30:00.000Z`;
const e = (amount, day, extra = {}) => ({ id: `${amount}${day}`, type: 'expense', name: 'x', category: 'food', amount, currency: 'INR', date: at(day), ...extra });

describe('my spending for a shared budget', () => {
  const txns = [
    e(500, '2026-12-01'),
    e(1500, '2026-12-03', { category: 'groceries' }),
    e(9000, '2026-12-05', { category: 'rent' }),
    e(300, '2026-11-30'),                                         // last month
    e(2000, '2026-12-02', { type: 'cash' }),                       // a move between accounts
    e(800, '2026-12-02', { paidFrom: 'savings' }),                 // paid from savings
    { ...e(100, '2026-12-01'), type: 'savings' },
    { ...e(4000, '2026-12-01'), isCarryForward: true },
  ];

  it('counts this month’s everyday expenses, by category', () => {
    expect(mySpend(txns, { month: '2026-12', currency: 'INR', displayCurrency: 'INR' })).toEqual({ total: 11000, cats: { food: 500, groceries: 1500, rent: 9000 } });
  });

  it('only the categories the budget counts', () => {
    expect(mySpend(txns, { month: '2026-12', categories: ['food', 'groceries'], currency: 'INR', displayCurrency: 'INR' })).toEqual({ total: 2000, cats: { food: 500, groceries: 1500 } });
  });

  it('in the budget’s currency, at each day’s rate; unknown rates are left out', () => {
    const view = { ...e(840, '2026-12-01'), orig: { currency: 'USD', amount: 10 }, fxRate: 84 };   // $10 shown as ₹840
    const rate = (from, to, day) => (from === 'USD' && to === 'AED' && day === '2026-12-01' ? 3.67 : null);
    const out = mySpend([view, e(500, '2026-12-02')], { month: '2026-12', currency: 'AED', displayCurrency: 'INR', rate });
    expect(out).toEqual({ total: 36.7, cats: { food: 36.7 } });   // the ₹500 has no INR→AED rate here: left out
    expect(countsForBudget(e(1, '2026-12-01'))).toBe(true);
  });

  it('same totals are recognised (nothing to write)', () => {
    expect(sameSpend({ total: 10, cats: { a: 10 } }, { total: 10.0001, cats: { a: 10 } })).toBe(true);
    expect(sameSpend({ total: 10, cats: { a: 10 } }, { total: 10.001, cats: { a: 10.001 } })).toBe(false);   // one fils (KWD) is a real change
    expect(sameSpend({ total: 10, cats: { a: 10 } }, { total: 10, cats: { b: 10 } })).toBe(false);
    expect(sameSpend(null, { total: 0, cats: {} })).toBe(false);
  });
});

describe('everyone together', () => {
  const budget = { limit: 30000, memberUids: ['a', 'b'], people: { a: { name: 'Asha' }, b: { name: 'Ravi' } } };
  it('adds up the people still on the budget', () => {
    const spend = [
      { uid: 'a', total: 12000, cats: { food: 2000, rent: 10000 } },
      { uid: 'b', total: 6000, cats: { food: 6000 } },
      { uid: 'gone', total: 99999, cats: { food: 99999 } },     // left the budget
    ];
    const c = combine(budget, spend, 'b');
    expect(c).toMatchObject({ spent: 18000, limit: 30000, left: 12000, over: false });
    expect(c.pct).toBeCloseTo(0.6);
    expect(c.people.map((p) => [p.name, p.amount, p.me])).toEqual([['Asha', 12000, false], ['Ravi', 6000, true]]);
    expect(c.cats).toEqual([{ key: 'rent', amount: 10000 }, { key: 'food', amount: 8000 }]);
  });
  it('someone who hasn’t spent yet shows at zero; over the limit says so', () => {
    const c = combine({ ...budget, limit: 1000 }, [{ uid: 'a', total: 1500, cats: { food: 1500 } }], 'a');
    expect(c.people.find((p) => p.uid === 'b').amount).toBe(0);
    expect(c.over).toBe(true);
    expect(c.left).toBe(-500);
  });
  it('pace this month only', () => {
    expect(paceFor(10000, '2026-12', '2026-12-10')).toEqual({ projected: 31000, daysLeft: 21 });
    expect(paceFor(10000, '2026-11', '2026-12-10')).toBe(null);
    expect(paceFor(8550, '2026-12', '2026-12-02')).toBe(null);   // too early to tell
  });
});

describe('invites', () => {
  it('a link or a code', () => {
    expect(parseBudgetInvite('https://expensetracker-in.web.app/join?budget=AbCdEfGhIj0123456789')).toBe('AbCdEfGhIj0123456789');
    expect(parseBudgetInvite('  AbCdEfGhIj0123456789 ')).toBe('AbCdEfGhIj0123456789');
    expect(parseBudgetInvite('https://x/join?trip=AbCdEfGhIj0123456789')).toBe(null);
    expect(parseBudgetInvite('hello')).toBe(null);
  });
});
