// ─── useFirestoreData hook ───────────────────────────────────────
import { recordProblem } from "../services/activity";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { setDisplayCurrency, currencyOf, isCurrency, DEFAULT_CURRENCY } from "../utils/money";
import { viewEntries, unviewEntry, isMixed } from "../utils/fx";
import { localDateKey } from "../utils/dateHelpers";
import { rateBetween, perUsd, ensureRates, refreshLatest, useRatesVersion } from "../services/rates";
import { background, readableFirestoreError } from "../services/sync";
import {
  subscribeToUserData,
  addTransaction as fsAddTxn,
  updateTransaction as fsUpdateTxn,
  trashTransaction,
  addIncome as fsAddIncome,
  updateIncome as fsUpdateIncome,
  trashIncome,
  updateSettings as fsUpdateSettings,
  subscribeToRecentlyDeleted,
  ensureUserDoc,
  restoreFromRecentlyDeleted,
  permanentlyDeleteFromRecentlyDeleted,
  emptyRecentlyDeleted,
  refreshEntry,
} from "../services/firestore";

// Theme is a per-device setting (utils/theme.js), not part of synced settings.
const DEFAULT_SETTINGS = {};

/**
 * Real-time Firestore data for the authenticated user.
 *
 * Offline support comes from Firestore's persistent IndexedDB cache
 * (see services/firebase.js): snapshots fire from disk immediately and
 * writes queue while offline.
 *
 * Every mutation updates the UI optimistically and rolls back if the write
 * is rejected; the failure is surfaced through `writeError`.
 *
 * Currencies: state holds entries as stored; `transactions` / `income` are
 * returned as views in the display currency (settings.currency) — see
 * utils/fx.js. Updates accept views and store the right currency back.
 */
/** Keys the stored entry had that the edited one no longer has (to remove in Firestore). */
export function droppedKeys(previous, updated) {
  if (!previous || !updated) return [];
  return Object.keys(previous).filter((k) => !(k in updated) || updated[k] === undefined);
}

