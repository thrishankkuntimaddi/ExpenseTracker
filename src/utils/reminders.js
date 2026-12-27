// ─── Reminders: the plan ─────────────────────────────────────────
// Pure: buildSchedule(now, cfg, data) → the notifications for the next 14
// days. Delivery (Android / desktop / web) lives in native/reminders.js.
//
// Rules
//  • everything is off by default; each type has its own switch and time
//  • at most one notification per type per day
//  • daily nudge: skipped today if something was already logged today
//  • bills: on the day a payment is due — "Have you paid rent?" — unless it
//    was already paid or skipped (auto-pay and income rules never ask)
//  • report: on the chosen report day — the month's report is ready
//  • goals: once a month (each goal's day) — put this month's share aside,
//    or, once reached, collect it from whoever holds it
//  • budget: once when the month passes 80 %, once at 100 % — never repeated
//    (`budgetAt` remembers when each alert was planned, per device)
//  • weekly: one line on the chosen evening; real numbers only when it's
//    planned the same day (otherwise they'd be stale by the time it shows)
//  • insurance (with bills): a heads-up a week before a yearly policy renews
//  • responsibilities: on each one's reminder day (salary day) while
//    something is left to clear this month; a dated one also a week before
//  • borrowed: on a borrowing's check day — and weekly after — while it
//    still looks unused (see utils/borrowed.js)
//  • copy is short, original and never guilt-trips
import { localDateKey, localMonthKey, formatAmount as fullAmount } from './dateHelpers';
import { occurrencesBetween, toKey } from './recurring';
import { categoryOf, categoryMeta } from './categories';
import { computeGoalProgress, isGoalOpen } from './goals';
import { formatMoneyCompact, moneyScale } from './money';
import { respProgress, isRespOpen } from './responsibilities';
import { borrowings } from './borrowed';
import { streak as logStreak } from './engagement';

/* Notifications are one line: drop “.00” on whole amounts (₹15,000, not ₹15,000.00). */
const formatAmount = (n) => (Math.round(n * moneyScale()) % moneyScale() === 0 ? formatMoneyCompact(n) : fullAmount(n));

export const REMINDER_TYPES = ['recurring', 'daily', 'budget', 'report', 'goals', 'weekly', 'responsibilities', 'borrowed'];
export const TONES = [
  { key: 'friendly', label: 'Friendly' },
  { key: 'brief',    label: 'Brief' },
  { key: 'coach',    label: 'Coach' },
];
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
/** The screen a tapped reminder opens. */
export const REMINDER_ROUTE = { daily: 'today', recurring: 'bills', budget: 'budget', weekly: 'stats', report: 'stats', goals: 'savings', responsibilities: 'responsibilities', borrowed: 'today' };

export const DEFAULT_REMINDERS = {
  tone: 'friendly',
  daily:     { enabled: false, time: '21:00', days: ALL_DAYS },
  recurring: { enabled: false, time: '10:00' },
  budget:    { enabled: false, time: '19:00' },
  weekly:    { enabled: false, time: '19:00', day: 0 },
  report:    { enabled: false, time: '09:00' },
  goals:     { enabled: false, time: '11:00' },
  responsibilities: { enabled: false, time: '10:30' },
  borrowed:  { enabled: false, time: '20:00' },
};

/** Settings as stored (possibly partial / older) → complete config. */
export function normaliseReminders(raw = {}) {
  const r = raw ?? {};
  const out = { tone: TONES.some((t) => t.key === r.tone) ? r.tone : DEFAULT_REMINDERS.tone };
  for (const type of REMINDER_TYPES) out[type] = { ...DEFAULT_REMINDERS[type], ...(r[type] ?? {}) };
  return out;
}

export const anyReminderOn = (cfg) => REMINDER_TYPES.some((t) => cfg?.[t]?.enabled);

