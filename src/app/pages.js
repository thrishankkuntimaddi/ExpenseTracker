// ─── Phone pages ─────────────────────────────────────────────────
// Names, icons and colours of the pages the bottom bar and Home tiles open.
import {
  Home, List, Wallet, BarChart2, ShoppingCart, PiggyBank, CalendarClock, Target, Plane, HandCoins, ArrowLeftRight, HeartHandshake, Calculator, Landmark, Flag, Vault,
} from 'lucide-react';
import { translatable } from '../i18n';

/* `tone` is a colour family from the theme (var(--<tone>), var(--<tone>-bg)) */
export const PAGE_META = {
  today:    { label: 'Home',     title: 'Home',             Icon: Home,          tone: 'accent',        description: 'This month at a glance' },
  history:  { label: 'History',  title: 'History',          Icon: List,          tone: 'lent',          description: 'Every transaction · search & filters' },
  bills:    { label: 'Bills',    title: 'Bills & payments', Icon: CalendarClock, tone: 'expense',       description: 'Rent, EMIs, SIPs, utilities' },
  stats:    { label: 'Stats',    title: 'Stats',            Icon: BarChart2,     tone: 'savings',       description: 'Calendar, categories, monthly report' },
  budget:   { label: 'Budget',   title: 'Budget',           Icon: Target,        tone: 'accent',        description: 'Limits and what’s safe to spend' },
  savings:  { label: 'Savings',  title: 'Savings',          Icon: PiggyBank,     tone: 'savings',       description: 'SIPs, funds, deposits, cash put away' },
  goals:    { label: 'Goals',    title: 'Goals',            Icon: Flag,          tone: 'income',        description: 'Things to buy — estimate vs actual' },
  income:   { label: 'Money in', title: 'Money in',         Icon: Wallet,        tone: 'income',        description: 'Salary, borrowed, paid back — all that came in' },
  accounts: { label: 'Accounts', title: 'Accounts',        Icon: Landmark,      tone: 'savings',       description: 'Banks, cash, cards — balance in each' },
  held:     { label: 'Kept with me', title: 'Kept with me', Icon: Vault,       tone: 'borrowed',      description: 'Friends’ money you hold — not yours to spend' },
  people:   { label: 'Debts',    title: 'Debts',            Icon: ArrowLeftRight, tone: 'lent',         description: 'Lent, borrowed, paid back' },
  trips:    { label: 'Trips',    title: 'Trips & splits',   Icon: Plane,         tone: 'repayment-rec', description: 'Shared spending, settled fairly' },
  external: { label: 'Billings', title: 'Billings',         Icon: HandCoins,     tone: 'external',      description: 'Money spent for others' },
  responsibilities: { label: 'Responsibilities', title: 'Responsibilities', Icon: HeartHandshake, tone: 'given', description: 'Family loans and promises you’re clearing' },
  planner:  { label: 'Planner',  title: 'Planner',          Icon: Calculator,    tone: 'savings',       description: 'Retirement, FIRE, education, SIP, loans, tax' },
};

Object.values(PAGE_META).forEach((m) => translatable(m, ['label', 'title', 'description']));

/* Accent per page (bar highlight) */
export const PAGE_COLOR = {
  light: { today: '#4F46E5', history: '#D97706', bills: '#E11D48', stats: '#2563EB', budget: '#4F46E5', savings: '#2563EB', goals: '#059669', accounts: '#2563EB', income: '#059669', people: '#C2410C', held: '#9333EA', trips: '#0891B2', external: '#7C3AED', responsibilities: '#7C3AED', planner: '#2563EB', profile: '#6366F1' },
  dark:  { today: '#A5B4FC', history: '#FBBF24', bills: '#FB7185', stats: '#60A5FA', budget: '#A5B4FC', savings: '#60A5FA', goals: '#34D399', accounts: '#60A5FA', income: '#34D399', people: '#FDBA74', held: '#C084FC', trips: '#22D3EE', external: '#A78BFA', responsibilities: '#C4B5FD', planner: '#60A5FA', profile: '#A5B4FC' },
};

/* What the "+" sheet can add */
export const ADD_KINDS = [
  { key: 'expense', label: 'Expense', Icon: ShoppingCart, color: 'var(--expense)', bg: 'var(--expense-bg)' },
  { key: 'income',  label: 'Income',  Icon: Wallet,       color: 'var(--income)',  bg: 'var(--income-bg)' },
  { key: 'debt',    label: 'Debt',    Icon: ArrowLeftRight, color: 'var(--lent)',  bg: 'var(--lent-bg)' },
  { key: 'savings', label: 'Savings', Icon: PiggyBank,    color: 'var(--savings)', bg: 'var(--savings-bg)' },
];

ADD_KINDS.forEach((k) => translatable(k, ['label']));

/* Home → Explore: most-used first (pages already in the bar are left out) */
export const EXPLORE_ORDER = ['accounts', 'income', 'trips', 'external', 'bills', 'responsibilities', 'budget', 'planner', 'people', 'held', 'savings', 'goals', 'history', 'stats'];

/* Desktop / web sidebar */
export const DESKTOP_NAV = [
  { title: 'Overview', keys: ['today', 'stats'] },
  { title: 'Money',    keys: ['accounts', 'income', 'bills', 'budget', 'savings', 'goals', 'planner', 'responsibilities'] },
  { title: 'With others', keys: ['trips', 'external', 'people', 'held'] },
  { title: 'Records',  keys: ['history'] },
];

DESKTOP_NAV.forEach((g) => translatable(g, ['title']));
