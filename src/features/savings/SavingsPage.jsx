// ─── Savings (phone) ─────────────────────────────────────────────
// Where the money you put away goes: the month on screen vs income (savings
// rate), all-time by kind (SIP, mutual fund, trading, cash …), six months,
// and that month's entries. Goals have their own page (4.6.0) — a link here.
import { useMemo } from 'react';
import { Plus, PiggyBank, Flag, ChevronRight, Vault } from 'lucide-react';
import { PageHeader, HeaderAction, SectionHeading, EmptyState, PrimaryPill, SummaryCard } from '../../components/Page';
import Sign from '../../motion/Sign';

const PiggySign = (props) => <Sign kind="piggy" {...props} />;
import { SAVINGS_TYPES, getSavingsType } from '../../utils/typeConfig';
import { formatAmount, localMonthKey } from '../../utils/dateHelpers';
import { isGoalOpen } from '../../utils/goals';
import { heldTotals } from '../../utils/held';
import { heldResolver } from '../../utils/accounts';
import NetWorthCard from './NetWorthCard';
import { useShell } from '../../app/shellContext';
import { useViewMonth, monthName } from '../../app/month';
import EntryAmount from '../../components/EntryAmount';

import { t as tr } from '../../i18n';
const sum = (list) => list.reduce((s, t) => s + (Number(t.amount) || 0), 0);

