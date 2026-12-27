// ─── useExternalTransactions hook ────────────────────────────────
import { useState, useEffect, useCallback, useRef } from "react";
import {
  subscribeToExternalTransactions,
  upsertExternalTransaction,
  closeExternalTransaction,
  deleteExternalTransaction,
  moveToRecentlyDeleted,
} from "../services/firestore";
import { generateId } from "../utils/storage";
import { background } from "../services/sync";
import { findSettlementMatches } from "../utils/finance";
import { dateInputToISO, isoToMonth } from "../utils/dateHelpers";
import { accountFields } from "../utils/accounts";

const DEBOUNCE_MS = 600;

/**
 * Real-time hook for the External / Proxy Spending ledger.
 * Supports multiple independent billing sessions.
 *
 * Exposes:
 *   sessions          — all external_transaction docs (latest first)
 *   saving            — true while a debounced write is in-flight
 *   createSession(name, dateStr)   — creates a new 'open' session
 *   updateSession(patch)           — debounced merge into any session by id
 *   saveDraftSession(id)           — sets status to 'draft'
 *   closeSession(id, finalData, onAddIncome, onAddTransaction) — closes session
 *   discardSession(id)             — sets status to 'discarded'
 *   deleteSession(id)              — moves to Recently Deleted
 */
