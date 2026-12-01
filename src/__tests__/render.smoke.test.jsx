// ─── Render smoke test ───────────────────────────────────────────
// Server-renders every screen that gained new features with realistic data.
// It cannot click anything, but it catches the class of bug lint and the
// bundler miss: a crash in render, a missing prop, a bad import.
import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('../services/firebase', () => ({ auth: {}, db: {}, clearLocalFirestoreCache: async () => {}, default: {} }));
vi.mock('../services/firestore', () => ({
  subscribeToTrips: () => () => {}, upsertTrip: async () => {}, deleteTrip: async () => {},
  updateSettings: async () => {}, deleteAllUserData: async () => {}, bulkImport: async () => {},
  subscribeToExternalTransactions: () => () => {}, upsertExternalTransaction: async () => {},
  closeExternalTransaction: async () => {}, deleteExternalTransaction: async () => {},
  moveToRecentlyDeleted: async () => {}, roundMoney: (n) => n,
}));
vi.mock('../services/sharedTrips', () => ({
  subscribeToSharedTrips: () => () => {}, subscribeToSharedTripItems: () => () => {}, getSharedTrip: () => new Promise(() => {}),
  createSharedTrip: async () => 'x', updateSharedTrip: async () => {}, saveSharedExpense: async () => {}, deleteSharedExpense: async () => {},
  addSharedSettlement: async () => {}, deleteSharedSettlement: async () => {}, deleteSharedTrip: async () => {},
  joinSharedTrip: async () => 'm', linkFriendToTrip: async () => {}, unlinkAccount: async () => {},
}));

const { default: TodayTab } = await import('../features/transactions/TodayTab');
const { default: HistoryTab } = await import('../features/transactions/HistoryTab');
const { default: IncomeTab } = await import('../features/income/IncomeTab');
const { default: StatsTab } = await import('../features/stats/StatsTab');
const { default: DebtsPage } = await import('../features/debts/DebtsPage');
const { ShellContext } = await import('../app/shellContext');
const { default: SettingsTab } = await import('../features/settings/SettingsTab');
const { default: ProfilePage } = await import('../features/profile/ProfilePage');
const { default: AddSheet } = await import('../components/AddSheet');
const { default: BillsPage } = await import('../features/bills/BillsPage');
const { default: BudgetPage } = await import('../features/budget/BudgetPage');
const { default: PlannerPage } = await import('../features/planner/PlannerPage');
const { default: AdminCard } = await import('../features/admin/AdminCard');
const { default: SavingsPage } = await import('../features/savings/SavingsPage');
const { default: GoalsPage } = await import('../features/goals/GoalsPage');
const { default: EditTransactionModal } = await import('../components/EditTransactionModal');
const { default: RecurringRuleModal } = await import('../features/plan/RecurringRuleModal');
const { default: BudgetEditorModal } = await import('../features/plan/BudgetEditorModal');
const { default: GoalModal } = await import('../features/plan/GoalModal');
const { default: TripDetail } = await import('../features/trips/TripDetail');
const { default: TripModal } = await import('../features/trips/TripModal');
const { default: TripCloseModal } = await import('../features/trips/TripCloseModal');
const { default: TripsPanel } = await import('../features/trips/TripsPanel');
const { computeTripSummary } = await import('../utils/split');

// Fixtures are relative to "now"; pin it to the 8th so the
// carry-forward expectations (days 10–35 back are last month) hold whatever today is.
vi.useFakeTimers({ toFake: ['Date'] });
vi.setSystemTime(new Date(2026, 9, 8, 12));
const now = new Date();
const iso = (daysAgo, hour = 12) => { const d = new Date(now); d.setDate(d.getDate() - daysAgo); d.setHours(hour, 0, 0, 0); return d.toISOString(); };
const month = (isoStr) => isoStr.slice(0, 7);

const transactions = [
  { id: 't1', type: 'expense', name: 'Swiggy', amount: 320, date: iso(0), month: month(iso(0)), category: 'food' },
  { id: 't2', type: 'expense', name: 'Petrol', amount: 1500, date: iso(1), month: month(iso(1)) },
  { id: 't3', type: 'expense', name: 'Netflix', amount: 649, date: iso(3), month: month(iso(3)), wasteAmount: 649, recurringId: 'r2' },
  { id: 't4', type: 'savings', name: 'Nifty SIP', amount: 5000, savingsType: 'sip', platform: 'Zerodha', date: iso(2), month: month(iso(2)) },
  { id: 't5', type: 'person', direction: 'lent', name: 'Ravi', amount: 1000, date: iso(10), month: month(iso(10)) },
  { id: 't6', type: 'expense', name: 'House rent', amount: 12000, date: iso(35), month: month(iso(35)) },
  { id: 't7', type: 'expense', name: 'Zomato', amount: 450, date: iso(33), month: month(iso(33)) },
];
const income = [
  { id: 'i1', name: 'Salary', amount: 60000, date: iso(5), month: month(iso(5)) },
  { id: 'i3', name: 'Salary', amount: 60000, date: iso(35), month: month(iso(35)) },   // last month → carried forward
  { id: 'i2', name: 'Ravi', amount: 400, isRepaymentRec: true, date: iso(4), month: month(iso(4)) },
];
const settings = {
  theme: 'light',
  carryForward: { enabled: true, startMonth: month(iso(0)), includeNegative: false },
  budgets: { total: 25000, categories: { food: 4000, fuel: 2000 } },
  categoryRules: { 'amazon': 'groceries' },
  goals: [{ id: 'g1', name: 'Emergency fund', target: 100000, startDate: '2026-01-01', deadline: '2027-01-01', savingsType: 'sip' }],
};
const rules = [
  { id: 'r1', name: 'House rent', amount: 12000, kind: 'expense', category: 'rent', frequency: 'monthly', dayOfMonth: 1, startDate: '2026-01-01', active: true, autoPost: false },
  { id: 'r2', name: 'Netflix', amount: 649, kind: 'expense', category: 'subscriptions', frequency: 'monthly', dayOfMonth: 3, startDate: '2026-01-03', active: true, autoPost: true },
  { id: 'r3', name: 'Salary', amount: 60000, kind: 'income', frequency: 'monthly', dayOfMonth: 1, startDate: '2026-01-01', active: false },
];
const recurring = {
  rules, rulesLoaded: true,
  due: [{ rule: rules[0], dateKey: now.toLocaleDateString('en-CA') }, { rule: rules[1], dateKey: now.toLocaleDateString('en-CA') }],
  manualDue: [{ rule: rules[0], dateKey: now.toLocaleDateString('en-CA') }, { rule: rules[1], dateKey: now.toLocaleDateString('en-CA') }],
  upcoming: [{ rule: rules[1], next: '2099-01-03' }],
  post: async () => true, skip: async () => true, skipAllFor: async () => true,
  saveRule: async () => true, removeRule: async () => true, toggleActive: async () => true,
};
const period = { type: 'current_month', value: month(iso(0)) };
const noop = () => {};
const common = {
  transactions, income, settings, recurring, selectedPeriod: period, onPeriodChange: noop, theme: 'light',
  user: { uid: 'u', email: 'u@example.com' }, onPatchSettings: noop, onLearnCategory: noop, recentlyDeleted: [],
  restoreDeletedItem: noop, permanentlyDeleteRecentlyDeletedItem: noop, emptyTrash: noop,
};

