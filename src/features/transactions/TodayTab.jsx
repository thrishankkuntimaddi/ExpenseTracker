import { AddPanel } from '../../components/AddSheet';
import RollingNumber from '../../motion/RollingNumber';
import LiquidGauge from '../../motion/LiquidGauge';
import Sign from '../../motion/Sign';
import { useTilt } from '../../motion/useTilt';
import { useEffect, useMemo, useRef, useState, Fragment } from 'react';
import { Coins, Users, Zap, ArrowUpRight, Banknote, Flame, Vault } from 'lucide-react';
import { generateId } from '../../utils/storage';
import { formatAmount, todayInputValue, dateInputToISO, isoToMonth, localMonthKey } from '../../utils/dateHelpers';
import { TRANSACTION_TYPES as TYPES, getDirectionMeta, getSavingsType } from '../../utils/typeConfig';
import { cashSummary } from '../../utils/cash';
import { accountBalances, accountLabel, colorOf, heldResolver, balanceGap, gapHidden } from '../../utils/accounts';
import { heldTotals } from '../../utils/held';
import { KIND_ICON } from '../../components/accountChoice';
import { useStats } from '../../hooks/useStats';
import { inferCategory, categoryOf, categoryMeta, EMPTY_RULES } from '../../utils/categories';
import { parseQuickEntries } from '../../utils/smartInput';
import { computeBudgetStatus } from '../../utils/budget';
import { upcomingBills, dueLabel } from '../../utils/bills';
import { toKey, fromKey } from '../../utils/recurring';
import { CategoryBadge } from '../../components/CategoryPicker';
import ProfileButton from '../../components/ProfileButton';
import HelpButton from '../../tour/HelpButton';
import { useShell } from '../../app/shellContext';
import { PAGE_META, EXPLORE_ORDER } from '../../app/pages';
import { isGoalOpen } from '../../utils/goals';
import { isPlan, planTotals } from '../../utils/goalPlans';
import { normaliseUi } from '../../utils/uiPrefs';
import { useViewMonth, monthName } from '../../app/month';
import { debtLedger, debtTotals } from '../../utils/debts';
import MonthSwitcher from '../../components/MonthSwitcher';
import { formatMoneyCompact, entryCurrency, formatEntryAmount, moneyScale } from '../../utils/money';
import EntryAmount from '../../components/EntryAmount';
import BorrowAlerts from './BorrowAlerts';
import { borrowAlerts } from '../../utils/borrowed';
import { respSummary } from '../../utils/responsibilities';
import { streak as logStreak, milestoneReached } from '../../utils/engagement';
import { t } from '../../i18n';
import { usePaymentCapture } from '../../hooks/usePaymentCapture';
import CapturedPaymentsCard from '../capture/CapturedPaymentsCard';
import { useUnslop } from '../../utils/unslop';
import LooksIntro from '../../components/LooksIntro';
import WipeNote from '../../components/WipeNote';
import { LiveBanners } from '../../components/LiveLayer';
import { isDemoUser } from '../../demo/demo';
import { wipeNoteDue } from '../../utils/wipeNote';