export function useExternalTransactions(uid, reportError) {
  // Failures go to the app's error banner (they used to reach only the console)
  const reportRef = useRef(reportError);
  useEffect(() => { reportRef.current = reportError; }, [reportError]);
  const [sessions, setSessions] = useState([]);
  const [saving, setSaving]     = useState(false);

  const uidRef        = useRef(uid);
  useEffect(() => { uidRef.current = uid; }, [uid]);
  const debounceTimer = useRef(null);
  const pendingPatches = useRef({});   // { [sessionId]: merged patch }

  /* ── Subscribe to Firestore ── */
  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeToExternalTransactions(uid, (docs) => {
      setSessions(docs);
    });
    return unsub;
  }, [uid]);

  /* ── Create a fresh open session ── */
  const createSession = useCallback(async (name = 'New Billing', dateStr = null) => {
    if (!uidRef.current) return null;
    const isoDate = dateStr ? dateInputToISO(dateStr) : new Date().toISOString();
    const session = {
      id:             generateId(),
      name:           name.trim() || 'Unnamed Billing',
      date:           isoDate,
      month:          isoToMonth(isoDate),
      items:          [{ id: generateId(), name: '', amount: null }],
      received:       [{ id: generateId(), person: '', amount: null }],
      total_received: 0,
      total_spent:    0,
      net_balance:    0,
      status:         'open',
      createdAt:      new Date().toISOString(),
    };
    // Optimistic local update
    setSessions((prev) => [session, ...prev]);
    background(upsertExternalTransaction(uidRef.current, session), (err) => {
      reportRef.current?.('create the billing session', err);
      setSessions((prev) => prev.filter((s) => s.id !== session.id));
    });
    return session.id;
  }, []);

  /* ── Write every pending patch (one merged patch per session) ── */
  const flushPending = useCallback(async () => {
    clearTimeout(debounceTimer.current);
    const uid     = uidRef.current;
    const patches = Object.values(pendingPatches.current);
    pendingPatches.current = {};
    if (!uid || patches.length === 0) return;
    // Queued locally at once (offline too); `saving` only covers the debounce.
    background(Promise.all(patches.map((p) => upsertExternalTransaction(uid, p))), (err) => reportRef.current?.('save the billing session', err));
    setSaving(false);
  }, []);

  // Flush unsaved edits when the hook unmounts (e.g. switching tabs)
  useEffect(() => () => { flushPending(); }, [flushPending]);

  /* ── Debounced update — merges patch into any session by id ── */
  const updateSession = useCallback((patch) => {
    if (!uidRef.current || !patch.id) return;

    // Optimistic local update immediately
    setSessions((prev) =>
      prev.map((s) => (s.id === patch.id ? { ...s, ...patch } : s))
    );

    // Accumulate patches per session so earlier edits within the debounce
    // window (or edits to other sessions) are not dropped.
    pendingPatches.current[patch.id] = { ...pendingPatches.current[patch.id], ...patch };

    // Debounce the Firestore write
    clearTimeout(debounceTimer.current);
    setSaving(true);
    debounceTimer.current = setTimeout(flushPending, DEBOUNCE_MS);
  }, [flushPending]);

  /* ── Save as draft ── */
  const saveDraftSession = useCallback(async (id) => {
    if (!uidRef.current) return;
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: 'draft' } : s));
    background(upsertExternalTransaction(uidRef.current, { id, status: 'draft' }), (err) => reportRef.current?.('save the billing draft', err));
  }, []);

  /* ── Discard session ── */
  const discardSession = useCallback(
    async (id, { onDeleteIncome, onDeleteTransaction, transactions = [], income = [] } = {}) => {
      if (!uidRef.current) return;
      const session = sessions.find((s) => s.id === id);
      const matchingIncomes = income.filter(
        (i) => i.externalSessionId === id || i.id === session?.settlementId
      );
      const matchingTxns = transactions.filter(
        (t) => t.externalSessionId === id || t.id === session?.settlementId
      );
      matchingIncomes.forEach((i) => onDeleteIncome && onDeleteIncome(i.id));
      matchingTxns.forEach((t) => onDeleteTransaction && onDeleteTransaction(t.id));

      setSessions((prev) => prev.filter((s) => s.id !== id));
      // Both writes are queued immediately (in order), so an offline delete
      // can't leave the session half-moved if the app closes before syncing.
      background(Promise.all([
        session ? moveToRecentlyDeleted(uidRef.current, 'billing', session) : null,
        deleteExternalTransaction(uidRef.current, id),
      ]), (err) => reportRef.current?.('discard the billing session', err));
    },
    [sessions]
  );

  /* ── Close session + settle into income/expense idempotently ── */
  const closeSession = useCallback(
    async (
      sessionId,
      { netBalance, items, received, total_received, total_spent, sessionDate, sessionName, accountId = null, settings = null },
      { onAddIncome, onUpdateIncome, onDeleteIncome, onAddTransaction, onUpdateTransaction, onDeleteTransaction, transactions = [], income = [] }
    ) => {
      if (!uidRef.current) return;

      // Make sure no debounced edit lands after (and overwrites) the close
      await flushPending();

      const session = sessions.find((s) => s.id === sessionId);

      // Build person label (comma-separated if multiple)
      const payers = received
        .filter((r) => r.person?.trim() && r.amount > 0)
        .map((r) => r.person.trim());
      const persons = payers.join(', ') || sessionName || 'External';
      // Nobody gave money: it's simply your own spending, named after the billing
      const paidByMe = payers.length === 0;

      const dateForEntry = sessionDate || new Date().toISOString();
      const month = isoToMonth(dateForEntry);

      // Entries belonging to this session's settlement (see finance.js)
      const { matchingIncomes, matchingTxns } = findSettlementMatches(
        { sessionId, settlementId: session?.settlementId, persons, sessionName },
        transactions, income
      );

      const primaryIncome = matchingIncomes.find((i) => i.id === session?.settlementId) || matchingIncomes[0];
      const primaryTxn    = matchingTxns.find((t) => t.id === session?.settlementId) || matchingTxns[0];

      let settlementId = session?.settlementId || primaryIncome?.id || primaryTxn?.id || generateId();
      let settlementType = null;
      // Which account the money lands on / leaves (bank, cash …) — utils/accounts
      const acct = accountId ? accountFields(accountId, settings) : {};

      if (netBalance > 0) {
        // PROFIT → Income tab
        settlementType = 'income';
        settlementId = primaryIncome?.id ?? settlementId;   // the entry that exists, if the linked one is gone
        const incomeData = {
          id: settlementId,
          name: persons,
          amount: netBalance,
          type: 'income',
          tag: 'External Settlement',
          date: dateForEntry,
          month,
          externalSessionId: sessionId,
          ...acct,
          // An update replaces the entry: keep when it was first logged (accounts count by it)
          ...(primaryIncome?.createdAt ? { createdAt: primaryIncome.createdAt } : {}),
        };

        if (primaryIncome) {
          if (onUpdateIncome) await onUpdateIncome(incomeData);
        } else {
          if (onAddIncome) await onAddIncome(incomeData);
        }

        // Clean up any extra duplicate incomes for this session
        matchingIncomes.filter((i) => i.id !== settlementId).forEach((dup) => {
          if (onDeleteIncome) onDeleteIncome(dup.id);
        });
        // Clean up any opposite expense txns for this session
        matchingTxns.forEach((oldTxn) => {
          if (onDeleteTransaction) onDeleteTransaction(oldTxn.id);
        });

      } else if (netBalance < 0) {
        // LOSS → Expense tab
        settlementType = 'expense';
        settlementId = primaryTxn?.id ?? settlementId;
        const expenseData = {
          id: settlementId,
          name: paidByMe ? (sessionName?.trim() || 'Billing') : `External – ${persons}`,
          amount: Math.abs(netBalance),
          type: 'expense',
          // paid by me: the category comes from the name ("Briyani" → Food)
          category: paidByMe ? null : 'External',
          paidByMe,
          date: dateForEntry,
          month,
          externalSessionId: sessionId,
          ...acct,
          ...(primaryTxn?.createdAt ? { createdAt: primaryTxn.createdAt } : {}),
        };

        if (primaryTxn) {
          if (onUpdateTransaction) await onUpdateTransaction(expenseData);
        } else {
          if (onAddTransaction) await onAddTransaction(expenseData);
        }

        // Clean up any extra duplicate expense txns for this session
        matchingTxns.filter((t) => t.id !== settlementId).forEach((dup) => {
          if (onDeleteTransaction) onDeleteTransaction(dup.id);
        });
        // Clean up any opposite income entries for this session
        matchingIncomes.forEach((oldInc) => {
          if (onDeleteIncome) onDeleteIncome(oldInc.id);
        });

      } else {
        // netBalance === 0 → Perfectly settled; remove all settlement entries
        settlementId = null;
        settlementType = null;
        matchingIncomes.forEach((oldInc) => {
          if (onDeleteIncome) onDeleteIncome(oldInc.id);
        });
        matchingTxns.forEach((oldTxn) => {
          if (onDeleteTransaction) onDeleteTransaction(oldTxn.id);
        });
      }

      const finalPatch = {
        items,
        received,
        total_received,
        total_spent,
        net_balance: netBalance,
        settlementId,
        settlementType,
        ...(accountId ? { accountId } : {}),
        closedAt: new Date().toISOString(),
      };

      background(closeExternalTransaction(uidRef.current, sessionId, finalPatch), (err) => reportRef.current?.('close the billing session', err));
    },
    [sessions, flushPending]
  );

  /* ── Delete session ── */
  const deleteSession = useCallback(
    async (id, { onDeleteIncome, onDeleteTransaction, transactions = [], income = [] } = {}) => {
      if (!uidRef.current) return;
      const session = sessions.find((s) => s.id === id);
      const matchingIncomes = income.filter(
        (i) => i.externalSessionId === id || i.id === session?.settlementId
      );
      const matchingTxns = transactions.filter(
        (t) => t.externalSessionId === id || t.id === session?.settlementId
      );
      matchingIncomes.forEach((i) => onDeleteIncome && onDeleteIncome(i.id));
      matchingTxns.forEach((t) => onDeleteTransaction && onDeleteTransaction(t.id));

      setSessions((prev) => prev.filter((s) => s.id !== id));
      // Both writes are queued immediately (in order), so an offline delete
      // can't leave the session half-moved if the app closes before syncing.
      background(Promise.all([
        session ? moveToRecentlyDeleted(uidRef.current, 'billing', session) : null,
        deleteExternalTransaction(uidRef.current, id),
      ]), (err) => reportRef.current?.('delete the billing session', err));
    },
    [sessions]
  );

  /* ── Reopen a closed/draft session for editing (set back to open) ── */
  const reopenSession = useCallback(async (id) => {
    if (!uidRef.current) return;
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'open' } : s)));
    background(upsertExternalTransaction(uidRef.current, { id, status: 'open' }), (err) => reportRef.current?.('reopen the billing session', err));
  }, []);

  /* ── Archive session — hide but keep data intact ── */
  const archiveSession = useCallback(async (id) => {
    if (!uidRef.current) return;
    // Store the previous status so we can restore it on unarchive
    const prev_status = sessions.find((s) => s.id === id)?.status ?? 'closed';
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: 'archived', _prevStatus: prev_status } : s));
    background(upsertExternalTransaction(uidRef.current, { id, status: 'archived', _prevStatus: prev_status }), (err) => reportRef.current?.('archive the billing session', err));
  }, [sessions]);

  /* ── Unarchive session — restore to previous status ── */
  const unarchiveSession = useCallback(async (id) => {
    if (!uidRef.current) return;
    const session = sessions.find((s) => s.id === id);
    const restoreStatus = session?._prevStatus ?? 'closed';
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: restoreStatus, _prevStatus: undefined } : s));
    background(upsertExternalTransaction(uidRef.current, { id, status: restoreStatus, _prevStatus: null }), (err) => reportRef.current?.('unarchive the billing session', err));
  }, [sessions]);

  return {
    sessions,
    saving,
    createSession,
    updateSession,
    saveDraftSession,
    discardSession,
    closeSession,
    deleteSession,
    reopenSession,
    archiveSession,
    unarchiveSession,
  };
}