const render = (el) => renderToStaticMarkup(el);

describe('screens render with planning features', () => {
  it('Home shows safe-to-spend, bills due and category chips', () => {
    const html = render(<TodayTab {...common} onAdd={noop} />);
    expect(html).toContain('Safe to spend today');
    expect(html).toMatch(/Due · \d+ late/);
    expect(html).toContain('House rent');          // the rent rule is overdue → listed with Pay
    // phone Home: month card → quick entry → bills → explore; recent activity off by default
    const shell = { goTo: noop, barTabs: ['bills', 'stats', 'history'], month: month(iso(0)), setMonth: noop, user: common.user, openProfile: noop, openAdd: noop, toast: noop };
    const phone = render(<ShellContext.Provider value={shell}><TodayTab {...common} onAdd={noop} /></ShellContext.Provider>);
    const at = ['id="home-summary"', 'id="home-quick-entry"', 'class="home-bills"', 'class="home-explore"'].map((s) => phone.indexOf(s));
    expect(at.every((i) => i > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(phone).not.toContain('id="recent-entries"');
    // wide screens keep recent activity (it fills the right column)
    expect(render(<ShellContext.Provider value={{ ...shell, desktop: true }}><TodayTab {...common} onAdd={noop} onAddIncome={noop} /></ShellContext.Provider>)).toContain('id="recent-entries"');
  });

  it('Home: no bills section when nothing is due; Explore in the chosen order', () => {
    const shell = { goTo: noop, barTabs: ['history', 'bills', 'stats'], month: month(iso(0)), setMonth: noop, user: common.user, openProfile: noop, openAdd: noop, toast: noop };
    const html = render(<ShellContext.Provider value={shell}><TodayTab {...common} onAdd={noop} recurring={{ ...recurring, rules: [] }} /></ShellContext.Provider>);
    expect(html).not.toContain('home-bills');
    const order = ['income', 'trips', 'external', 'budget', 'people', 'savings'].map((k) => html.indexOf(`id="explore-${k}"`));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html).not.toContain('id="explore-bills"');      // it's in the bar
    expect(html).toContain('₹600 owed to you');            // Ravi: lent 1,000, paid back 400 (as income)
    expect(html).toContain('id="month-prev"');              // the month switcher sits on the overview card
    expect(html).not.toContain('id="home-add-panel"');      // phone: the "+" sheet, not an inline form
  });

  it('Home on wide screens: the full Add form, no quick entry', () => {
    const shell = { goTo: noop, barTabs: ['history', 'bills', 'stats'], month: month(iso(0)), setMonth: noop, user: common.user, openProfile: noop, openAdd: noop, toast: noop, desktop: true };
    const html = render(<ShellContext.Provider value={shell}><TodayTab {...common} onAdd={noop} onAddIncome={noop} /></ShellContext.Provider>);
    expect(html).toContain('id="home-add-panel"');
    expect(html).not.toContain('id="home-quick-entry"');
    for (const k of ['expense', 'income', 'debt', 'savings']) expect(html).toContain(`id="add-kind-${k}"`);
    expect(html).not.toMatch(/autofocus/i);                        // opening Home doesn't grab the keyboard
  });

  it('Add: what it is for comes first, then the amount — every kind', () => {
    const first = { expense: 'add-name', income: 'income-name', debt: 'debt-name', savings: 'savings-name' };
    for (const [kind, id] of Object.entries(first)) {
      const html = render(<AddSheet {...common} initialKind={kind} onAdd={noop} onAddIncome={noop} onClose={noop} />);
      const name = html.indexOf(`id="${id}"`), amount = html.indexOf('id="add-amount"');
      expect(name, kind).toBeGreaterThan(0);
      expect(amount, kind).toBeGreaterThan(name);
      expect(html.slice(html.lastIndexOf('<input', name), html.indexOf('>', name)), kind).toMatch(/autofocus/i);   // the keyboard opens on it
    }
  });

  it('History tab shows search, category filter chips and badges', () => {
    const html = render(<HistoryTab {...common} onUpdateTransaction={noop} onDeleteTransaction={noop} onAddTransaction={noop} onAddIncome={noop} />);
    expect(html).toContain('history-search');
    expect(html).toContain('id="history-kind-expense"');
    // only the most recent day is open; earlier days are collapsed
    expect(html).toContain('>Today<');
    expect(html).toContain('>Yesterday<');
    expect(html).toContain('Swiggy');
    expect(html).toContain('Food &amp; Dining');
    // Days are open by default now (4.3) — no tapping each day open
    expect(html).toContain('Petrol');
    expect(html).toContain('Netflix');
    expect(html).not.toContain('>Done<');               // only debts show a status
  });

  it('History: money in and out in one list — kind, signed amount, status, edit and delete', () => {
    const today = [
      transactions[0],
      { id: 'l1', type: 'person', direction: 'lent', name: 'Kiran', amount: 500, date: iso(0, 10), month: month(iso(0)) },
      { id: 'w1', type: 'cash', name: 'ATM', amount: 2000, date: iso(0, 9), month: month(iso(0)) },
    ];
    const inToday = [
      { id: 's1', name: 'Salary', amount: 50000, date: iso(0, 8), month: month(iso(0)) },
      { id: 'b1', name: 'Ravi', amount: 2000, isBorrowed: true, date: iso(0, 7), month: month(iso(0)) },
    ];
    const html = render(<HistoryTab {...common} transactions={today} income={inToday} onUpdateTransaction={noop} onDeleteTransaction={noop} onUpdateIncome={noop} onDeleteIncome={noop} />);
    expect(html).toContain('class="hist-row"');
    expect(html).toMatch(/hist-kind"[^>]*>Expense</);
    expect(html).toMatch(/hist-kind"[^>]*>Income</);                            // money-in entries are listed too
    expect(html).toMatch(/hist-kind"[^>]*>Borrowed</);
    expect(html).toMatch(/hist-kind"[^>]*>Withdrew cash</);
    expect(html).toContain('class="hist-tile"');
    expect(html).toMatch(/hist-amount[^>]*>\+₹/);                                // money in: +
    expect(html).toMatch(/hist-amount[^>]*>−₹/);                                   // money out: −
    expect(html).toMatch(/hist-status[^>]*>.*?(Done|Open|Settled)/);
    expect(html).toMatch(/aria-label="Edit [^"]+"/);
    expect(html).toMatch(/aria-label="Delete [^"]+"/);
    expect(html).toContain('id="history-kinds"');
  });

  it('Add → Expense: several items in one line become one expense each', async () => {
    const { parseQuickEntries } = await import('../utils/smartInput');
    expect(parseQuickEntries('coffee 250 water 50 tea 150')).toHaveLength(3);
  });

  it('Stats: balance, glance, six months, against last month, calendar, where the money went, big picture — report behind a button', () => {
    const html = render(<StatsTab {...common} />);
    const at = (t) => html.indexOf(t);
    for (const t of ['id="stats-timeline"', 'Remaining balance', 'Out this month', 'id="stats-glance"', 'id="stats-trend"', 'id="stats-compare"', 'id="stats-calendar"', 'Where the money went', 'The big picture', 'id="stats-top"']) expect(at(t)).toBeGreaterThan(-1);
    expect(at('id="stats-timeline"')).toBeLessThan(at('id="stats-glance"'));
    expect(html).toMatch(/id="tl-range-1M"[^>]*aria-selected="true"/);   // opens on one month
    expect(at('id="stats-trend"')).toBeLessThan(at('id="stats-compare"'));
    expect(at('id="stats-compare"')).toBeLessThan(at('id="stats-calendar"'));
    expect(at('id="stats-calendar"')).toBeLessThan(at('Where the money went'));
    const went = html.slice(at('id="money-went"'), at('id="stats-big-picture"'));
    expect(went).toMatch(/Food &amp; Dining|Groceries|Transport|Shopping/);   // categories, not just "Expense"
    expect(went).not.toContain('>Expense<');
    // The report is no longer on the page: it opens from the header button
    expect(html).toContain('id="stats-open-report"');
    expect(html).not.toContain('id="report-day"');
    expect(html).not.toContain('id="report-banner"');
    expect(html).not.toContain('A new report is ready');      // report day the 1st, clock the 8th: not fresh
    const fresh = render(<StatsTab {...common} settings={{ ...settings, report: { day: 7 } }} />);
    expect(fresh).toContain('A new report is ready');
  });

  it('Bills page shows the month timeline, presets and every rule', () => {
    const html = render(<BillsPage {...common} />);
    expect(html).toContain('Bills &amp; payments');
    expect(html).toContain('House rent');
    expect(html).toContain('7 days late');                 // rent was due on the 1st (test clock: the 8th)
    expect(html).toContain('id="preset-electricity"');     // only two bills so far → common payments shown
    expect(html).toContain('id="preset-health"');
    expect(html).toContain('All regular payments');
    expect(html).toContain('Every 3rd · Subscriptions · auto');
  });

  it('Budget page: envelopes and six months when a budget is set; a ready-made one when not', () => {
    const set = render(<BudgetPage {...common} />);
    expect(set).toContain('Left to spend');
    expect(set).toContain('id="budget-plan"');
    expect(set).toContain('Left to save or spare');
    expect(set).toContain('Add tax, PF…');
    expect(set).toContain('By category');
    expect(set).toContain('Last 6 months');
    const none = render(<BudgetPage {...common} settings={{}} />);
    expect(none).toContain('Your budget, ready to go');
    expect(none).toContain('budget-use-suggestion');
  });

  it('Budget page: the money plan health check', () => {
    const html = render(<BudgetPage {...common} />);
    expect(html).toContain('id="money-plan"');
    expect(html).toMatch(/Money plan · October/);
    expect(html).toMatch(/\d of 4 healthy/);
    expect(html).toContain('Essentials');
    expect(html).toContain('EMIs &amp; loans');
    expect(html).toContain('Investments');
    expect(html).toContain('Emergency fund');
  });

  it('Net worth on Savings, festivals on Budget', () => {
    const sav = render(<SavingsPage {...common} />);
    expect(sav).toContain('id="net-worth"');
    expect(sav).toContain('Net worth');
    const bud = render(<BudgetPage {...common} settings={{ ...common.settings, events: [{ id: 'd', name: 'Diwali', start: '2026-10-01', end: '2026-10-10', limit: 9000 }] }} />);
    expect(bud).toContain('id="budget-events"');
    expect(bud).toContain('Diwali');
    expect(bud).not.toMatch(/NaN/);
  });

  it('UPI sheet and Wrapped render', async () => {
    const { default: UpiSheet } = await import('../components/UpiSheet');
    const { default: WrappedModal } = await import('../features/stats/components/WrappedModal');
    const upi = render(<UpiSheet fromName="Kiran" toName="Ravi" amount={1800} note="Goa" onClose={() => {}} />);
    expect(upi).toContain('Settle by UPI');
    expect(upi).toContain('Ravi’s UPI ID');
    const w = render(<WrappedModal transactions={transactions} income={income} rules={{}} todayKey="2026-10-08" monthWin={{ start: '2026-09-08', last: '2026-10-07', label: '8 Sep – 7 Oct' }} onClose={() => {}} />);
    expect(w).toContain('Your money, wrapped');
    expect(w).toContain('id="wrapped-amounts"');
    expect(w).toContain('My money, wrapped — 8 Sep – 7 Oct');
  });

  it('Stats: Ask, Heads-up and Habits', () => {
    const html = render(<StatsTab {...common} />);
    expect(html).toContain('id="stats-ask"');
    expect(html).toContain('id="stats-heads-up"');
    expect(html).toContain('This month will end near');
    expect(html).toContain('id="stats-habits"');
    expect(html).toMatch(/no-spend day/);
    expect(html).toContain('Start a 52-week saving challenge');
    expect(html).not.toMatch(/NaN|undefined/);
  });

  it('Admin sees: read-only list with filters (owner only in Profile)', () => {
    const t = Date.now();
    const users = [
      { uid: 'u1', name: 'Asha', email: 'asha@x.in', lastOpenedAt: t - 3600e3, lastEntryAt: t - 7200e3, entries: 12, platform: 'android', createdAt: t - 9e9 },
      { uid: 'u2', name: '', email: 'b@x.in', lastOpenedAt: t - 40 * 864e5, lastEntryAt: null, entries: 0, platform: 'web' },
    ];
    const html = render(<AdminCard users={users} />);
    expect(html).toContain('id="admin-sees"');
    expect(html).toContain('asha@x.in');                       // Active is the default tab
    expect(html).not.toContain('b@x.in');                      // quiet 40 days → Inactive
    for (const t of ['active', 'inactive', 'deleted', 'all']) expect(html).toContain(`id="admin-tab-${t}"`);
    expect(html).not.toContain('Opens, adds nothing');         // the chip wall is gone
    expect(html).toContain('id="admin-stats"');                // 4.6: numbers as tiles
    for (const v of ['people', 'inbox', 'insights', 'health', 'control', 'team']) expect(html).toContain(`id="admin-view-${v}"`);
    expect(render(<AdminCard users={users} readOnly />)).not.toContain('id="admin-view-control"');   // trustees can't steer
    const closed = render(<AdminCard users={users} admin={{ u2: { state: 'deleted', deletedAt: t - 864e5, purgeAfter: t + 89 * 864e5 } }} />);
    expect(closed).not.toContain('b@x.in');
    const plain = render(<ProfilePage {...common} user={{ uid: 'x', email: 'someone@x.in', emailVerified: true }} />);
    expect(plain).not.toContain('Admin sees');
    const owner = render(<ProfilePage {...common} user={{ uid: 'x', email: 'thrishankkuntimaddi@gmail.com', emailVerified: true }} />);
    expect(owner).toContain('Admin sees');
  });

  it('Planner: every calculator renders a result', () => {
    for (const tab of ['retirement', 'fire', 'education', 'sip', 'loan', 'tax']) {
      const html = render(<PlannerPage {...common} settings={{ ...common.settings, planner: { tab } }} />);
      expect(html).toContain('planner-tabs');
      expect(html).toContain('planner-big');
      expect(html).not.toMatch(/NaN|Infinity|undefined/);
    }
    expect(render(<PlannerPage {...common} />)).toContain('You’ll need at 60');
  });

  it('Savings page shows rate, where it goes and a link to Goals', () => {
    const html = render(<SavingsPage {...common} />);
    expect(html).toContain('Saved in October');
    expect(html).toContain('Where it goes');
    expect(html).toContain('SIP');
    expect(html).toContain('id="savings-goals"');
    expect(render(<GoalsPage {...common} />)).toContain('Emergency fund');
  });

  it('Goals: a plan to buy — estimate vs actual, bought, left, to expenses', () => {
    const goals = [{ id: 'p1', name: 'Bike', linked: true, status: 'active', items: [
      { id: 'a', name: 'Helmet', est: 3000, actual: 3400, done: true },
      { id: 'b', name: 'Fog lights', est: 2500, actual: null, done: false },
      { id: 'c', name: 'Top box', est: 4000, actual: null, done: true, txnId: 't1' },
    ] }];
    const html = render(<GoalsPage {...common} settings={{ ...settings, goals }} />);
    expect(html).toContain('id="plan-p1"');
    expect(html).toContain('2 of 3 bought');
    expect(html).toContain('₹9,500.00');     // estimate
    expect(html).toContain('₹7,400.00');     // spent: 3,400 + 4,000
    expect(html).toContain('₹2,500.00');     // left to buy
    expect(html).toContain('+₹400.00 over');
    expect(html).toContain('id="plan-log-p1"');   // the helmet isn't in expenses yet
    expect(html).not.toMatch(/NaN|undefined/);
  });

  it('Debts: money paid back as income counts; gifts are left out', () => {
    const tx = [...transactions, { id: 'g', type: 'person', direction: 'given_gift', name: 'Sita', amount: 300, date: iso(1) }];
    const html = render(<DebtsPage {...common} transactions={tx} />);
    expect(html).toContain('Owed to you');
    expect(html).toContain('Ravi');
    expect(html).toContain('₹600.00');
    expect(html).not.toContain('Sita');
    const empty = render(<DebtsPage {...common} transactions={[]} income={[]} />);
    expect(empty).toContain('No debts yet');
  });

  it('Goals: kept with someone, monthly share, move / used / collect', () => {
    const goals = [
      { id: 'g2', name: 'Bike', target: 100000, monthly: 20000, heldWith: 'Pritam', linked: true, startDate: '2026-09-01', moves: [] },
      { id: 'g3', name: 'Phone', target: 1000, linked: true, heldWith: 'Cash', startDate: '2026-09-01' },
      { id: 'g4', name: 'Trip', target: 5000, linked: true, status: 'used', endedOn: '2026-09-20', endNote: 'Hospital' },
    ];
    const tx = [...transactions, { id: 'gs', type: 'savings', goalId: 'g3', amount: 1000, date: iso(1) }];
    const html = render(<GoalsPage {...common} transactions={tx} settings={{ ...settings, goals }} />);
    expect(html).toContain('Kept with <strong');
    expect(html).toContain('Pritam');
    expect(html).toContain('₹20,000.00 still to put aside this month');
    expect(html).toContain('id="goal-move-g2"');
    expect(html).toContain('id="goal-used-g2"');
    expect(html).toContain('id="goal-collect-g3"');        // reached → collect it
    expect(html).toContain('Finished · 1');
  });

  it('Profile shows the account, appearance, customize and every settings section', () => {
    const user = { uid: 'u', email: 'asha@example.com', displayName: 'Asha Rao', emailVerified: true, providerData: [{ providerId: 'google.com' }], metadata: { creationTime: '2025-02-01T00:00:00Z' } };
    const html = render(<ProfilePage {...common} user={user} onThemePrefChange={noop} onSignOut={noop} onBack={noop}
      settings={{ ...settings, ui: { tabs: ['plan', 'today', 'stats', 'income'], start: 'stats' } }} devices={{ devices: [{ id: 'd' }], thisId: 'd' }} />);
    expect(html).toContain('Asha Rao');
    expect(html).toContain('AR');                            // initials avatar
    expect(html).toContain('Member since February 2025');
    // One pattern: a few sections of rows; each row opens its setting.
    // Appearance is one row (Theme, Animations, Language open inside it).
    for (const t of ['Preferences', 'Appearance', 'Light · animations on', 'Sounds', 'Reminders', 'Currency', 'Month Carry Forward',
      'Personalize', 'Bottom bar', 'Home screen', 'Open the app on', 'Help &amp; support', 'Help center',
      'Your data', 'Sync', 'Data Management', 'About', 'Account', 'Reset']) expect(html).toContain(t);
    for (const id of ['appearance', 'reminders', 'custom-bar', 'custom-home', 'custom-start', 'currency', 'month-carry-forward', 'help', 'sync', 'data-management', 'account', 'reset']) expect(html).toContain(`id="group-${id}"`);
    expect(html).toContain('INR · Indian rupee');           // row summaries say what's set
    expect(html).not.toContain('id="reminder-daily"');       // settings open on tap, not all at once
    expect(html).not.toContain('id="theme-light"');          // theme lives inside Appearance now
    expect(html).toContain('class="profile-detail"');        // the panel beside (wide) / instead of (phone) the list
    expect(html).toContain('Home · Bills · Stats · Money in');  // bar summary follows settings.ui (Home fixed first; Plan → Bills)
  });

  it('Help center: search, talk to us, guides, gestures and answers', async () => {
    const { default: HelpCenter } = await import('../features/profile/HelpCenter');
    const html = render(<HelpCenter />);
    for (const id of ['help-search', 'help-talk-bug', 'help-talk-idea', 'help-talk-question', 'help-start-tour']) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('Swipe an entry to the left');
    expect(html).toContain('How do I delete my account?');
  });

  it('the + sheet: four kinds, each with an amount field and a save button', () => {
    const kinds = { expense: 'btn-save-entry', income: 'btn-save-income', debt: 'btn-save-debt', savings: 'btn-save-savings' };
    for (const [kind, save] of Object.entries(kinds)) {
      const html = render(<AddSheet {...common} initialKind={kind} onAdd={noop} onAddIncome={noop} onClose={noop} />);
      for (const k of Object.keys(kinds)) expect(html).toContain(`id="add-kind-${k}"`);
      expect(html).toContain(save);
      expect(html).toContain('id="add-amount"');
    }
    const exp = render(<AddSheet {...common} onAdd={noop} onAddIncome={noop} onClose={noop} />);
    expect(exp).toContain('Gave someone');
    expect(exp).toContain('id="expense-mode-withdraw"');                // cash out of the bank: not spending, not saving
    expect(exp).toContain('id="paid-cash"');                            // "Paid with: Cash"
    const debt = render(<AddSheet {...common} initialKind="person" onAdd={noop} onAddIncome={noop} onClose={noop} />);
    for (const m of ['lent', 'borrowed', 'got_back', 'paid_back']) expect(debt).toContain(`id="debt-move-${m}"`);
    const sav = render(<AddSheet {...common} initialKind="savings" options={{ goalId: 'g1' }} onAdd={noop} onAddIncome={noop} onClose={noop} />);
    expect(sav).toContain('id="savings-goal-g1"');
    expect(sav).not.toContain('Cash Savings');                          // cash isn't offered as saving any more
    expect(sav).toContain('id="savings-type-deposit"');
    expect(sav).toContain('placeholder="Emergency fund (optional name)"');   // pre-selected goal
  });

  it('Home renders sections in the customised order and hides switched-off ones', () => {
    const html = render(<TodayTab {...common} onAdd={noop} settings={{ ...settings, ui: { homeOrder: ['recent', 'add', 'overview', 'bills'], homeHidden: ['overview'] } }} />);
    expect(html).not.toContain('id="home-summary"');
    expect(html.indexOf('home-recent')).toBeLessThan(html.indexOf('home-add'));
    expect(html.indexOf('home-add')).toBeLessThan(html.indexOf('home-bills'));
  });

  it('Settings tab groups everything into collapsible sections with summaries', () => {
    const html = render(<SettingsTab {...common} onThemePrefChange={noop} onSignOut={noop} isStandalone />);
    for (const title of ['Sync', 'Appearance', 'Month Carry Forward', 'Data Management', 'Account', 'Reset']) expect(html).toContain(title);
    expect(html).toContain('Backup, import, export, trash');   // closed groups show a summary line
    expect(html).toContain('aria-expanded="false"');
  });


  it('Income tab shows last month\'s leftover as a non-editable carry-forward line', () => {
    const html = render(<IncomeTab {...common} onAddIncome={noop} onUpdateIncome={noop} onDeleteIncome={noop} onDeleteTransaction={noop} />);
    expect(html).toContain('Carried forward from');
    expect(html).toContain('Carry forward');
    expect(html).toContain('>auto<');
    // last month: 60000 − 12000 rent − 450 zomato − 1000 lent = 46550 carried in
    expect(html).toContain('46,550');
  });

  it('Stats balance includes the carried amount', () => {
    const html = render(<StatsTab {...common} />);
    // this month on its own: 60000 + 400 − 320 − 1500 − 649 − 5000 = 52,931; plus 46,550 carried in
    expect(html).toContain('99,481');
    // total income = 60000 salary + 400 repayment + 46,550 carry
    expect(html).toContain('1,06,950');
  });

  it('Trips: detail shows the settle-up plan, close modal offers ledger posting', async () => {
    const trip = {
      id: 'trip1', name: 'Goa road trip', status: 'open', meMemberId: 'p1', startDate: '2026-10-01', endDate: '2026-10-03',
      members: [{ id: 'p1', name: 'Arjun' }, { id: 'p2', name: 'Bala', groupId: 'g1' }, { id: 'p3', name: 'Chitra' }, { id: 'p4', name: 'Dev' }, { id: 'p5', name: 'Esha', groupId: 'g1' }],
      expenses: [
        { id: 'e1', title: 'Fuel', amount: 11000, paidBy: 'p1', splitAmong: [], date: '2026-10-01' },
        { id: 'e2', title: 'Hotel', amount: 8000, paidBy: 'p2', splitAmong: [], date: '2026-10-02' },
        { id: 'e3', title: 'Food', amount: 3000, paidBy: 'p3', splitAmong: [], date: '2026-10-02' },
        { id: 'e4', title: 'Drinks', amount: 2500, paidBy: 'p4', splitAmong: [], date: '2026-10-03' },
      ],
      settlements: [],
    };
    // open trip → one screen: the Person | What | Amount sheet and the live settlement side by side
    const open = render(<TripDetail trip={trip} onChange={noop} onEdit={noop} onShare={noop} onClose={noop} onReopen={noop} />);
    expect(open).toContain('data-sheet="trip-sheet"');
    for (const h of ['Person', 'What', 'Amount ₹']) expect(open).toContain(`>${h}<`);
    expect(open).toMatch(/data-r="4"[^>]*data-c="0"/);              // 4 rows + the empty row to type into
    expect(open).toContain('Who pays whom');                          // no second step: the plan is right there
    expect(open).not.toContain('Done — see who pays whom');
    expect(open).toContain('24,500');
    // money collected up front: Dev holds ₹2,000 from Arjun for food
    expect(open).toContain('id="trip-pool-collect"');
    const pooled = render(<TripDetail trip={{ ...trip, settlements: [{ id: 'a1', kind: 'advance', fromUnit: 'm:p1', toUnit: 'm:p4', toMember: 'p4', amount: 2000, note: 'Food' }] }} onChange={noop} onShare={noop} onClose={noop} onReopen={noop} />);
    expect(pooled).toContain('holds the money');
    expect(pooled).toContain('Every handover');
    expect(pooled).not.toContain('Settled so far');
    expect(pooled).not.toMatch(/NaN|undefined/);
    // closed trip → step 2: the settlement
    const html = render(<TripDetail trip={{ ...trip, status: 'closed' }} onChange={noop} onEdit={noop} onShare={noop} onClose={noop} onReopen={noop} onDelete={noop} />);
    expect(html).toContain('Delete');
    expect(html).toContain('Who pays whom');
    expect(html).toContain('Bala &amp; Esha');
    expect(html).toContain('24,500');
    expect(html).toContain('2,400');   // Dev → Arjun
    expect(html).toContain('one wallet');
    const close = render(<TripCloseModal trip={trip} summary={computeTripSummary(trip)} onConfirm={noop} onClose={noop} />);
    expect(close).toContain('Log my share as an expense');
    expect(close).toContain('4,900');
    expect(render(<TripModal trip={trip} onSave={noop} onDelete={noop} onClose={noop} />)).toContain('Pays with');
    expect(render(<TripsPanel user={{ uid: 'u' }} onAddTransaction={noop} onDeleteTransaction={noop} />)).toContain('No trips yet');
    const { default: TripsList } = await import('../features/trips/components/TripsList');
    const list = render(<TripsList activeTrips={[trip]} closedTrips={[{ ...trip, id: 'c1', status: 'closed' }]} archivedTrips={[{ ...trip, id: 'a1', status: 'archived' }]}
      showHistory setShowHistory={noop} showArchived setShowArchived={noop} onOpen={noop} onShare={noop} onEdit={noop} onDelete={noop} onArchive={noop} onUnarchive={noop} onNew={noop} />);
    expect(list).toContain('Active trips · 1');
    expect(list).toContain('Trip History (1)');
    expect(list).toContain('Archived (1)');
    expect(list).toContain('Share summary');
    expect(list).toContain('Unarchive');
  });

  it('Shared trip: a friend sees every row, edits only their wallet\'s, and cannot close', async () => {
    const goa = {
      id: 'goaSharedTripId1234', name: 'Goa', status: 'open', shared: true, isOwner: false, ownerUid: 'uMe', ownerName: 'Thrishank',
      meMemberId: 'ha', startDate: '2026-10-01',
      members: [{ id: 'me', name: 'Thrishank' }, { id: 'mu', name: 'Muza', groupId: 'w' }, { id: 'ha', name: 'Hanudeep', groupId: 'w' }, { id: 'pr', name: 'Preetham' }],
      uidMember: { uMe: 'me', uMu: 'mu', uHa: 'ha' }, memberUids: ['uMe', 'uMu', 'uHa'],
      people: { uMe: { name: 'Thrishank K' }, uMu: { name: 'Muza' }, uHa: { name: 'Hanudeep' } },
      expenses: [
        { id: '1_a', title: 'Fuel', amount: 4000, paidBy: 'me' },
        { id: '2_b', title: 'Lunch', amount: 4000, paidBy: 'mu' },
      ],
      settlements: [],
    };
    const ops = { saveRows: noop, addSettlement: noop, removeSettlement: noop };
    const friend = render(<TripDetail trip={goa} ops={ops} onChange={noop} onShare={noop} onInvite={noop} onClose={noop} onReopen={noop} onDelete={noop} />);
    expect(friend).toContain('sheet-locked');                                       // Thrishank's row is read-only for Hanudeep
    expect(friend).toMatch(/class="sheet-row"[^>]*>(?:(?!sheet-row).)*Lunch/s);     // Muza's (wallet partner) row is editable
    expect(friend).not.toContain('Close trip');
    expect(friend).not.toContain('Invite');
    expect(friend).toContain('Shared by Thrishank');
    expect(friend).toContain('Hanudeep</strong> <span style="color:var(--text-muted)">owes</span> <strong>Muza');
    expect(friend).toContain('Where the money went');
    const owner = render(<TripDetail trip={{ ...goa, isOwner: true, meMemberId: 'me' }} ops={ops} onChange={noop} onShare={noop} onInvite={noop} onClose={noop} onReopen={noop} onDelete={noop} />);
    expect(owner).not.toContain('sheet-locked');
    expect(owner).toContain('Close trip');
    expect(owner).toContain('Invite');
    expect(owner).toContain('not joined');                                          // Preetham hasn't opened the link yet
    const closedForFriend = render(<TripDetail trip={{ ...goa, status: 'closed' }} ops={ops} onChange={noop} onShare={noop} onClose={noop} onReopen={noop} onLogMine={noop} />);
    expect(closedForFriend).toContain('Add to my ledger');
    expect(closedForFriend).toContain('only its creator can reopen it');
    expect(closedForFriend).not.toContain('Reopen<');

    const { default: TripInviteModal } = await import('../features/trips/TripInviteModal');
    const invite = render(<TripInviteModal trip={{ ...goa, isOwner: true }} friends={[{ uid: 'uDi', name: 'Dinesh' }]} onLinkFriend={noop} onClose={noop} />);
    expect(invite).toContain('?trip=goaSharedTripId1234');
    expect(invite).toContain('Email');
    expect(invite).toContain('Dinesh');
    expect(invite).toContain('3 of 4 joined');
    const makeShared = render(<TripInviteModal trip={{ ...goa, shared: false }} onMakeShared={noop} onClose={noop} />);
    expect(makeShared).toContain('Which one is you?');
    const { default: JoinTripModal } = await import('../features/trips/JoinTripModal');
    expect(render(<JoinTripModal tripId="goaSharedTripId1234" me={{ uid: 'uPr', name: 'Preetham' }} onJoin={noop} onOpen={noop} onClose={noop} />)).toContain('Loading the trip');
    const { parseInvite } = await import('../features/trips/invite');
    expect(parseInvite('https://x.github.io/ExpenseTracker/?trip=goaSharedTripId1234')).toBe('goaSharedTripId1234');
    expect(parseInvite('hello')).toBe(null);
  });

  it('modals render for new and existing records', () => {
    expect(render(<EditTransactionModal txn={transactions[1]} onSave={noop} onDelete={noop} onClose={noop} />)).toContain('Fuel');
    expect(render(<RecurringRuleModal rule={null} onSave={noop} onClose={noop} />)).toContain('New Recurring Entry');
    expect(render(<RecurringRuleModal rule={rules[0]} onSave={noop} onDelete={noop} onClose={noop} />)).toContain('Edit Recurring');
    expect(render(<BudgetEditorModal budgets={settings.budgets} transactions={transactions} onSave={noop} onClose={noop} />)).toContain('Suggest from history');
    expect(render(<GoalModal goal={settings.goals[0]} onSave={noop} onDelete={noop} onClose={noop} />)).toContain('Edit goal');
  });
});

describe('auth screen', async () => {
  const { default: AuthScreen } = await import('../features/auth/AuthScreen');
  const props = { onSignIn: noop, onSignUp: noop, onGoogle: noop, onResetPassword: noop, setError: noop, loading: false };
  it('offers Google, email login, forgot password and account creation', () => {
    const html = render(<AuthScreen {...props} />);
    expect(html).toContain('Continue with Google');
    expect(html).toContain('Forgot password?');
    expect(html).toContain('Create account');
    expect(html).toContain('id="auth-email"');
  });
  it('shows an auth error', () => {
    expect(render(<AuthScreen {...props} error="Wrong email or password." />)).toContain('Wrong email or password.');
  });
});

describe('accounts', async () => {
  const { default: AccountsPage } = await import('../features/accounts/AccountsPage');
  const { default: AccountModal } = await import('../features/accounts/AccountModal');
  const { default: AddSheet } = await import('../components/AddSheet');
  const { ShellContext } = await import('../app/shellContext');
  const multi = {
    ...settings,
    accounts: [
      { id: 'sbi', name: 'SBI', bank: 'SBI', kind: 'bank', tag: 'Savings', color: 1, opening: 40000, openingDate: '2026-01-01' },
      { id: 'hdfc', name: 'HDFC', bank: 'HDFC', last4: '0098', kind: 'bank', tag: 'Salary', color: 2, opening: 10000, openingDate: '2026-01-01' },
      { id: 'cash', name: 'Cash', kind: 'cash', color: 3, opening: 500, openingDate: '2026-01-01' },
      { id: 'card', name: 'Millennia', kind: 'card', color: 4, opening: -2000, openingDate: '2026-01-01', limit: 50000 },
    ],
    accountsLegacy: 'sbi',
  };
  it('the page: starter accounts before set-up, every group after', () => {
    const before = render(<AccountsPage {...common} onAddTransaction={noop} />);
    expect(before).toContain('id="accounts-starter"');
    expect(before).toContain('Bank · UPI');
    const after = render(<AccountsPage {...common} settings={multi} onAddTransaction={noop} />);
    expect(after).not.toContain('id="accounts-starter"');
    for (const s of ['Bank accounts', 'Credit cards', 'Salary', 'Cards due', 'id="acct-row-hdfc"']) expect(after).toContain(s);
  });
  it('the editor and every Add form offer accounts', () => {
    expect(render(<AccountModal account={null} onSave={noop} onClose={noop} />)).toContain('id="acct-tag-Salary"');
    const shell = { goTo: noop, settings: multi, month: month(iso(0)) };
    const debt = render(<ShellContext.Provider value={shell}><AddSheet {...common} settings={multi} initialKind="debt" options={{ move: 'got_back' }} onAdd={noop} onAddIncome={noop} onClose={noop} /></ShellContext.Provider>);
    expect(debt).toContain('Received in');
    expect(debt).toContain('id="debt-acct-cash"');           // got it back in cash
    for (const kind of ['expense', 'income', 'savings']) {
      expect(render(<ShellContext.Provider value={shell}><AddSheet {...common} settings={multi} initialKind={kind} onAdd={noop} onAddIncome={noop} onClose={noop} /></ShellContext.Provider>), kind).toContain('-hdfc"');
    }
  });
});

describe('kept with me (a friend\'s money you hold)', async () => {
  const { default: HeldPage, KeepModal, HeldMoveModal, GiveBackModal } = await import('../features/held/HeldPage');
  const { default: AccountsPage } = await import('../features/accounts/AccountsPage');
  const { default: MoveMoneyModal } = await import('../features/accounts/MoveMoneyModal');
  const { accountBalances, heldResolver } = await import('../utils/accounts');
  const { holdingState } = await import('../utils/held');
  const accts = {
    ...settings,
    accounts: [
      { id: 'sbi', name: 'SBI', kind: 'bank', color: 1, opening: 8000, openingDate: '2026-01-01' },
      { id: 'cash', name: 'Cash', kind: 'cash', color: 3, opening: 500, openingDate: '2026-01-01' },
    ],
    accountsLegacy: 'sbi',
  };
  const held = [
    { id: 'h1', person: 'Muzamil', note: 'His savings', createdAt: 1, moves: [
      { id: 'a', kind: 'in', amount: 5000, date: iso(6), at: 1, accountId: 'sbi' },
    ] },
    { id: 'h2', person: 'Kiran', createdAt: 1, moves: [
      { id: 'b', kind: 'in', amount: 3000, date: iso(9), at: 1, accountId: 'sbi' },
      { id: 'c', kind: 'out', amount: 3000, date: iso(2), at: 2, accountId: 'sbi', via: 'person', viaName: 'Preetham', reached: false },
    ] },
    { id: 'h3', person: 'Old friend', createdAt: 1, moves: [
      { id: 'd', kind: 'in', amount: 900, date: iso(20), at: 1, accountId: 'cash' },
      { id: 'e', kind: 'out', amount: 900, date: iso(15), at: 2, accountId: 'cash' },
    ] },
  ];
  const s = { ...accts, held };
  const shell = { goTo: noop, settings: s, toast: noop, month: month(iso(0)) };
  const wrap = (el) => render(<ShellContext.Provider value={shell}>{el}</ShellContext.Provider>);

  it('the page: what is not yours, where it is, on the way via someone', () => {
    const html = wrap(<HeldPage {...common} settings={s} />);
    for (const x of ['Kept with me', 'Not yours — kept for others', 'Muzamil', 'His savings', 'id="held-back-h1"', 'id="held-move-h1"',
      'Preetham', 'on the way to', 'id="held-reached-c"', 'Given back', 'id="held-show-closed"']) expect(html).toContain(x);
    expect(html).not.toContain('id="held-back-h2"');   // nothing of Kiran's left with you — only on the way
    expect(html).not.toContain('Old friend');           // closed: behind "Show"
  });
  it('empty: explains it and offers to start', () => {
    const html = wrap(<HeldPage {...common} settings={accts} />);
    expect(html).toContain('id="held-empty-add"');
  });
  it('keep, move and give back forms', () => {
    const st = holdingState(held[0], heldResolver(s));
    expect(wrap(<KeepModal settings={s} names={['Muzamil']} onSave={noop} onClose={noop} />)).toContain('Came into');
    const mv = wrap(<HeldMoveModal settings={s} h={held[0]} s={st} onSave={noop} onClose={noop} />);
    expect(mv).toContain('Muzamil’s money here');
    const back = wrap(<GiveBackModal settings={s} h={held[0]} s={st} names={['Preetham']} onSave={noop} onClose={noop} />);
    for (const x of ['Give back to Muzamil', 'Straight to', 'Via someone', 'id="held-back-from"']) expect(back).toContain(x);
  });
  it('Accounts: the bank shows it all, and says what is whose', () => {
    const html = wrap(<AccountsPage {...common} settings={s} onAddTransaction={noop} />);
    expect(html).toContain('id="accounts-held"');
    expect(html).toContain('Muzamil’s');
    // Kept money never opens a gap between Home and the accounts: the same note with or without it
    const gapOf = (h) => h.match(/id="accounts-gap"[\s\S]*?apart/)?.[0].replace(/\s*\(without what you keep for others\)/, '') ?? null;
    expect(gapOf(html)).toBe(gapOf(wrap(<AccountsPage {...common} settings={accts} onAddTransaction={noop} />)));
  });
  it('Home says when the accounts hold more than the entries, and “My accounts are right” settles it', async () => {
    const { balanceGap } = await import('../utils/accounts');
    const { toKey } = await import('../utils/recurring');
    const { getCarrySettings } = await import('../utils/carryForward');
    const gap = balanceGap(transactions, income, accts, toKey(new Date()));
    expect(Math.abs(gap)).toBeGreaterThan(1);
    expect(wrap(<TodayTab {...common} settings={accts} onAdd={noop} onAddIncome={noop} />)).toContain('id="home-balance-gap"');
    expect(wrap(<AccountsPage {...common} settings={accts} onAddTransaction={noop} />)).toContain('id="accounts-gap-trust"');
    // The difference becomes money you had before tracking: Home and the accounts agree
    const carry = getCarrySettings(accts);
    const fixed = { ...accts, carryForward: { ...carry, opening: -gap } };
    expect(wrap(<TodayTab {...common} settings={fixed} onAdd={noop} onAddIncome={noop} />)).not.toContain('id="home-balance-gap"');
    expect(wrap(<AccountsPage {...common} settings={fixed} onAddTransaction={noop} />)).not.toContain('id="accounts-gap"');
  });
  it('Move money asks whose money it is', () => {
    const b = accountBalances(transactions, income, s);
    const html = wrap(<MoveMoneyModal settings={s} balances={b} from="sbi" to="cash" onAdd={noop} onMoveHeld={noop} onClose={noop} />);
    expect(html).toContain('id="move-whose-mine"');
    expect(html).toContain('id="move-whose-h1"');
  });
  it('Home and Savings point to it', () => {
    const home = wrap(<TodayTab {...common} settings={s} onAdd={noop} onAddIncome={noop} />);
    expect(home).toContain('id="home-held"');
    // Balance = what's in the accounts (yours + Muzamil's 5,000 + Kiran's 0 left), your part under it
    expect(home).toContain('id="home-balance-held"');
    expect(home).toMatch(/id="home-balance-held"[\s\S]*?yours/);
    expect(wrap(<SavingsPage {...common} settings={s} />)).toContain('id="savings-held"');
    expect(wrap(<DebtsPage {...common} />)).toContain('id="debts-held-link"');
  });
});

describe('Admin sees → Insights', () => {
  it('renders adoption, versions and data health from activity', async () => {
    const users = [
      { uid: 'a', email: 'a@x.com', version: '4.5.3', platform: 'android', accounts: 3, budget: true, goals: 1, look: 'glass', settingsKeys: 12, entries: 50, lastOpenedAt: Date.now() },
      { uid: 'b', email: 'b@x.com', version: '4.4.0', platform: 'web', accounts: 0, settingsKeys: 1, entries: 80, lastOpenedAt: Date.now(), lastErrAt: Date.now(), lastErr: 'save: settings · unavailable' },
    ];
    const html = render(<AdminCard users={users} initialView="insights" />);
    expect(html).toContain('id="admin-insights"');
    for (const s of ['Set up accounts', '1 of 2', 'newest 4.5.3', 'Settings look wiped', 'b@x.com', 'save: settings · unavailable']) expect(html).toContain(s);
  });
});

describe('reset note on Home', async () => {
  const { default: WipeNote } = await import('../components/WipeNote');
  const { ShellContext } = await import('../app/shellContext');
  const wrap = (shell, el) => render(<ShellContext.Provider value={shell}>{el}</ShellContext.Provider>);
  it('shows once settings have loaded, for an emptied account with history', () => {
    const el = <WipeNote settings={{ looksIntro: { seen: 1 } }} entryCount={120} onPatchSettings={noop} />;
    expect(wrap({ settingsLoaded: true, user: {} }, el)).toContain('id="wipe-note"');
    expect(wrap({ settingsLoaded: false, user: {} }, el)).toBe('');                // never before they load
    expect(wrap({ settingsLoaded: true, user: {} }, <WipeNote settings={settings} entryCount={120} onPatchSettings={noop} />)).toBe('');
  });
});