export function useFirestoreData(uid, email) {
  const [transactions, setTransactions] = useState([]);   // as stored
  const [income, setIncome]             = useState([]);   // as stored
  const [settings, setSettings]         = useState(DEFAULT_SETTINGS);
  const [recentlyDeleted, setRecentlyDeleted] = useState([]);
  const [writeError, setWriteError]     = useState(null);
  const [loaded, setLoaded]             = useState(false); // first ledger snapshot received
  const [settingsLoaded, setSettingsLoaded] = useState(false); // the saved settings have arrived

  // Latest values, readable from stable callbacks without re-creating them
  const uidRef      = useRef(uid);
  const txnsRef     = useRef(transactions);
  const incomeRef   = useRef(income);
  const settingsRef = useRef(settings);
  useEffect(() => { uidRef.current = uid; }, [uid]);
  useEffect(() => { txnsRef.current = transactions; }, [transactions]);
  useEffect(() => { incomeRef.current = income; }, [income]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  // Settings are one map, written whole (updateDoc replaces it). A write made
  // before the saved settings have arrived would replace them with almost
  // nothing — so until they arrive, changes are kept here and applied on top
  // of them when they do.
  const settingsReady = useRef(false);
  const pendingSettings = useRef([]);   // [(settings) => patch]

  // Repair accounts that never got a user doc
  useEffect(() => {
    if (!uid) return;
    ensureUserDoc(uid, email)
      .catch((err) => console.warn('[ensureUserDoc] failed:', err?.message));
  }, [uid, email]);

  useEffect(() => {
    if (!uid) return;

    let gotTxns = false, gotIncome = false;
    settingsReady.current = false;
    pendingSettings.current = [];
    const unsubUser = subscribeToUserData(uid, ({ transactions: t, income: i, settings: s, source }) => {
      setTransactions(t);
      setIncome(i);
      if (source === 'transactions') gotTxns = true;
      if (source === 'income') gotIncome = true;
      if (gotTxns && gotIncome) setLoaded(true);
      if (source !== 'settings') return;
      if (!settingsReady.current) {
        // The saved settings, with anything changed while they were on their way
        settingsReady.current = true;
        setSettingsLoaded(true);
        const queued = pendingSettings.current;
        pendingSettings.current = [];
        const next = queued.reduce((acc, fn) => ({ ...acc, ...fn(acc) }), s ?? {});
        settingsRef.current = next;
        setSettings(next);
        if (queued.length) {
          background(fsUpdateSettings(uid, next), (err) => reportErrorRef.current?.('save settings', err));
        }
        return;
      }
      // Later snapshots replace settings: something removed on another device
      // (a budget, a goal) must disappear here too, not be written back
      settingsRef.current = s ?? {};
      setSettings(s ?? {});
    });

    const unsubRecently = subscribeToRecentlyDeleted(uid, setRecentlyDeleted);

    return () => {
      unsubUser();
      unsubRecently();
      setLoaded(false);
      setSettingsLoaded(false);
    };
  }, [uid]);

  // Deleted on another device while this one only listens for changes: the
  // entry sits in Recently Deleted but still here — ask the server about it
  // once (one read), which takes it off this device too
  const askedGone = useRef(new Set());
  useEffect(() => {
    if (!uid || !loaded) return;
    for (const id of staleTrashIds(recentlyDeleted, transactions, income)) {
      const key = `${id.kind}:${id.id}`;
      if (askedGone.current.has(key)) continue;
      askedGone.current.add(key);
      refreshEntry(uid, id.kind, id.id).catch(() => askedGone.current.delete(key));
    }
  }, [uid, loaded, recentlyDeleted, transactions, income]);

  const reportError = useCallback((action, err) => {
    console.error(`[${action}] Firestore write failed:`, err?.code, err?.message, err);
    recordProblem('save', `${action} · ${err?.code ?? 'error'}`).catch(() => {});
    setWriteError(`${readableFirestoreError(err, action)} Your change was undone.`);
  }, []);
  const clearWriteError = useCallback(() => setWriteError(null), []);
  const reportErrorRef = useRef(reportError);
  useEffect(() => { reportErrorRef.current = reportError; }, [reportError]);

  /* ── Currency views ── */
  const display = isCurrency(settings?.currency) ? settings.currency : DEFAULT_CURRENCY;
  setDisplayCurrency(display);          // formatAmount() everywhere follows it
  const displayRef = useRef(display);
  useEffect(() => { displayRef.current = display; }, [display]);
  const ratesVersion = useRatesVersion();
  const txnView = useMemo(() => viewEntries(transactions, display, rateBetween),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ratesVersion: re-convert when rates land
    [transactions, display, ratesVersion]);
  const incomeView = useMemo(() => viewEntries(income, display, rateBetween),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [income, display, ratesVersion]);

  // Fetch the rates for the days that need converting (cached forever after)
  useEffect(() => {
    if (!loaded || !isMixed([transactions, income], display)) return undefined;
    const t = setTimeout(() => {
      const foreign = [...transactions, ...income].filter((e) => currencyOf(e) !== display && !(e.fx?.[currencyOf(e)] && e.fx?.[display]));
      const codes = [...new Set([display, ...foreign.map(currencyOf)])];
      refreshLatest().finally(() => ensureRates(foreign.map((e) => localDateKey(e.date)).filter(Boolean), codes));
    }, 300);
    return () => clearTimeout(t);
  }, [loaded, transactions, income, display]);

  /* ── Transactions ── */

  const addTransaction = useCallback(async (entry) => {
    if (!uidRef.current) return false;
    // createdAt: when it was logged — an account counts it even if back-dated (utils/accounts)
    const txn = { createdAt: Date.now(), ...stamp(entry, displayRef.current) };
    setTransactions(prev => [...prev, txn]);
    background(fsAddTxn(uidRef.current, txn), (err) => {
      reportError('add the transaction', err);
      setTransactions(prev => prev.filter(t => t.id !== txn.id));
    });
    return true;
  }, [reportError]);

  const updateTransaction = useCallback(async (edited) => {
    if (!uidRef.current) return false;
    const updated = unviewEntry(edited, displayRef.current);
    const previous = txnsRef.current.find(t => t.id === updated.id);
    setTransactions(prev => prev.map(t => t.id === updated.id ? updated : t));
    background(fsUpdateTxn(uidRef.current, updated, droppedKeys(previous, updated)), (err) => {
      reportError('update the transaction', err);
      if (previous) setTransactions(prev => prev.map(t => t.id === updated.id ? previous : t));
    });
    return true;
  }, [reportError]);

  const deleteTransaction = useCallback(async (id) => {
    if (!uidRef.current) return false;
    const found = txnsRef.current.find(t => t.id === id);
    if (!found) return false;
    setTransactions(prev => prev.filter(t => t.id !== id));
    // Atomic: copy to Recently Deleted + delete original in one batch
    background(trashTransaction(uidRef.current, found), (err) => {
      reportError('delete the transaction', err);
      setTransactions(prev => prev.some(t => t.id === id) ? prev : [...prev, found]);
    });
    return true;
  }, [reportError]);

  /* ── Income ── */

  const addIncome = useCallback(async (given) => {
    if (!uidRef.current) return false;
    const entry = { createdAt: Date.now(), ...stamp(given, displayRef.current) };
    setIncome(prev => [...prev, entry]);
    background(fsAddIncome(uidRef.current, entry), (err) => {
      reportError('add the income entry', err);
      setIncome(prev => prev.filter(i => i.id !== entry.id));
    });
    return true;
  }, [reportError]);

  const updateIncome = useCallback(async (edited) => {
    if (!uidRef.current) return false;
    const updated = unviewEntry(edited, displayRef.current);
    const previous = incomeRef.current.find(i => i.id === updated.id);
    setIncome(prev => prev.map(i => i.id === updated.id ? updated : i));
    background(fsUpdateIncome(uidRef.current, updated, droppedKeys(previous, updated)), (err) => {
      reportError('update the income entry', err);
      if (previous) setIncome(prev => prev.map(i => i.id === updated.id ? previous : i));
    });
    return true;
  }, [reportError]);

  const deleteIncome = useCallback(async (id) => {
    if (!uidRef.current) return false;
    const found = incomeRef.current.find(i => i.id === id);
    if (!found) return false;
    setIncome(prev => prev.filter(i => i.id !== id));
    // Atomic: copy to Recently Deleted + delete original in one batch
    background(trashIncome(uidRef.current, found), (err) => {
      reportError('delete the income entry', err);
      setIncome(prev => prev.some(i => i.id === id) ? prev : [...prev, found]);
    });
    return true;
  }, [reportError]);

  /* ── Settings ── */

  /** Apply `fn(settings) → patch` now (and write the whole map), or — before
      the saved settings have arrived — show it and keep it for when they do. */
  const writeSettings = useCallback((fn) => {
    const previous = settingsRef.current ?? {};
    const next = { ...previous, ...fn(previous) };
    settingsRef.current = next;          // a second change right after sees this one
    setSettings(next);
    if (!uidRef.current) return true;
    if (!settingsReady.current) { pendingSettings.current.push(fn); return true; }
    background(fsUpdateSettings(uidRef.current, next), (err) => {
      reportError('save settings', err);
      settingsRef.current = previous;
      setSettings(previous);
    });
    return true;
  }, [reportError]);

  const saveSettings = useCallback(async (newSettings) => {
    if (!uidRef.current) return false;
    return writeSettings(() => newSettings);
  }, [writeSettings]);

  /** Merge a partial update into settings (budgets, categoryRules, goals …). */
  const patchSettings = useCallback(async (patch) => {
    // A function patch reads the latest settings (for merging into a map)
    return writeSettings(typeof patch === 'function' ? patch : () => patch);
  }, [writeSettings]);

  /* ── Recently Deleted ── */

  const restoreDeletedItem = useCallback(async (item) => {
    if (!uidRef.current || !item) return false;
    // Atomic: re-create original + remove trash entry in one batch
    background(restoreFromRecentlyDeleted(uidRef.current, item), (err) => {
      reportError('restore the item', err);
    });
    return true;
  }, [reportError]);

  const permanentlyDeleteRecentlyDeletedItem = useCallback(async (id) => {
    if (!uidRef.current || !id) return false;
    background(permanentlyDeleteFromRecentlyDeleted(uidRef.current, id), (err) => {
      reportError('permanently delete the item', err);
    });
    return true;
  }, [reportError]);

  const emptyTrash = useCallback(async () => {
    if (!uidRef.current) return false;
    background(emptyRecentlyDeleted(uidRef.current), (err) => {
      reportError('empty Recently Deleted', err);
    });
    return true;
  }, [reportError]);

  return {
    transactions: txnView, income: incomeView, settings, recentlyDeleted, loaded, settingsLoaded, currency: display,
    writeError, clearWriteError, reportError,
    addTransaction, updateTransaction, deleteTransaction,
    addIncome, updateIncome, deleteIncome,
    saveSettings, patchSettings,
    restoreDeletedItem, permanentlyDeleteRecentlyDeletedItem, emptyTrash,
  };
}

/**
 * A new entry, ready to store: it always records its currency (the display
 * currency unless the form chose another) and, when that differs from the
 * display currency, the rates in use right now — so it always converts the way
 * it looked when it was entered.
 */
export function stamp(entry, display) {
  const currency = isCurrency(entry?.currency) ? entry.currency : display;
  const { orig: _o, fxRate: _r, ...rest } = entry;
  if (currency === display) return { ...rest, currency };
  const day = localDateKey(rest.date) ?? undefined;
  const a = perUsd(currency, day), b = perUsd(display, day);
  return { ...rest, currency, ...(a?.exact && b?.exact ? { fx: { [currency]: a.rate, [display]: b.rate } } : {}) };
}

/** Entries in Recently Deleted that are still in the ledger here:
    [{ kind: 'transaction' | 'income', id }]. Billings live elsewhere. */
export function staleTrashIds(trash, transactions, income) {
  const txnIds = new Set((transactions ?? []).map((t) => t.id));
  const incIds = new Set((income ?? []).map((i) => i.id));
  const out = [];
  for (const item of trash ?? []) {
    const id = item?.originalData?.id ?? item?.id;
    if (!id) continue;
    if (item.itemType === 'income' ? incIds.has(id) : item.itemType === 'expense' && txnIds.has(id)) {
      out.push({ kind: item.itemType === 'income' ? 'income' : 'transaction', id });
    }
  }
  return out;
}