const DAY = 86400000;
const at = (date, hhmm) => { const [h, m] = (hhmm || '20:00').split(':').map(Number); const d = new Date(date); d.setHours(h, m, 0, 0); return d.getTime(); };
const startOfDay = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d; };
const addDays = (date, n) => { const d = new Date(date); d.setDate(d.getDate() + n); return d; };
const pick = (list, seed) => list[Math.abs(seed) % list.length];
const daySeed = (date) => Math.floor(startOfDay(date).getTime() / DAY);

/** Stable positive 31-bit id (Android notification ids are ints). */
export function reminderId(type, key) {
  let h = 2166136261;
  for (const ch of `${type}:${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 1) || 1;
}

/* ── Copy ─────────────────────────────────────────────────────── */
const COPY = {
  daily: {
    friendly: [
      ['Anything to log today?', 'A quick entry now keeps your month easy to read.'],
      ['Today’s spending', 'Got a minute? Note what went out today while it’s fresh.'],
      ['End-of-day check-in', 'Add today’s expenses — small ones count too.'],
    ],
    brief: [['Log today', 'Add today’s expenses.']],
    coach: [
      ['Close the day', 'Log today’s spending — 30 seconds, then you’re done.'],
      ['Keep the record clean', 'Today’s entries in, tomorrow starts fresh.'],
    ],
  },
  weeklyGeneric: {
    friendly: [['Your week in money', 'Your weekly summary is ready — see where this week went.']],
    brief: [['Weekly summary', 'Tap to see this week.']],
    coach: [['Week review', 'Two minutes: check this week’s spending and plan the next.']],
  },
};

function dailyCopy(tone, seed) { const [t, b] = pick(COPY.daily[tone] ?? COPY.daily.friendly, seed); return { title: t, body: b }; }

/* The evening nudge when there's a streak worth keeping */
function streakCopy(tone, n) {
  if (tone === 'brief') return { title: `${n}-day streak`, body: 'Log today to keep it.' };
  if (tone === 'coach') return { title: `Day ${n + 1} is waiting`, body: `You’ve logged ${n} days in a row. One entry keeps the streak alive.` };
  return { title: `🔥 Keep your ${n}-day streak`, body: 'Add today’s spending — even a chai counts.' };
}

function recurringCopy(tone, entries) {
  const amount = (e) => formatAmount(e.amount);
  const names = entries.length <= 2 ? entries.map((e) => e.name).join(' and ') : `${entries[0].name}, ${entries[1].name} and ${entries.length - 2} more`;
  const title = tone === 'brief' ? `Due today: ${names}` : `Have you paid ${names}?`;
  const list = entries.length === 1 ? `${amount(entries[0])} is due today.` : `${entries.map((e) => `${e.name} ${amount(e)}`).join(' · ')} — due today.`;
  const tail = tone === 'coach' ? ' Tap Pay once it’s done.' : tone === 'friendly' ? ' Mark it paid in one tap.' : '';
  return { title, body: list + tail };
}

function reportCopy(tone, monthName) {
  if (tone === 'brief') return { title: 'Monthly report', body: 'Your report is ready.' };
  return {
    title: `Your ${monthName} report is ready`,
    body: tone === 'coach' ? 'What went up, what went down, what you missed — two minutes to plan next month.' : 'Income, spending, savings and what changed since last month.',
  };
}

function goalCopy(tone, goal, p) {
  const where = goal.heldWith ? ` from ${goal.heldWith}` : '';
  if (p.done) return { title: `${goal.name}: goal reached`, body: `${formatAmount(p.saved)} saved — collect it${where} when you need it.` };
  const share = formatAmount(p.monthlyDue);
  const kept = goal.heldWith ? ` · kept with ${goal.heldWith}` : '';
  if (tone === 'brief') return { title: `${goal.name}: ${share} this month`, body: `${formatAmount(p.saved)} of ${formatAmount(p.target)}${kept}.` };
  return { title: `Put ${share} towards ${goal.name}`, body: `${formatAmount(p.saved)} of ${formatAmount(p.target)} so far${kept}.` + (tone === 'coach' ? ' Same day every month keeps it on track.' : '') };
}

function insuranceCopy(tone, rule, dueKey) {
  const when = new Date(`${dueKey}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  if (tone === 'brief') return { title: `${rule.name} renews ${when}`, body: `${formatAmount(rule.amount)} premium.` };
  return { title: `${rule.name} renews on ${when}`, body: `${formatAmount(rule.amount)} premium in a week — keep it ready so the cover doesn’t lapse.` };
}

function respCopy(tone, rows) {
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const first = rows[0];
  if (rows.length === 1) {
    const to = first.resp.owedTo ? ` to ${first.resp.owedTo}` : '';
    if (tone === 'brief') return { title: `${first.resp.title}: ${formatAmount(first.amount)}`, body: `${formatAmount(first.remaining)} left${to}.` };
    return { title: `${formatAmount(first.amount)} towards ${first.resp.title}`, body: `${formatAmount(first.remaining)} still to clear${to}.` + (tone === 'coach' ? ' Pay it before the month spends it.' : ' Tap to mark it paid.') };
  }
  if (tone === 'brief') return { title: `Responsibilities: ${formatAmount(total)}`, body: `${rows.length} to pay this month.` };
  return { title: `${formatAmount(total)} for your responsibilities`, body: `First up: ${first.resp.title} (${formatAmount(first.amount)}).` + (tone === 'coach' ? ' Clear them in your order.' : '') };
}

function borrowCopy(tone, b) {
  if (tone === 'brief') return { title: `${formatAmount(b.outstanding)} borrowed from ${b.name}`, body: 'Still unused? Pay some back.' };
  return {
    title: `The ${formatAmount(b.outstanding)} from ${b.name} looks unused`,
    body: tone === 'coach' ? 'Borrowed money costs trust — pay some back, or note what it’s for.' : 'Pay some back, or note what it was for.',
  };
}

function budgetCopy(tone, pct, { monthName, spent, limit, daysLeft }) {
  const left = limit - spent;
  const days = `${daysLeft} day${daysLeft === 1 ? '' : 's'}`;
  if (pct >= 100) {
    const over = spent - limit;
    if (tone === 'brief') return { title: `${monthName} budget used`, body: over > 0 ? `${formatAmount(over)} over · ${days} left.` : `${days} left.` };
    return {
      title: `${monthName}’s budget is used up`,
      body: tone === 'coach'
        ? `${formatAmount(spent)} of ${formatAmount(limit)} with ${days} to go. Plan a few light days to finish steady.`
        : `${formatAmount(spent)} of ${formatAmount(limit)} so far, ${days} to go. A few light days will even it out.`,
    };
  }
  if (tone === 'brief') return { title: `${Math.floor((spent / limit) * 100)}% of ${monthName} budget`, body: `${formatAmount(left)} left · ${days}.` };
  return {
    title: `${Math.floor((spent / limit) * 100)}% of ${monthName}’s budget used`,
    body: tone === 'coach'
      ? `${formatAmount(left)} left for ${days} — about ${formatAmount(left / Math.max(1, daysLeft))} a day.`
      : `${formatAmount(left)} left for the next ${days}. You’re still in control.`,
  };
}

function weeklyCopy(tone, { total, top, prevTotal }) {
  if (!total) return tone === 'brief'
    ? { title: 'Weekly summary', body: 'No expenses logged this week.' }
    : { title: 'Your week in money', body: 'No expenses logged this week — if that’s right, nice and quiet.' };
  const share = top ? ` · most on ${top.label} (${formatAmount(top.amount)})` : '';
  const change = prevTotal > 0 ? (total < prevTotal ? `, ${formatAmount(prevTotal - total)} less than last week` : total > prevTotal ? `, ${formatAmount(total - prevTotal)} more than last week` : '') : '';
  if (tone === 'brief') return { title: 'Weekly summary', body: `${formatAmount(total)} spent${share}.` };
  return { title: 'Your week in money', body: `${formatAmount(total)} spent this week${change}${share}.` + (tone === 'coach' ? ' Set one small goal for next week.' : '') };
}

/* ── Data helpers ─────────────────────────────────────────────── */
function weekTotals(transactions, endDate, rules) {
  const end = startOfDay(endDate.getTime());
  const start = addDays(end, -6);
  const prevStart = addDays(start, -7);
  const inRange = (t, a, b) => { const k = localDateKey(t.date); return k >= toKey(a) && k <= toKey(b); };
  const expenses = transactions.filter((t) => t.type === 'expense');
  const week = expenses.filter((t) => inRange(t, start, end));
  const prev = expenses.filter((t) => inRange(t, prevStart, addDays(start, -1)));
  const byCat = {};
  week.forEach((t) => { const c = categoryOf(t, rules) ?? 'other'; byCat[c] = (byCat[c] ?? 0) + Number(t.amount || 0); });
  const [topKey, topAmt] = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0] ?? [];
  return {
    total: week.reduce((s, t) => s + Number(t.amount || 0), 0),
    prevTotal: prev.reduce((s, t) => s + Number(t.amount || 0), 0),
    top: topKey ? { label: categoryMeta(topKey)?.label ?? topKey, amount: topAmt } : null,
  };
}

