import { describe, it, expect, afterEach } from 'vitest';
import { roundMoney, setDisplayCurrency } from '../money';
import { sumAmounts, computeStats } from '../finance';
import { viewEntry, liveBalance } from '../fx';
import { accountBalances } from '../accounts';
import { computeTripSummary } from '../split';
import { evalAmount } from '../sheetValues';

const day = '2026-12-10T12:00:00.000Z';
const spend = (amount, currency) => ({ id: `${amount}`, type: 'expense', name: 'x', amount, currency, date: day });

describe('currencies with three decimals (KWD, OMR, BHD, JOD)', () => {
  afterEach(() => setDisplayCurrency('INR'));
  it('rounds to what each currency holds', () => {
    expect(roundMoney(1.2554, 'KWD')).toBe(1.255);
    expect(roundMoney(1.2554, 'INR')).toBe(1.26);
    expect(roundMoney(1.005, 'USD')).toBe(1.01);
  });
  it('totals keep the fils', () => {
    expect(sumAmounts([{ amount: 1.255 }, { amount: 0.1 }, { amount: 0.2 }])).toBe(1.555);
    expect(computeStats([spend(1.255)], [{ amount: 10, date: day }], {}).balance).toBe(8.745);
  });
  it('converts into and out of them', () => {
    expect(viewEntry(spend(1, 'USD'), 'KWD', () => 0.3075).amount).toBe(0.308);
    expect(viewEntry(spend(1.255, 'KWD'), 'INR', () => 270).amount).toBe(338.85);
    const b = liveBalance([], [{ amount: 1.255, currency: 'KWD', date: day }], 'INR', () => 200, (t, i) => sumAmounts(i));
    expect(b.parts[0].amount).toBe(1.255);
    expect(b.total).toBe(251);
  });
  it('account balances keep the fils', () => {
    setDisplayCurrency('KWD');
    const s = { accounts: [{ id: 'a', kind: 'bank', name: 'NBK', opening: 10.125, openingDate: '2026-12-01' }] };
    expect(accountBalances([spend(1.255, 'KWD')], [], s, '2026-12-20').total).toBe(8.87);
  });
  it('trips split in the trip\u2019s own currency', () => {
    const trip = (currency) => ({ currency, members: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }], expenses: [{ id: 'e', amount: 10, paidBy: 'a' }], settlements: [] });
    const kwd = computeTripSummary(trip('KWD')), inr = computeTripSummary(trip('INR'));
    expect(kwd.members.map((m) => m.share)).toEqual([3.334, 3.333, 3.333]);
    expect(inr.members.map((m) => m.share)).toEqual([3.34, 3.33, 3.33]);
    expect(evalAmount('10/3', 'KWD')).toBe(3.333);
    expect(evalAmount('10/3')).toBe(3.33);
  });
});