import { t as tr } from '../../i18n';
const linkBtn = { padding: 0, border: 'none', background: 'transparent', color: 'var(--accent)', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' };
const rupees = (n) => formatMoneyCompact(n);   // compact: no paise
const capitalise = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export default function TodayTab(props) {
  const { transactions = [], income = [], onAdd, onAddIncome, onUpdateIncome, onUpdateTransaction, theme, settings, recurring, selectedPeriod } = props;
  const shell = useShell();
  const ui = useMemo(() => normaliseUi(settings?.ui), [settings?.ui]);
  const homeSections = ui.home;
  const { month: monthKey, isNow, period } = useViewMonth(selectedPeriod);
  const { stats } = useStats(transactions, income, period, theme, settings);
  const categoryRules = settings?.categoryRules ?? EMPTY_RULES;
  const capture = usePaymentCapture({ transactions, income, onAddExpense: onAdd, onAddIncome, rules: categoryRules, settings });   // Play build: UPI / bank SMS payments waiting for a tap
  const [quick, setQuick] = useState('');

  const budgetStatus = useMemo(
    () => computeBudgetStatus({ budgets: settings?.budgets, transactions, monthKey, rules: categoryRules }),
    [settings?.budgets, transactions, monthKey, categoryRules],
  );
  const safeToday = budgetStatus.hasBudget && budgetStatus.total.limit ? budgetStatus.total : null;   // budget for the month on screen

  const now = new Date();
  const todayKey = toKey(now);
  const todayExpense = transactions
    .filter((t) => t.type === 'expense' && new Date(t.date).toDateString() === now.toDateString())
    .reduce((s, t) => s + t.amount, 0);
  const monthAbbr = monthName(monthKey, { month: 'short' });
  const hour = now.getHours();
  const greeting = t(hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
  // Unslop look: the title names the period, not a greeting
  const unslop = useUnslop();
  const title = unslop ? now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : greeting;
  const overline = unslop
    ? now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric' })
    : now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  // Bills: late + the next seven days
  const existingIds = useMemo(() => {
    const s = new Set();
    transactions.forEach((t) => s.add(t.id));
    income.forEach((i) => s.add(i.id));
    return s;
  }, [transactions, income]);
  const rules = useMemo(() => recurring?.rules ?? [], [recurring?.rules]);
  const soon = upcomingBills(rules, existingIds, todayKey, 7);
  const lateCount = soon.filter((b) => b.status === 'overdue').length;

  // Recent entries: the last 7 days, newest first (an earlier month: its last entries)
  const recent = useMemo(() => {
    const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - 6);
    return transactions.filter(t => (isNow ? new Date(t.date) >= since : localMonthKey(t.date) === monthKey))
      .sort((a, b) => new Date(b.date) - new Date(a.date) || String(b.id).localeCompare(String(a.id)))
      .slice(0, shell?.desktop ? 20 : 6);
  }, [transactions, isNow, monthKey, shell?.desktop]);
  const dayLabel = (iso) => {
    const d = new Date(iso); const today = new Date(); const y = new Date(); y.setDate(today.getDate() - 1);
    return d.toDateString() === today.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  /* Quick entry: "chai 20" ⏎ → a categorised expense, dated now. Several in
     one line — "coffee 250 water 50 tea 150" — become one expense each.
     A live preview shows exactly what will be saved before you press Add. */
  const items = useMemo(() => parseQuickEntries(quick).map((p) => ({
    name: capitalise(p.name), amount: p.amount, currency: p.currency ?? entryCurrency.get(), category: inferCategory(p.name, categoryRules),
  })), [quick, categoryRules]);
  const preview = items.length ? items : null;
  function submitQuick(e) {
    e.preventDefault();
    if (!preview) return;
    const isoDate = dateInputToISO(todayInputValue());
    const at = { date: isoDate, month: isoToMonth(isoDate) };
    const entries = items.map((p) => ({ id: generateId(), type: 'expense', name: p.name, amount: p.amount, currency: p.currency, category: p.category, ...at }));
    entries.forEach((entry) => onAdd(entry));
    const sameCurrency = new Set(entries.map((x) => x.currency)).size === 1;
    const summary = entries.length === 1 ? entries[0]
      : { type: 'expense', name: `${entries.length} expenses`, amount: entries.reduce((s, x) => s + x.amount, 0), currency: entries[0].currency, ...(sameCurrency ? {} : { toast: `Added ${entries.length} expenses` }), ...at };
    if (shell?.celebrate) shell.celebrate(summary); else shell?.toast(`Added ${summary.name} · ${formatAmount(summary.amount, summary.currency)}`);
    setQuick('');
  }

  // Explore: one live line per page that isn't already in the bar
  const monthTxns = transactions.filter((t) => localMonthKey(t.date) === monthKey);
  const monthIncome = income.filter((i) => localMonthKey(i.date) === monthKey).reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const debts = debtTotals(debtLedger(transactions, income));
  const cash = cashSummary(transactions, monthKey);
  const acctB = accountBalances(transactions, income, settings, todayKey);
  const acctShown = acctB.accounts.filter((a) => !a.archived);
  // Friends' money you're keeping: in the accounts above, never in Home's balance
  const held = heldTotals(settings, heldResolver(settings));
  // Home's balance vs what the accounts hold — said in one line, fixed on Accounts
  const gap = isNow && acctB.setUp && !stats?.balanceParts?.length ? balanceGap(transactions, income, settings, todayKey, acctB) : 0;
  const showGap = Math.abs(gap) >= 1 && !gapHidden(gap);
  const dark = theme === 'monoflow';
  const savedThisMonth = monthTxns.filter((t) => t.type === 'savings').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const resp = respSummary(settings?.responsibilities ?? [], transactions, todayKey);
  // Borrowed money the app is asking about (unused, or paid back unexplained)
  const borrowed = borrowAlerts(transactions, income, todayKey);
  const patchBorrow = (a, patch) => (a.source === 'income' ? onUpdateIncome : onUpdateTransaction)?.({ ...a.entry, ...patch });
  // Goals: what's left to buy across plans, else how many goals are open
  const openGoals = (settings?.goals ?? []).filter(isGoalOpen);
  const leftToBuy = openGoals.filter(isPlan).reduce((t, g) => t + planTotals(g).left, 0);
  const goalLine = leftToBuy > 0 ? `${rupees(leftToBuy)} ${t('left to buy')}` : openGoals.length ? `${openGoals.length} ${t('in progress')}` : t('Things to buy, money goals');
  const exploreLine = {
    responsibilities: resp.count ? (resp.dueThisMonth > 0 ? `${rupees(resp.dueThisMonth)} due this month` : `${rupees(resp.remaining)} left to clear`) : 'Family loans, promises',
    history: `${monthTxns.length} entr${monthTxns.length === 1 ? 'y' : 'ies'} this month`,
    bills: rules.length ? (lateCount ? `${lateCount} late` : soon.length ? `${soon.length} due this week` : 'Nothing due this week') : 'Add rent, EMIs, SIPs',
    stats: `Calendar & report · ${monthAbbr}`,
    budget: safeToday ? (safeToday.remaining < 0 ? t('Over budget') : `${rupees(safeToday.remaining)} left`) : budgetStatus.hasBudget ? t('Category limits set') : t('Set a monthly budget'),
    savings: savedThisMonth ? `${rupees(savedThisMonth)} in ${monthAbbr}` : 'SIPs, funds, deposits',
    goals: goalLine,
    income: monthIncome ? `${rupees(monthIncome)} in ${monthAbbr}` : 'Nothing yet this month',
    people: debts.owedToYou ? `${rupees(debts.owedToYou)} owed to you` : debts.youOwe ? `You owe ${rupees(debts.youOwe)}` : 'Lent, borrowed, paid back',
    trips: t('Split shared costs'),
    external: t('Spent for others'),
    planner: t('Retirement, FIRE, loans, tax'),
    held: held.people ? `${rupees(held.owed)} ${t('not yours')} · ${held.people} ${held.people === 1 ? t('person') : t('people')}` : t('Friends’ money you hold'),
    accounts: acctB.setUp ? `${rupees(acctB.total)} · ${acctShown.length} ${t('accounts')}` : t('Banks, cash, cards'),
  };
  const explorePages = EXPLORE_ORDER.filter((k) => !ui.tabs.includes(k));

  const pct = safeToday ? Math.min(100, (safeToday.spent / safeToday.limit) * 100) : 0;
  const heroRef = useRef(null);
  useTilt(heroRef);
  // Logging streak: a small flame on the month card; a cheer once at each milestone
  const daily = logStreak(transactions, income, todayKey);
  const milestone = milestoneReached(daily);
  useEffect(() => {
    if (!milestone || !shell?.toast) return;
    const key = 'et_streak_cheered', mark = `${todayKey}:${milestone}`;
    try { if (localStorage.getItem(key) === mark) return; localStorage.setItem(key, mark); } catch { return; }
    shell.toast(`${unslop ? '' : '🔥 '}${milestone}-day streak — you’ve logged ${milestone} days in a row`);
  }, [milestone, todayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const overviewSection = (
    <div ref={heroRef} className="home-hero" id="home-summary" role={shell ? 'button' : undefined} tabIndex={shell ? 0 : undefined}
      onClick={(e) => { if (!e.target.closest('.month-switcher')) shell?.goTo('stats'); }} style={{ marginBottom: 14, padding: '14px 18px 14px', borderRadius: 26, color: 'var(--text)', cursor: shell ? 'pointer' : 'default', position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          {shell ? <MonthSwitcher compact /> : <span style={{ fontSize: 12, fontWeight: 700 }}>{monthName(monthKey)}</span>}
          {isNow && daily.current >= 2 && (
            <span id="home-streak" title={daily.atRisk ? tr("Log something today to keep it") : `Best ${daily.best} days`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '3px 8px', borderRadius: 99, background: 'var(--surface2)', fontSize: 11, fontWeight: 750, whiteSpace: 'nowrap', opacity: daily.atRisk ? 0.75 : 1 }}>
              <Flame size={12} /> {daily.current}
            </span>
          )}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 700, opacity: 0.85 }}>
          {safeToday?.status === 'over' && <Sign kind="warn" size={15} style={{ color: 'var(--expense)' }} />}
          {safeToday ? (safeToday.status === 'over' ? t('Over budget') : `${Math.round(pct)}% of budget`) : t('Stats')} <ArrowUpRight size={13} />
        </span>
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.8, marginTop: 10 }}>{t('Spent')}</div>
      <div className="home-spent-figure" style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 0, fontVariantNumeric: 'tabular-nums' }}>
        <RollingNumber id="home-spent" value={stats?.totalExpense ?? 0} sound />
      </div>
      {safeToday && (
        <>
          <LiquidGauge variant="bar" fraction={safeToday.limit ? safeToday.spent / safeToday.limit : 0} style={{ marginTop: 10 }} />
          <div style={{ fontSize: 11, marginTop: 6, opacity: 0.85 }}>
            {safeToday.status === 'over'
              ? <><strong>{formatAmount(Math.abs(safeToday.remaining))}</strong> {tr("over the")} {formatAmount(safeToday.limit)} {tr("budget")}</>
              : <><strong>{formatAmount(safeToday.remaining)}</strong> {tr("left of")} {formatAmount(safeToday.limit)}</>}
          </div>
        </>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        {isNow ? <Metric label={tr("Today")} value={todayExpense} /> : <Metric label={tr("Money in")} value={stats?.totalIncome ?? 0} />}
        {isNow && safeToday && safeToday.status !== 'over'
          ? <Metric label={tr("Safe to spend today")} value={safeToday.safeToday} />
          : <Metric label={tr("Saved")} value={stats?.totalSavings ?? 0} />}
        {/* This month with friends' money in the accounts: Balance is what's actually there (the bank
            agrees), with your own part under it. Safe to spend and budgets stay on your own money. */}
        {isNow && held.withMe > 0
          ? <Metric id="home-balance-held" label={tr("Balance")} value={Math.round(((stats?.balance ?? 0) + held.withMe) * moneyScale()) / moneyScale()}
              sub={`${formatAmount(stats?.balance ?? 0)} ${tr("yours")}`} />
          : <Metric label={tr("Balance")} value={stats?.balance ?? 0} />}
      </div>
      {stats?.balanceParts?.length > 0 && (
        <div id="home-balance-fx" style={{ fontSize: 10.5, marginTop: 8, opacity: 0.85, lineHeight: 1.45 }}>
          {tr("Balance at today’s rates:")} {stats.balanceParts.map((p) => formatAmount(p.amount, p.currency)).join(' + ').replace(/\+ -/g, '− ').replace(/\+ −/g, '− ')}
        </div>
      )}
      {showGap && (
        <button type="button" id="home-balance-gap" data-no-swipe onClick={(e) => { e.stopPropagation(); shell?.goTo('accounts'); }}
          style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', marginTop: 10, padding: '7px 10px', border: 'none', borderRadius: 10, background: 'var(--surface2)', color: 'var(--text)', fontFamily: 'inherit', fontSize: 11.5, lineHeight: 1.4, cursor: 'pointer', textAlign: 'left' }}>
          <Sign kind="warn" size={13} style={{ flexShrink: 0, opacity: 0.8 }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            {tr("Your accounts hold")} <strong>{formatAmount(acctB.total - acctB.held)}</strong> · <strong>{formatAmount(Math.abs(gap))}</strong> {gap < 0 ? tr("more than your entries") : tr("less than your entries")}
          </span>
          <ArrowUpRight size={13} style={{ flexShrink: 0, opacity: 0.7 }} />
        </button>
      )}
      {isNow && (acctB.setUp || cash.used || held.withMe > 0) && (
        <div id="home-accounts" className="home-accounts" data-no-swipe aria-label={tr("Accounts")}>
          {acctShown.map((a) => {
            const Icon = KIND_ICON[a.kind];
            const due = a.kind === 'card';
            return (
              <button key={a.id} type="button" id={a.kind === 'cash' ? 'home-cash' : `home-acct-${a.id}`} className="home-acct"
                onClick={(e) => { e.stopPropagation(); shell?.goTo('accounts'); }}>
                <span className="acct-dot" style={{ background: colorOf(a, dark) }} aria-hidden />
                {a.kind !== 'bank' && Icon && <Icon size={12} />}
                <span>{accountLabel(a)}</span>
                <strong>{formatAmount(due ? Math.max(0, -a.balance) : a.balance)}</strong>{due && <span style={{ opacity: 0.75 }}>{tr("due")}</span>}
              </button>
            );
          })}
          {held.withMe > 0 && (
            <button type="button" id="home-held" className="home-acct" title={tr("Friends’ money in the accounts above — not in your balance")}
              onClick={(e) => { e.stopPropagation(); shell?.goTo('held'); }}>
              <Vault size={12} />
              <span>{tr("Not yours")}</span>
              <strong>{formatAmount(held.withMe)}</strong>
            </button>
          )}
        </div>
      )}
    </div>
  );

  // Wide screens: the full Add form sits right here, open — no window to open, no quick entry
  const addPanel = shell?.desktop && (
    <div className="card home-add-panel" id="home-add-panel" style={{ padding: 16, marginBottom: 14 }}>
      <AddPanel inline compact {...props} onAdd={onAdd} onAddIncome={onAddIncome}
        onSaved={(e) => (shell.celebrate ? shell.celebrate(e) : shell.toast?.(`Added ${e.name} · ${formatAmount(e.amount, e.currency)}`))} />
    </div>
  );

  // Wide screens: the full form only. Phone: quick entry ("chai 20"), with + for everything else.
  const addSection = shell?.desktop ? addPanel : (
    <form className="home-add card" onSubmit={submitQuick} style={{ padding: '6px 6px 6px 14px', marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Zap size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
        <input id="home-quick-entry" className="bare-field" value={quick} onChange={(e) => setQuick(e.target.value)} autoComplete="off" enterKeyHint="done"
          placeholder={t('Quick entry — "chai 20 vada 15"')} aria-label={tr("Quick entry: name and amount — several at once is fine")}
          style={{ flex: 1, minWidth: 0, border: 'none', background: 'transparent', boxShadow: 'none', outline: 'none', color: 'var(--text)', fontSize: 15, padding: '8px 0', fontFamily: 'inherit' }} />
        <button type="submit" disabled={!preview} style={{ padding: '8px 14px', border: 'none', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', background: preview ? 'var(--accent)' : 'var(--surface2)', color: preview ? '#fff' : 'var(--text-muted)', cursor: preview ? 'pointer' : 'default' }}>
          {items.length > 1 ? `Add ${items.length}` : tr("Add")}
        </button>
      </div>
      {quick.trim() && (
        <div id="quick-preview" style={{ fontSize: 12, padding: '2px 0 6px 24px', color: preview ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
          {!preview && tr("Add an amount — e.g. \"petrol 500\", or several: \"coffee 250 water 50\"")}
          {items.length === 1 && <>{tr("Expense ·")} <strong style={{ color: 'var(--text)' }}>{items[0].name}</strong> · {formatAmount(items[0].amount, items[0].currency)} · {categoryMeta(items[0].category).label} {tr("· today")}</>}
          {items.length > 1 && (
            <>
              <div style={{ marginBottom: 2 }}>{items.length} {tr("expenses · today")}</div>
              {items.map((p, i) => (
                <div key={i} className="quick-item" style={{ display: 'flex', gap: 8 }}>
                  <strong style={{ color: 'var(--text)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</strong>
                  <span>{categoryMeta(p.category).label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text)' }}>{formatAmount(p.amount, p.currency)}</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </form>
  );

  // Only when something needs paying — setting bills up lives on the Bills page
  const billsSection = soon.length > 0 && (
    <div className="home-bills" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 4px 8px' }}>
        <p className="section-label" style={{ margin: 0 }}>{lateCount ? `Due · ${lateCount} late` : t('Due this week')}</p>
        {shell && <button id="home-bills-all" onClick={() => shell.goTo('bills')} style={linkBtn}>{tr("All bills")}</button>}
      </div>
      <div className="card">
        {soon.slice(0, 4).map((b, i) => {
          const d = fromKey(b.dateKey);
          const late = b.status === 'overdue';
          return (
            <div key={`${b.rule.id}|${b.dateKey}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderTop: i ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 38, flexShrink: 0, textAlign: 'center', padding: '4px 0', borderRadius: 11, background: late ? 'var(--expense-bg)' : 'var(--surface2)' }}>
                <div style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.1, color: late ? 'var(--expense)' : 'var(--text)' }}>{d.getDate()}</div>
                <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{d.toLocaleDateString('en-IN', { month: 'short' })}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 650, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.rule.name}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: late ? 'var(--expense)' : b.status === 'today' ? 'var(--lent)' : 'var(--text-muted)', marginTop: 1 }}>
                  {b.rule.autoPost ? `Auto · ${dueLabel(b.dateKey, todayKey)}` : dueLabel(b.dateKey, todayKey)}
                </div>
              </div>
              <span style={{ fontSize: 14, fontWeight: 750, color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}><EntryAmount entry={b.rule} amount={b.amount} /></span>
              {!b.rule.autoPost && recurring?.post && (
                <button id={`home-pay-${b.rule.id}`} onClick={async () => {
                  if (await recurring.post({ rule: b.rule, dateKey: b.dateKey, paidOn: b.dateKey > todayKey ? todayKey : null })) shell?.toast(`Paid ${b.rule.name} · ${formatEntryAmount(b.rule, b.amount)}`);
                }} style={{ padding: '7px 13px', border: 'none', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', background: b.status === 'upcoming' ? 'var(--surface2)' : 'var(--income)', color: b.status === 'upcoming' ? 'var(--text-secondary)' : '#fff' }}>
                  {tr("Pay")}
                </button>
              )}
            </div>
          );
        })}
        {soon.length > 4 && (
          <button onClick={() => shell?.goTo('bills')} style={{ width: '100%', padding: '10px', border: 'none', borderTop: '1px solid var(--border)', background: 'transparent', color: 'var(--accent)', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' }}>
            {soon.length - 4} {tr("more")}
          </button>
        )}
      </div>
    </div>
  );

  const exploreSection = shell && explorePages.length > 0 && (
    <div className="home-explore" style={{ marginBottom: 14 }}>
      <p className="section-label" style={{ margin: '4px 4px 8px' }}>{t('Explore')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        {explorePages.map((k) => {
          const { label, Icon, tone } = PAGE_META[k];
          return (
            <button key={k} id={`explore-${k}`} className="card explore-card" onClick={() => shell.goTo(k)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', minWidth: 0 }}>
              <span className="explore-icon" style={{ width: 36, height: 36, borderRadius: 12, background: `var(--${tone}-bg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={17} strokeWidth={2} style={{ color: `var(--${tone})` }} />
              </span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{label}</span>
                <span style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{exploreLine[k]}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const recentSection = (
    <div className="home-recent" style={{ marginBottom: 6 }}>
    {recent.length > 0 ? (
      <>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 4px 8px' }}>
          <p className="section-label" style={{ margin: 0 }}>{isNow ? t('Recent activity') : `Last entries in ${monthName(monthKey, { month: 'long' })}`}</p>
          {shell && <button id="home-see-all" onClick={() => shell.goTo('history')} style={linkBtn}>{tr("All history")}</button>}
        </div>
        <div className="card" id="recent-entries">
          {recent.map((txn, i) => {
            // Pick the right color meta: direction-aware for person, type-based otherwise
            const t = txn.type === 'person'
              ? getDirectionMeta(txn.direction)
              : txn.type === 'cash' ? { color: 'var(--lent)', bg: 'var(--lent-bg)', Icon: Banknote }
              : (TYPES.find(x => x.key === txn.type) || TYPES[0]);
            const dirMeta = txn.type === 'person' ? getDirectionMeta(txn.direction) : null;
            return (
              <div key={txn.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '13px 16px',
                borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 9,
                    background: t.bg, display: 'flex',
                    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    {txn.type === 'person'
                      ? <Users size={14} style={{ color: t.color }} />
                      : <t.Icon size={14} style={{ color: t.color }} />
                    }
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <span style={{
                      fontSize: 14, fontWeight: 500, color: 'var(--text)',
                      display: 'block', overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {txn.name}
                    </span>
                    {txn.type === 'expense' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{dayLabel(txn.date)}</span>
                        <CategoryBadge category={categoryOf(txn, categoryRules)} compact theme={theme} />
                        {txn.recurringId && <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{tr("recurring")}</span>}
                        {txn.paidWith === 'cash' && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}><Banknote size={10} />{tr("cash")}</span>}
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: t.color, fontWeight: 600 }}>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginRight: 6 }}>{dayLabel(txn.date)}</span>
                        {txn.type === 'person'
                          ? dirMeta?.label ?? tr("Person")
                          : txn.type === 'cash' ? tr("Withdrew cash")
                          : `${txn.savingsType ? getSavingsType(txn.savingsType).label : 'Savings'}${txn.platform ? ' · ' + txn.platform : ''}`
                        }
                      </span>
                    )}
                  </div>
                </div>
                <span style={{
                  fontSize: 14, fontWeight: 700,
                  color: t.color,
                  marginLeft: 12, flexShrink: 0,
                }}>
                  <EntryAmount entry={txn} prefix={txn.type === 'person' && txn.direction === 'repayment' ? '+' : ''} />
                </span>
              </div>
            );
          })}
        </div>
      </>
    ) : (
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '32px 20px', gap: 12,
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16,
          background: 'var(--surface2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Coins size={24} style={{ color: 'var(--text-muted)' }} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', margin: 0 }}>
            {isNow ? tr("Nothing logged this week") : `Nothing logged in ${monthName(monthKey, { month: 'long' })}`}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            {tr("Add an entry above — it shows up here")}
          </p>
        </div>
      </div>
    )}
    </div>
  );

  const borrowSection = shell && borrowed.length > 0 && (
    <BorrowAlerts alerts={borrowed} onPatch={patchBorrow}
      onPayBack={(a) => shell.openAdd('debt', { move: 'paid_back', name: a.name })} />
  );
  // Borrowed-money questions sit just before the bills (or Explore, if bills are hidden)
  const attentionAt = homeSections.find((s) => (s.visible || shell?.desktop) && (s.key === 'bills' || s.key === 'explore'))?.key;

  function section(key) {
    if (key === 'overview') return overviewSection;
    if (key === 'add') return addSection;
    if (key === 'bills') return attentionAt === 'bills' ? <>{borrowSection}{billsSection}</> : billsSection;
    if (key === 'explore') return attentionAt === 'explore' ? <>{borrowSection}{exploreSection}</> : exploreSection;
    if (key === 'recent') return recentSection;
    return null;
  }

  return (
    <div className="tab-root">
      <div className="tab-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
              {overline}
            </div>
            <div className="home-title" style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', marginTop: 1 }}>
              {title}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <HelpButton page="today" />
            <ProfileButton />
          </div>
        </div>
      </div>

      <div className={`home-body${shell?.desktop ? ' home-fit' : ''}`} style={{ flex: 1, overflow: 'auto', padding: '14px 16px 20px' }}>
        <LiveBanners enabled={!!props.user && !isDemoUser(props.user)} />
        <WipeNote settings={settings} entryCount={transactions.length + income.length} onPatchSettings={props.onPatchSettings} />
        {!(shell?.settingsLoaded && wipeNoteDue(settings, transactions.length + income.length, todayKey)) && <LooksIntro user={props.user} settings={settings} onPatchSettings={props.onPatchSettings} />}
        <CapturedPaymentsCard capture={capture} rules={categoryRules} />
        {shell?.desktop ? (
          // Wide screens, one screen, no scrolling: what you do (overview, entry)
          // beside where to go (explore, bills, recent — which fills the rest)
          <div className="home-columns">
            {[['overview', 'add'], ['explore', 'bills', 'recent']].map((keys, i) => (
              <div key={i} className="home-column">
                {/* recent activity fills the right column here, so wide screens always show it */}
                {homeSections.filter((s) => (s.visible || s.key === 'recent') && keys.includes(s.key)).map(({ key }) => <Fragment key={key}>{section(key)}</Fragment>)}
              </div>
            ))}
          </div>
        ) : homeSections.filter((s) => s.visible).map(({ key }) => <Fragment key={key}>{section(key)}</Fragment>)}
      </div>
    </div>
  );
}

function Metric({ id, label: rawLabel, value, sub }) {
  const label = t(rawLabel);
  return (
    <div id={id} style={{ minWidth: 0 }}>
      <div style={{ fontSize: 10, fontWeight: 600, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontVariantNumeric: 'tabular-nums' }}><RollingNumber value={value} /></div>
      {sub && <div className="home-metric-sub" style={{ fontSize: 10.5, fontWeight: 650, opacity: 0.8, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontVariantNumeric: 'tabular-nums' }}>{sub}</div>}
    </div>
  );
}