/** First day this month on which cumulative expense spending reached `pct`% of `limit`. */
function crossingDay(transactions, monthKey, limit, pct) {
  const days = {};
  transactions.filter((t) => t.type === 'expense' && localMonthKey(t.date) === monthKey)
    .forEach((t) => { const k = localDateKey(t.date); days[k] = (days[k] ?? 0) + Number(t.amount || 0); });
  let sum = 0;
  for (const k of Object.keys(days).sort()) { sum += days[k]; if (sum >= (limit * pct) / 100) return k; }
  return null;
}

/**
 * @param {number} now   epoch ms
 * @param {object} cfg   normaliseReminders(settings.reminders)
 * @param {object} data  { transactions, income, recurring, budgets, categoryRules, budgetAt, goals, report }
 *   budgetAt: { 'YYYY-MM:80': epochMs, … } — when each budget alert was planned (per device)
 * @returns {Array<{ id, type, at, title, body, route, key }>} sorted by time
 */
export function buildSchedule(now, cfg, data = {}, horizonDays = 14) {
  const c = normaliseReminders(cfg);
  const { transactions = [], income = [], recurring = [], budgets = null, categoryRules = {}, budgetAt = {}, goals = [], report = null, responsibilities = [] } = data;
  const openResp = (responsibilities ?? []).filter(isRespOpen);
  const borrows = c.borrowed.enabled ? borrowings(transactions, income).filter((b) => b.outstanding > 0 && !b.entry.borrowAck && b.checkDay) : [];
  const reportDay = Math.min(28, Math.max(1, Math.round(Number(report?.day)) || 1));
  const tone = c.tone;
  const today = startOfDay(now);
  const todayKey = toKey(today);
  const items = [];
  const push = (type, key, when, copy, route) => items.push({ id: reminderId(type, key), type, key, at: when, route, ...copy });

  const loggedToday = [...transactions, ...income].some((e) => localDateKey(e.date) === todayKey);
  // Known today: the streak still to keep tonight, or tomorrow's if today is done
  const run = logStreak(transactions, income, todayKey).current;

  for (let d = 0; d < horizonDays; d++) {
    const date = addDays(today, d);
    const key = toKey(date);
    const weekday = date.getDay();

    // Daily nudge
    if (c.daily.enabled && (c.daily.days ?? ALL_DAYS).includes(weekday)) {
      const when = at(date, c.daily.time);
      const streakNow = (d === 0 && !loggedToday) || (d === 1 && loggedToday) ? run : 0;
      const copy = streakNow >= 2 ? streakCopy(tone, streakNow) : dailyCopy(tone, daySeed(date));
      if (when > now && !(d === 0 && loggedToday)) push('daily', key, when, copy, REMINDER_ROUTE.daily);
    }

    // Bills due today: "Have you paid …?"
    if (c.recurring.enabled) {
      const when = at(date, c.recurring.time);
      if (when > now) {
        const due = recurring
          .filter((r) => r.active !== false && r.kind !== 'income' && !r.autoPost && !(r.lastHandledKey && r.lastHandledKey >= key))
          .filter((r) => occurrencesBetween(r, toKey(addDays(date, -1)), key).includes(key))
          .sort((a, b) => Number(b.amount) - Number(a.amount));
        if (due.length) push('recurring', key, when, recurringCopy(tone, due), REMINDER_ROUTE.recurring);
        // Insurance renewing in a week (yearly policies)
        const inWeek = toKey(addDays(date, 7));
        recurring.filter((r) => r.active !== false && r.category === 'insurance' && r.frequency === 'yearly')
          .filter((r) => occurrencesBetween(r, toKey(addDays(date, 6)), inWeek).includes(inWeek))
          .forEach((r) => push('recurring', `ins:${r.id}:${inWeek}`, when, insuranceCopy(tone, r, inWeek), REMINDER_ROUTE.recurring));
      }
    }

    // Responsibilities: on their reminder day, while this month still asks for money
    if (c.responsibilities.enabled && openResp.length) {
      const when = at(date, c.responsibilities.time);
      if (when > now) {
        const rows = openResp.map((r) => {
          const p = respProgress(r, transactions, key);
          const rDay = Math.min(Number(r.remindDay) || 1, 28);
          const weekBeforeDue = r.plan === 'by_date' && r.dueBy && toKey(addDays(date, 7)) === r.dueBy;
          if (p.remaining <= 0 || (date.getDate() !== rDay && !weekBeforeDue)) return null;
          const amount = weekBeforeDue ? p.remaining : p.dueThisMonth;
          // "When I can" ones: a monthly nudge with what's left
          return amount > 0 || r.plan === 'anytime' ? { resp: r, amount: amount > 0 ? amount : p.remaining, remaining: p.remaining } : null;
        }).filter(Boolean).sort((a, b) => (a.resp.priority ?? 99) - (b.resp.priority ?? 99));
        if (rows.length) push('responsibilities', key, when, respCopy(tone, rows), REMINDER_ROUTE.responsibilities);
      }
    }

    // Borrowed money still sitting there: on the check day, then once a week
    if (borrows.length) {
      const when = at(date, c.borrowed.time);
      if (when > now) {
        const b = borrows.find((x) => key >= x.checkDay && Math.round((startOfDay(date) - startOfDay(new Date(`${x.checkDay}T00:00:00`))) / DAY) % 7 === 0);
        if (b) push('borrowed', key, when, borrowCopy(tone, b), REMINDER_ROUTE.borrowed);
      }
    }

    // Monthly report day
    if (c.report.enabled && date.getDate() === Math.min(reportDay, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate())) {
      const when = at(date, c.report.time);
      if (when > now) push('report', key, when, reportCopy(tone, addDays(date, -date.getDate()).toLocaleString('en-IN', { month: 'long' })), REMINDER_ROUTE.report);
    }

    // Goals: once a month on each goal's day
    if (c.goals.enabled) {
      const when = at(date, c.goals.time);
      if (when > now) {
        goals.filter(isGoalOpen).forEach((g) => {
          const gDay = Math.min(Number(g.remindDay) || 1, 28);
          if (date.getDate() !== gDay) return;
          const p = computeGoalProgress(g, transactions, date);
          if (!p.done && !(p.monthlyDue > 0)) return;
          push('goals', `${g.id}:${key}`, when, goalCopy(tone, g, p), REMINDER_ROUTE.goals);
        });
      }
    }

    // Weekly summary
    if (c.weekly.enabled && weekday === Number(c.weekly.day ?? 0)) {
      const when = at(date, c.weekly.time);
      if (when > now) {
        const copy = d === 0
          ? weeklyCopy(tone, weekTotals(transactions, date, categoryRules))
          : (() => { const [t, b] = pick(COPY.weeklyGeneric[tone] ?? COPY.weeklyGeneric.friendly, 0); return { title: t, body: b }; })();
        push('weekly', key, when, copy, REMINDER_ROUTE.weekly);
      }
    }
  }

  // Budget alerts (current month, total budget)
  const limit = Number(budgets?.total) > 0 ? Number(budgets.total) : null;
  if (c.budget.enabled && limit) {
    const monthKey = todayKey.slice(0, 7);
    const monthName = today.toLocaleString('en-IN', { month: 'long' });
    const dim = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const spent = transactions.filter((t) => t.type === 'expense' && localMonthKey(t.date) === monthKey).reduce((s, t) => s + Number(t.amount || 0), 0);
    // The highest threshold reached wins; a lower one never fires after it
    const pct = [100, 80].find((p) => crossingDay(transactions, monthKey, limit, p));
    if (pct) {
      const bKey = `${monthKey}:${pct}`;
      const planned = budgetAt[bKey];
      const nextSlot = (() => { const t = at(today, c.budget.time); return t > now ? t : at(addDays(today, 1), c.budget.time); })();
      const when = planned ?? nextSlot;
      const stillThisMonth = toKey(new Date(when)).slice(0, 7) === monthKey;
      const alreadyFired = planned != null && planned <= now;
      if (!alreadyFired && stillThisMonth) {
        const daysLeft = dim - new Date(when).getDate() + 1;
        push('budget', bKey, when, budgetCopy(tone, pct, { monthName, spent, limit, daysLeft }), REMINDER_ROUTE.budget);
      }
    }
  }

  return items.sort((a, b) => a.at - b.at);
}