export default function SavingsPage({ transactions = [], income = [], settings, onPatchSettings, selectedPeriod }) {
  const shell = useShell();
  const goals = settings?.goals ?? [];
  // Friends' savings you keep for them: not yours, never in these totals
  const held = heldTotals(settings, heldResolver(settings));
  const { month: monthKey } = useViewMonth(selectedPeriod);

  const savings = useMemo(() => transactions.filter((t) => t.type === 'savings').sort((a, b) => new Date(b.date) - new Date(a.date)), [transactions]);
  const thisMonth = useMemo(() => sum(savings.filter((t) => localMonthKey(t.date) === monthKey)), [savings, monthKey]);
  const monthIncome = useMemo(() => sum(income.filter((i) => localMonthKey(i.date) === monthKey && !i.isBorrowed)), [income, monthKey]);
  // Paid out of savings (an FD broken for a responsibility, gold sold …)
  const takenOut = useMemo(() => sum(transactions.filter((t) => t.type === 'expense' && t.paidFrom === 'savings')), [transactions]);
  const allTime = sum(savings) - takenOut;
  const rate = monthIncome > 0 ? Math.round((thisMonth / monthIncome) * 100) : null;

  const byType = useMemo(() => {
    const m = {};
    savings.forEach((t) => { const k = getSavingsType(t.savingsType ?? 'cash')?.key ?? 'other'; m[k] = (m[k] ?? 0) + (Number(t.amount) || 0); });
    return SAVINGS_TYPES.filter((st) => m[st.key]).map((st) => ({ ...st, amount: m[st.key] })).sort((a, b) => b.amount - a.amount);
  }, [savings]);

  const months = useMemo(() => {
    const [vy, vm] = monthKey.split('-').map(Number);
    const now = new Date(vy, vm - 1, 1);
    return [5, 4, 3, 2, 1, 0].map((i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return { key, label: d.toLocaleDateString('en-IN', { month: 'short' }), amount: sum(savings.filter((t) => localMonthKey(t.date) === key)) };
    });
  }, [savings, monthKey]);
  const maxMonth = Math.max(1, ...months.map((m) => m.amount));

  const monthEntries = savings.filter((t) => localMonthKey(t.date) === monthKey);

  return (
    <div className="tab-root savings-page">
      <PageHeader title={tr("Savings")} subtitle={tr("SIPs, funds, deposits, cash put away")} month
        actions={<HeaderAction id="savings-add" Icon={Plus} label={tr("Save")} onClick={() => shell?.openAdd('savings')} />} />

      <div className="tab-body">
        {savings.length === 0 ? (
          <EmptyState Icon={PiggySign} tone="savings" title={tr("Start tracking your savings")}
            text={tr("Log SIPs, mutual funds, trading and cash savings. See your savings rate, where it goes, and how close your goals are.")}
            action={<PrimaryPill id="savings-empty-add" Icon={Plus} tone="savings" onClick={() => shell?.openAdd('savings')}>{tr("Add savings")}</PrimaryPill>} />
        ) : (
          <SummaryCard id="savings-summary" label={`${tr("Saved in")} ${monthName(monthKey, { month: 'long' })}`} value={thisMonth} color="var(--savings)"
            figures={[
              { label: tr("Savings rate"), value: rate != null ? `${rate}% of income` : '—' },
              { label: takenOut > 0 ? tr("In total, after use") : tr("Saved in total"), value: formatAmount(allTime) },
            ]}>
            {takenOut > 0 && (
              <div id="savings-taken-out" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                {formatAmount(takenOut)} {tr("taken out of savings to pay for things (shown in your expenses as “from savings”).")}
              </div>
            )}
          </SummaryCard>
        )}

        <div style={{ marginTop: 12 }}>
          <NetWorthCard transactions={transactions} income={income} settings={settings} onPatchSettings={onPatchSettings} />
        </div>

        {byType.length > 0 && (
          <>
            <SectionHeading title={tr("Where it goes")} hint={tr("all time")} />
            <div className="card" style={{ padding: '6px 14px' }}>
              {byType.map((st, i) => (
                <div key={st.key} style={{ padding: '10px 0', borderTop: i ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 30, height: 30, borderRadius: 10, background: 'var(--savings-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><st.Icon size={14} style={{ color: st.color }} /></span>
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 650, color: 'var(--text)' }}>{st.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 750, color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{formatAmount(st.amount)}</span>
                  </div>
                  <div style={{ height: 5, borderRadius: 99, background: 'var(--surface2)', margin: '8px 0 0 40px', overflow: 'hidden' }}>
                    <div style={{ width: `${(st.amount / allTime) * 100}%`, height: '100%', borderRadius: 99, background: st.color }} />
                  </div>
                </div>
              ))}
            </div>

            <SectionHeading title={tr("Last 6 months")} />
            <div className="card" style={{ padding: '16px 14px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 100 }}>
                {months.map((m) => (
                  <div key={m.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)' }}>{m.amount >= 1000 ? `${Math.round(m.amount / 1000)}k` : Math.round(m.amount) || ''}</span>
                    <div style={{ width: '100%', maxWidth: 30, height: `${Math.max(3, (m.amount / maxMonth) * 70)}px`, borderRadius: 8, background: m.key === monthKey ? 'var(--savings)' : 'var(--border-dark)' }} />
                    <span style={{ fontSize: 10, fontWeight: 600, color: m.key === monthKey ? 'var(--text)' : 'var(--text-muted)' }}>{m.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <button type="button" id="savings-goals" className="card" onClick={() => shell?.goTo('goals')}
          style={{ marginTop: 20, width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--income-bg)', color: 'var(--income)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Flag size={16} /></span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 13.5, fontWeight: 750, color: 'var(--text)' }}>{tr('Goals')}{goals.filter(isGoalOpen).length ? ` · ${goals.filter(isGoalOpen).length}` : ''}</span>
            <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-muted)', marginTop: 1 }}>{tr('Things to buy and money goals now have their own page')}</span>
          </span>
          <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
        </button>

        <button type="button" id="savings-held" className="card" onClick={() => shell?.goTo('held')}
          style={{ marginTop: 10, width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--borrowed-bg)', color: 'var(--borrowed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Vault size={16} /></span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 13.5, fontWeight: 750, color: 'var(--text)' }}>{tr('Kept with me')}{held.people ? ` · ${formatAmount(held.owed)}` : ''}</span>
            <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-muted)', marginTop: 1 }}>
              {held.people ? `${tr('Friends’ savings you hold')} · ${held.people} ${held.people === 1 ? tr('person') : tr('people')} · ${tr('not counted as yours')}` : tr('A friend’s savings kept in your account — tracked apart from yours')}
            </span>
          </span>
          <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
        </button>

        {monthEntries.length > 0 && (
          <>
            <SectionHeading title={`Saved in ${monthName(monthKey, { month: 'long' })}`} />
            <div className="card">
              {monthEntries.slice(0, 12).map((t, i) => {
                const st = getSavingsType(t.savingsType ?? 'cash');
                return (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderTop: i ? '1px solid var(--border)' : 'none' }}>
                    <span style={{ width: 30, height: 30, borderRadius: 10, background: 'var(--savings-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><st.Icon size={14} style={{ color: st.color }} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 650, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {st.label}{t.platform ? ` · ${t.platform}` : ''}{t.goalId ? ` · ${goals.find((g) => g.id === t.goalId)?.name ?? 'goal'}` : ''}{t.heldWith ? ` · with ${t.heldWith}` : ''}</div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 750, color: 'var(--savings)' }}><EntryAmount entry={t} /></span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

    </div>
  );
}


