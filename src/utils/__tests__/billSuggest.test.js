import { describe, it, expect } from 'vitest';
import { suggestBills, presetFromSuggestion, normName } from '../billSuggest';

const at = (day) => `${day}T06:30:00.000Z`;   // morning IST, same local day
let n = 0;
const e = (name, amount, date, extra = {}) => ({ id: `t${n++}`, type: 'expense', name, amount, date: at(date), currency: 'INR', ...extra });
const TODAY = '2026-12-10';

describe('payments that look like bills', () => {
  it('rent paid on about the same day each month is suggested, with the usual day', () => {
    const txns = [
      e('House rent', 15000, '2026-09-05', { category: 'rent', accountId: 'sbi' }),
      e('House rent', 15000, '2026-10-04', { category: 'rent', accountId: 'sbi' }),
      e('House rent', 15000, '2026-11-06', { category: 'rent', accountId: 'sbi' }),
    ];
    const [s] = suggestBills({ transactions: txns, todayKey: TODAY });
    expect(s).toMatchObject({ kind: 'expense', name: 'House rent', amount: 15000, dayOfMonth: 5, category: 'rent', accountId: 'sbi', months: 3, paidThisMonth: false, currency: 'INR' });
  });

  it('a SIP (savings) is suggested as savings', () => {
    const txns = [
      { id: 's1', type: 'savings', savingsType: 'sip', name: 'Nifty SIP', amount: 5000, date: at('2026-11-10'), currency: 'INR' },
      { id: 's2', type: 'savings', savingsType: 'sip', name: 'Nifty SIP', amount: 5000, date: at('2026-12-10'), currency: 'INR' },
    ];
    const [s] = suggestBills({ transactions: txns, todayKey: TODAY });
    expect(s).toMatchObject({ kind: 'savings', savingsType: 'sip', paidThisMonth: true });
  });

  it('leaves out habits, one-offs, stopped payments, changing amounts and scattered days', () => {
    const txns = [
      e('Swiggy', 300, '2026-11-02', { category: 'food' }), e('Swiggy', 300, '2026-12-02', { category: 'food' }),  // everyday spending
      e('Gym', 1200, '2026-10-01'), e('Gym', 1200, '2026-10-15'), e('Gym', 1200, '2026-11-01'),                     // twice in one month
      e('Laptop', 60000, '2026-11-20'),                                                                              // once
      e('Old magazine', 200, '2026-08-03'), e('Old magazine', 200, '2026-09-03'),                                    // stopped
      e('Electricity bill', 900, '2026-10-08'), e('Electricity bill', 2100, '2026-11-08'),                           // amount changes a lot
      e('Doctor', 500, '2026-10-02'), e('Doctor', 500, '2026-11-25'),                                                // different days
    ];
    expect(suggestBills({ transactions: txns, todayKey: TODAY })).toEqual([]);
  });

  it('nothing already a bill, posted by a bill, or dismissed', () => {
    const txns = [
      e('Netflix', 649, '2026-10-12', { category: 'subscriptions' }), e('Netflix', 649, '2026-11-12', { category: 'subscriptions' }),
      e('Jio recharge', 299, '2026-10-01'), e('Jio recharge', 299, '2026-11-01'),
      { ...e('Broadband', 799, '2026-10-03'), recurringId: 'r9' }, { ...e('Broadband', 799, '2026-11-03'), recurringId: 'r9' },
    ];
    expect(suggestBills({ transactions: txns, todayKey: TODAY }).map((s) => s.name).sort()).toEqual(['Jio recharge', 'Netflix']);
    expect(suggestBills({ transactions: txns, rules: [{ name: 'netflix premium' }], todayKey: TODAY }).map((s) => s.name)).toEqual(['Jio recharge']);
    expect(suggestBills({ transactions: txns, dismissed: ['expense:jio recharge'], todayKey: TODAY }).map((s) => s.name)).toEqual(['Netflix']);
  });

  it('a foreign subscription keeps its own currency', () => {
    const view = (date) => ({ id: `u${date}`, type: 'expense', name: 'ChatBot Pro', category: 'subscriptions', amount: 1680, currency: 'INR', orig: { currency: 'USD', amount: 20 }, fxRate: 84, date: at(date) });
    const [s] = suggestBills({ transactions: [view('2026-10-20'), view('2026-11-20')], todayKey: TODAY });
    expect(s).toMatchObject({ amount: 20, currency: 'USD' });
  });

  it('the rule starts next month when this month is already paid', () => {
    const base = { key: 'expense:x', kind: 'expense', name: 'X', amount: 1, dayOfMonth: 3, months: 2 };
    expect(presetFromSuggestion({ ...base, paidThisMonth: true }, TODAY)).toEqual({ kind: 'expense', name: 'X', amount: 1, dayOfMonth: 3, frequency: 'monthly', startDate: '2027-01-01' });
    expect(presetFromSuggestion({ ...base, paidThisMonth: false }, TODAY).startDate).toBe(TODAY);
    expect(normName('  Jio  Recharge!! ')).toBe('jio recharge');
  });
});