/** Preview for Settings: what the next notification of `type` would say. */
export function previewReminder(type, cfg, data, now = Date.now()) {
  const c = normaliseReminders(cfg);
  const forced = { ...c, [type]: { ...c[type], enabled: true, days: ALL_DAYS, day: new Date(now).getDay(), time: '23:59' } };
  for (const t of REMINDER_TYPES) if (t !== type) forced[t] = { ...forced[t], enabled: false };
  const d = { ...data, budgetAt: {} };
  const item = buildSchedule(now, forced, d, 8).find((i) => i.type === type);
  if (item) return item;
  // Nothing to plan from the real data (no budget / no recurring due) — show an example
  const examples = {
    daily:     dailyCopy(c.tone, 0),
    recurring: recurringCopy(c.tone, [{ name: 'Rent', amount: 13000, kind: 'expense' }]),
    report:    reportCopy(c.tone, new Date(new Date(now).getFullYear(), new Date(now).getMonth() - 1, 1).toLocaleString('en-IN', { month: 'long' })),
    goals:     goalCopy(c.tone, { name: 'Bike', heldWith: 'Pritam' }, { done: false, saved: 40000, target: 100000, monthlyDue: 20000 }),
    budget:    budgetCopy(c.tone, 80, { monthName: new Date(now).toLocaleString('en-IN', { month: 'long' }), spent: 16400, limit: 20000, daysLeft: 9 }),
    weekly:    weeklyCopy(c.tone, { total: 4320, prevTotal: 5100, top: { label: 'Food & Dining', amount: 1850 } }),
    responsibilities: respCopy(c.tone, [{ resp: { title: 'Mom’s gold loan', owedTo: 'Ramesh uncle' }, amount: 5000, remaining: 45000 }]),
    borrowed:  borrowCopy(c.tone, { outstanding: 10000, name: 'Ravi' }),
  };
  return { type, example: true, route: REMINDER_ROUTE[type], ...examples[type] };
}
