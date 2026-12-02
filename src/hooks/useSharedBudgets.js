// ─── Shared budgets: the list, and keeping my totals up to date ──
// Lives at the top of the app (not on the Budget page) so the people you
// share with see your spending move even when you never open Budget. Only
// totals leave this device — see utils/sharedBudget.js.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  subscribeToSharedBudgets, publishSpend, createSharedBudget, updateSharedBudget,
  joinSharedBudget, leaveSharedBudget, deleteSharedBudget,
} from '../services/sharedBudgets';
import { background } from '../services/sync';
import { rateBetween, useRatesVersion, ensureRates } from '../services/rates';
import { localDateKey, localMonthKey } from '../utils/dateHelpers';
import { rawOf } from '../utils/fx';
import { mySpend, sameSpend } from '../utils/sharedBudget';
import { getCurrentMonthValue } from '../utils/periodHelpers';

const PUBLISH_DELAY = 2500;
const lastKey = (id, month, uid) => `et.sb.${id}.${month}.${uid}`;
const readLast = (k) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
const writeLast = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };

const prevMonth = (mk) => { const [y, m] = mk.split('-').map(Number); const d = new Date(y, m - 2, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

/** How a person is shown on a shared budget. */
export const profileOf = (user) => ({
  name: user?.displayName || (user?.email ? user.email.split('@')[0] : 'Someone'),
  photo: user?.photoURL || null,
});

/**
 * @param uid          null in demo / signed out → nothing is read or written
 * @param loaded       the ledger has arrived (never publish totals from an empty start)
 * @param transactions views in `currency` (the display currency)
 */
export function useSharedBudgets({ uid, user, loaded, transactions, settings, currency, reportError }) {
  const [budgets, setBudgets] = useState([]);
  const [listLoaded, setListLoaded] = useState(false);

  useEffect(() => {
    if (!uid) { setBudgets([]); setListLoaded(true); return undefined; }
    setListLoaded(false);
    return subscribeToSharedBudgets(uid, (list) => { setBudgets(list); setListLoaded(true); });
  }, [uid]);

  // My totals for this month and last (a back-dated entry can still change it)
  const ratesVersion = useRatesVersion();
  const categoryRules = settings?.categoryRules;
  const wanted = useMemo(() => {
    if (!uid || !loaded) return [];
    const now = getCurrentMonthValue();
    return budgets.flatMap((b) => [now, prevMonth(now)].map((month) => ({
      id: b.id, month, currency: b.currency,
      spend: mySpend(transactions, { month, categories: b.categories ?? [], currency: b.currency, displayCurrency: currency, categoryRules, rate: rateBetween }),
    })));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ratesVersion: recount when rates land
  }, [uid, loaded, budgets, transactions, currency, categoryRules, ratesVersion]);

  // A budget in another currency than the one shown here: fetch the rates
  // for this month's and last month's days (cached on the device after)
  useEffect(() => {
    if (!uid || !loaded) return;
    const others = [...new Set(budgets.map((b) => b.currency).filter((c) => c && c !== currency))];
    if (!others.length) return;
    const now = getCurrentMonthValue(), before = prevMonth(now);
    const recent = transactions.filter((t) => { const mk = localMonthKey(t.date); return mk === now || mk === before; });
    const codes = [...new Set([currency, ...others, ...recent.map((t) => rawOf(t).currency).filter(Boolean)])];
    ensureRates([...new Set(recent.map((t) => localDateKey(t.date)).filter(Boolean))], codes);
  }, [uid, loaded, budgets, transactions, currency]);

  const reportRef = useRef(reportError);
  useEffect(() => { reportRef.current = reportError; }, [reportError]);
  useEffect(() => {
    if (!wanted.length) return undefined;
    const t = setTimeout(() => {
      for (const w of wanted) {
        const k = lastKey(w.id, w.month, uid);
        if (sameSpend(readLast(k), w.spend)) continue;
        writeLast(k, w.spend);
        background(publishSpend(w.id, uid, w.month, { ...w.spend, currency: w.currency }), (err) => {
          writeLast(k, null);   // try again next time
          if (err?.code !== 'permission-denied') reportRef.current?.('share your budget totals', err);
        });
      }
    }, PUBLISH_DELAY);
    return () => clearTimeout(t);
  }, [wanted, uid]);

  const profile = useMemo(() => profileOf(user), [user]);
  const create = useCallback((fields) => createSharedBudget(uid, profile, fields), [uid, profile]);
  const update = useCallback((id, patch) => updateSharedBudget(id, patch), []);
  const join = useCallback((id) => joinSharedBudget(id, uid, profile), [uid, profile]);
  const leave = useCallback((id) => leaveSharedBudget(id, uid), [uid]);
  const remove = useCallback((id) => deleteSharedBudget(id), []);

  return { budgets, loaded: listLoaded, available: !!uid, uid, create, update, join, leave, remove };
}
