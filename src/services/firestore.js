// ─── Firestore CRUD Layer ────────────────────────────────────────
import {
  doc, collection, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp, setDoc, getDoc,
  deleteField, getDocs, writeBatch, getDocsFromServer, getDocFromServer,
  increment, limit, addDoc, where, getDocsFromCache, getCountFromServer, Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { syncCollection } from "./deltaSync";
import { BACKUP_COLLECTIONS, buildBackup } from "../utils/backup";
import { noteSnapshot, reportListenError } from "./sync";
import { currencyOf, roundMoney } from "../utils/money";

/* ── Document refs ── */
const userRef      = (uid)          => doc(db, "users", uid);
const txnsRef      = (uid)          => collection(db, "users", uid, "transactions");
const txnRef       = (uid, id)      => doc(db, "users", uid, "transactions", id);
const incRef       = (uid)          => collection(db, "users", uid, "income");
const incDocRef    = (uid, id)      => doc(db, "users", uid, "income", id);

/* ── Strip undefined values (Firestore rejects them) and normalise money ── */
const MONEY_FIELDS = ["amount", "wasteAmount", "settlement"];

// Rounded to what the entry's own currency holds (3 decimals for dinars)
function clean(obj, currency = currencyOf(obj)) {
  return Object.fromEntries(
    Object.entries(obj)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, MONEY_FIELDS.includes(k) && typeof v === "number" ? roundMoney(v, currency) : v])
  );
}

/* Firestore batches are capped at 500 writes — commit in chunks. */
const BATCH_LIMIT = 450;
async function commitInChunks(ops) {
  for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    ops.slice(i, i + BATCH_LIMIT).forEach((op) => op(batch));
    await batch.commit();
  }
}

/* Every live listener goes through here: snapshot metadata feeds the sync
   status, and errors (e.g. permission-denied) are reported instead of
   only reaching the console. */
function listen(target, what, onSnap, options = { includeMetadataChanges: false }) {
  try {
    return onSnapshot(target, options,
      (snap) => { noteSnapshot(snap.metadata); onSnap(snap); },
      (err) => reportListenError(err, what));
  } catch (err) {
    // A Firestore client that has failed internally throws synchronously
    // here; inside a React effect that would unmount the whole app.
    reportListenError(err, what);
    return () => {};
  }
}

/* The Firestore calls delta sync makes (injected so tests can stand in) */
const SYNC_FS = {
  query, where, onSnapshot, listen, getDocsFromCache, getDocsFromServer, getCountFromServer,
  fromMillis: (ms) => Timestamp.fromMillis(ms),
  report: reportListenError,
};

/** Ask the server for one entry: if it was deleted on another device, it
    leaves this device's copy too (the change-only listener can't see that). */
export async function refreshEntry(uid, kind, id) {
  const ref = kind === "income" ? incDocRef(uid, id) : txnRef(uid, id);
  await getDocFromServer(ref);
}

/* ── Real-time listener ───────────────────────────────────────────
   Fires onData({ transactions[], income[], settings{} }) on change.
   Returns unsubscribe fn.
─────────────────────────────────────────────────────────────────── */
export function subscribeToUserData(uid, onData) {
  let txns     = [];
  let incomes  = [];
  let settings = {};
  let gotSettings = false;   // the first user-doc snapshot always goes out, even with no settings yet

  function emit(source) {
    onData({ transactions: txns, income: incomes, settings, source });
  }

  // Transactions and income: only what changed since this device last saw
  // them is read from the server (services/deltaSync.js)
  const unsubTxns = syncCollection({
    uid, name: "transactions", ref: txnsRef(uid), fs: SYNC_FS,
    onDocs: (docs) => { txns = docs.map((d) => ({ id: d.id, ...d.data() })); emit('transactions'); },
  });
  const unsubInc = syncCollection({
    uid, name: "income", ref: incRef(uid), fs: SYNC_FS,
    onDocs: (docs) => { incomes = docs.map((d) => ({ id: d.id, ...d.data() })); emit('income'); },
  });

  // User document (settings)
  const unsubUser = listen(
    userRef(uid),
    "settings",
    (snap) => {
      if (!snap.exists()) return;
      const next = snap.data()?.settings || {};
      if (gotSettings && JSON.stringify(next) === JSON.stringify(settings)) return; // metadata-only change
      gotSettings = true;
      settings = next;
      emit('settings');
    },
    { includeMetadataChanges: true }, // tiny doc: lets the sync status see the server confirm
  );

  return () => { unsubTxns(); unsubInc(); unsubUser(); };
}

/* ── Ensure user doc exists ──
   Called at sign-up and on every sign-in: older accounts were created
   without a user doc, which left their settings unsaveable. */
export async function ensureUserDoc(uid, email, defaultSettings = {}) {
  const ref = userRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      email: email ?? null,
      createdAt: serverTimestamp(),
      settings: { ...defaultSettings },
    }, { merge: true });
  }
}

/* ── Transactions ──
   Client ID is used as the Firestore document ID so that
   snapshot d.id === txn.id — no _clientId lookup needed.
─────────────────────────────────────────────────────────────────── */
export async function addTransaction(uid, txn) {
  const { id, ...data } = txn;
  await setDoc(txnRef(uid, id), { ...clean(data), updatedAt: serverTimestamp() });
}

/* Fields the edit took away (paidWith after leaving Cash, category after an
   expense became savings …): updateDoc only sets what it's given, so they
   are removed explicitly — otherwise the old value stays in the database. */
const KEEP = new Set(['id', 'updatedAt', 'wasteAmount']);   // wasteAmount is handled on its own
const removals = (data, removed = []) => Object.fromEntries(
  removed.filter((k) => !KEEP.has(k) && data[k] === undefined).map((k) => [k, deleteField()]));

export async function updateTransaction(uid, txn, removed = []) {
  const { id, wasteAmount, ...data } = txn;
  // Use deleteField() when wasteAmount is undefined so Firestore removes the field (not just skips it)
  await updateDoc(txnRef(uid, id), {
    ...removals(data, removed),
    ...clean(data),
    wasteAmount: wasteAmount === undefined ? deleteField() : roundMoney(wasteAmount, currencyOf(txn)),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTransaction(uid, txnId) {
  await deleteDoc(txnRef(uid, txnId));
}

/* ── Income ── */
export async function addIncome(uid, entry) {
  const { id, ...data } = entry;
  await setDoc(incDocRef(uid, id), { ...clean(data), updatedAt: serverTimestamp() });
}

export async function updateIncome(uid, entry, removed = []) {
  const { id, ...data } = entry;
  await updateDoc(incDocRef(uid, id), { ...removals(data, removed), ...clean(data), updatedAt: serverTimestamp() });
}

export async function deleteIncome(uid, entryId) {
  await deleteDoc(incDocRef(uid, entryId));
}

/* ── Settings ── */
export async function updateSettings(uid, settings) {
  // updateDoc replaces the whole `settings` map, so a removed budget or
  // category rule is really removed (setDoc+merge deep-merges and kept
  // deleted keys forever). Accounts without a user doc fall back to setDoc.
  try {
    await updateDoc(userRef(uid), { settings, updatedAt: serverTimestamp() });
  } catch (err) {
    if (err?.code !== "not-found") throw err;
    await setDoc(userRef(uid), { settings, updatedAt: serverTimestamp() }, { merge: true });
  }
}

/* ── Bulk import ──
   Writes many transactions / income entries in batched commits (≤450 per
   batch). Uses set() so re-importing records with the same id overwrites
   instead of duplicating. Throws if any batch fails.
─────────────────────────────────────────────────────────────────── */
export async function bulkImport(uid, { transactions = [], income = [] }) {
  const ops = [
    ...transactions.map(({ id, ...data }) => (b) =>
      b.set(txnRef(uid, id), { ...clean(data), updatedAt: serverTimestamp() })),
    ...income.map(({ id, ...data }) => (b) =>
      b.set(incDocRef(uid, id), { ...clean(data), updatedAt: serverTimestamp() })),
  ];
  await commitInChunks(ops);
}

/* ── Full backup ──
   Reads every ExpenseTracker collection straight from the server, so the
   file is complete even if this device's offline cache isn't. Fails with
   a readable error when offline rather than saving a partial backup.
─────────────────────────────────────────────────────────────────── */
export async function exportAllUserData(uid, email) {
  try {
    const [userSnap, ...snaps] = await Promise.all([
      getDocFromServer(userRef(uid)),
      ...BACKUP_COLLECTIONS.map((name) => getDocsFromServer(collection(db, "users", uid, name))),
    ]);
    const collections = Object.fromEntries(BACKUP_COLLECTIONS.map((name, i) =>
      [name, snaps[i].docs.map((d) => ({ ...d.data(), id: d.id }))]));
    return buildBackup({ email, settings: userSnap.data()?.settings ?? {}, collections });
  } catch (err) {
    if (err?.code === "unavailable") {
      throw new Error("You're offline. A full backup needs a connection so nothing is left out.");
    }
    throw err;
  }
}

/* ── Restore a parsed backup (utils/backup.parseBackup) ──
   Same ids as the file, so a re-run overwrites instead of duplicating.
   Settings are merged into the user doc; nothing is deleted.
─────────────────────────────────────────────────────────────────── */
// Trash items store their own `id` field (see buildTrashItem); other
// collections only use it as the document id.
const KEEPS_ID_FIELD = ["recently_deleted"];

export async function restoreBackup(uid, backup) {
  const ops = BACKUP_COLLECTIONS.flatMap((name) => (backup[name] ?? []).map(({ id, ...data }) => (b) =>
    b.set(doc(db, "users", uid, name, id), {
      ...clean(KEEPS_ID_FIELD.includes(name) ? { id, ...data } : data),
      updatedAt: serverTimestamp(),
    })));
  if (backup.settings) {
    ops.push((b) => b.set(userRef(uid), { settings: backup.settings, updatedAt: serverTimestamp() }, { merge: true }));
  }
  await commitInChunks(ops);
}

/* ── Delete ALL of this user's ExpenseTracker data ──
   Every subcollection (incl. the devices list) in batches of 450, then the
   synced settings. Reads come from the server so nothing cached-only is
   missed; fails with a readable error when offline.
─────────────────────────────────────────────────────────────────── */
export async function deleteAllUserData(uid) {
  let snaps;
  try {
    snaps = await Promise.all([...BACKUP_COLLECTIONS, ...DEVICE_COLLECTIONS].map((name) =>
      getDocsFromServer(collection(db, "users", uid, name))));
  } catch (err) {
    if (err?.code === "unavailable") throw new Error("You're offline. Connect to delete your data from the cloud.");
    throw err;
  }
  const ops = snaps.flatMap((snap) => snap.docs.map((d) => (b) => b.delete(d.ref)));
  ops.push((b) => b.set(userRef(uid), { settings: {}, updatedAt: serverTimestamp() }, { merge: true }));
  await commitInChunks(ops);
}

/* ═══════════════════════════════════════════════════════════════════
   DEVICES (presence) — users/{uid}/devices/{deviceId}
   Each open app heartbeats lastSeen every few minutes; Settings lists
   them as "open now" / "last seen …".
═══════════════════════════════════════════════════════════════════ */

const devicesRef   = (uid)     => collection(db, "users", uid, "devices");
const deviceDocRef = (uid, id) => doc(db, "users", uid, "devices", id);

export function subscribeToDevices(uid, onData) {
  return listen(query(devicesRef(uid)), "devices", (snap) => {
    onData(snap.docs.map((d) => {
      const data = d.data();
      return { id: d.id, ...data, lastSeen: data.lastSeen?.toMillis?.() ?? null };
    }));
  });
}

export function touchDevice(uid, id, info) {
  return setDoc(deviceDocRef(uid, id), { ...clean(info), lastSeen: serverTimestamp() }, { merge: true });
}

export function removeDevice(uid, id) {
  return deleteDoc(deviceDocRef(uid, id));
}

/** Watch one device's doc (commands and unlock approvals addressed to it). */
export function subscribeToDevice(uid, id, onData) {
  return listen(deviceDocRef(uid, id), "this device", (snap) => onData(snap.exists() ? snap.data() : null));
}

/** Patch a device doc: { command }, { unlockRequest }, { unlockApproval } … (null deletes a field). */
export function patchDevice(uid, id, patch) {
  const data = Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v === null ? deleteField() : v]));
  return setDoc(deviceDocRef(uid, id), data, { merge: true });
}

/* ═══════════════════════════════════════════════════════════════════
   SECURITY — users/{uid}/security/lock + users/{uid}/security_events
   lock:   { enabled, pinHash, salt, iterations, length, lockAfter,
             fails, lastFailAt, lastFailDevice, updatedAt }
   events: { type, at, device, deviceId, count?, notified }  — the
           notifier (scripts/notifier.mjs) emails and pushes unnotified ones
═══════════════════════════════════════════════════════════════════ */
export const DEVICE_COLLECTIONS = ["devices", "security", "security_events", "push_tokens", "drive_backup"];
const lockDocRef = (uid) => doc(db, "users", uid, "security", "lock");
const eventsRef  = (uid) => collection(db, "users", uid, "security_events");

export function subscribeToLock(uid, onData) {
  return listen(lockDocRef(uid), "app lock", (snap) => onData(snap.exists() ? snap.data() : {}));
}
export function saveLock(uid, patch) {
  const data = Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v === null ? deleteField() : v]));
  return setDoc(lockDocRef(uid), { ...data, updatedAt: Date.now() }, { merge: true });
}
/** One more wrong PIN, counted for the whole account. */
export function addLockFailure(uid, deviceName) {
  return setDoc(lockDocRef(uid), { fails: increment(1), lastFailAt: Date.now(), lastFailDevice: deviceName ?? null }, { merge: true });
}
export function resetLockFailures(uid) {
  return setDoc(lockDocRef(uid), { fails: 0 }, { merge: true });
}
export function addSecurityEvent(uid, event) {
  return addDoc(eventsRef(uid), { ...clean(event), at: Date.now(), notified: false });
}
export function subscribeToSecurityEvents(uid, onData) {
  return listen(query(eventsRef(uid), orderBy("at", "desc"), limit(15)), "security alerts",
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}
/** "It was me" / acted on: gone on every device, with one write. */
export function dismissSecurityEvent(uid, id, device) {
  return setDoc(doc(db, "users", uid, "security_events", id), { dismissedAt: Date.now(), dismissedBy: device ?? null }, { merge: true });
}
/** Handled already: dismissed on any device (older events stored seenBy per device). */
export const isEventHandled = (e) => !!e?.dismissedAt || Object.keys(e?.seenBy ?? {}).length > 0;

/* Devices this account has been used on — so a sign-in from a new one can
   be reported once (users/{uid}/security/known_devices: { ids: { id: at } }) */
const knownDevicesRef = (uid) => doc(db, "users", uid, "security", "known_devices");
export async function noteDeviceSignIn(uid, deviceId, deviceName) {
  const snap = await getDocFromServer(knownDevicesRef(uid));
  if (snap.exists() && snap.data()?.ids?.[deviceId]) return false;
  if (!snap.exists()) {
    // First time this check runs on the account: every device already in
    // the list is known — nothing to report
    const current = await getDocsFromServer(collection(db, "users", uid, "devices"));
    const ids = Object.fromEntries([...current.docs.map((d) => [d.id, Date.now()]), [deviceId, Date.now()]]);
    await setDoc(knownDevicesRef(uid), { ids });
    return false;
  }
  const batch = writeBatch(db);
  batch.set(knownDevicesRef(uid), { ids: { [deviceId]: Date.now() } }, { merge: true });
  batch.set(doc(eventsRef(uid), `new_device-${deviceId}`), { type: "new_device", deviceId, device: deviceName ?? null, at: Date.now(), notified: false });
  await batch.commit();
  return true;
}

/* ═══════════════════════════════════════════════════════════════════
   EXTERNAL TRANSACTIONS (Proxy / Billing ledger)
   Collection: users/{uid}/external_transactions
═══════════════════════════════════════════════════════════════════ */

/* ── Ref helpers ── */
const extRef    = (uid)     => collection(db, "users", uid, "external_transactions");
const extDocRef = (uid, id) => doc(db, "users", uid, "external_transactions", id);

/* ── Real-time listener ──
   Fires onData(session[]) on any change.
   Returns unsubscribe fn.
─────────────────────────────────────────────────────────────────── */
export function subscribeToExternalTransactions(uid, onData) {
  const q = query(extRef(uid), orderBy("date", "desc"));
  return listen(
    q,
    "billings",
    (snap) => {
      const sessions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(sessions);
    }
  );
}

/* ── Upsert (create-or-update) — used for auto-save ── */
export async function upsertExternalTransaction(uid, session) {
  const { id, ...data } = session;
  await setDoc(extDocRef(uid, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

/* ── Close session — atomically mark as closed ── */
export async function closeExternalTransaction(uid, id, patch) {
  await updateDoc(extDocRef(uid, id), {
    ...patch,
    status: "closed",
    updatedAt: serverTimestamp(),
  });
}

/* ── Delete session ── */
export async function deleteExternalTransaction(uid, id) {
  await deleteDoc(extDocRef(uid, id));
}

/* ═══════════════════════════════════════════════════════════════════
   RECENTLY DELETED (Trash collection)
   Collection: users/{uid}/recently_deleted
═══════════════════════════════════════════════════════════════════ */

const recentlyDeletedRef    = (uid)     => collection(db, "users", uid, "recently_deleted");
const recentlyDeletedDocRef = (uid, id) => doc(db, "users", uid, "recently_deleted", id);

export function subscribeToRecentlyDeleted(uid, onData) {
  return listen(
    query(recentlyDeletedRef(uid)),
    "trash",
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // Sort newest deleted first
      items.sort((a, b) => new Date(b.deletedAt || 0) - new Date(a.deletedAt || 0));
      onData(items);
    }
  );
}

function buildTrashItem(itemType, originalData) {
  const id = originalData.id;
  const name = originalData.name || originalData.title || originalData.person || 'Unnamed Item';
  const amount =
    originalData.amount !== undefined && originalData.amount !== null
      ? Number(originalData.amount)
      : originalData.net_balance !== undefined && originalData.net_balance !== null
      ? Math.abs(Number(originalData.net_balance))
      : originalData.total_spent !== undefined && originalData.total_spent !== null
      ? Number(originalData.total_spent)
      : 0;

  const date = originalData.date || originalData.createdAt || new Date().toISOString();
  const category = originalData.category || originalData.type || itemType;

  const item = {
    id,
    itemType, // 'expense' | 'income' | 'billing'
    name,
    amount,
    date,
    category,
    originalData,
    deletedAt: new Date().toISOString(),
  };

  return clean(item, currencyOf(originalData));
}

export async function moveToRecentlyDeleted(uid, itemType, originalData) {
  if (!uid || !originalData?.id) return;
  await setDoc(recentlyDeletedDocRef(uid, originalData.id), buildTrashItem(itemType, originalData));
}

/* ── Atomically copy a doc to the trash and delete the original ──
   Both writes succeed or neither does, so an item can never vanish
   without landing in Recently Deleted.
─────────────────────────────────────────────────────────────────── */
async function deleteToTrash(uid, itemType, originalData, originalRef) {
  const batch = writeBatch(db);
  batch.set(recentlyDeletedDocRef(uid, originalData.id), buildTrashItem(itemType, originalData));
  batch.delete(originalRef);
  await batch.commit();
}

export async function trashTransaction(uid, txn) {
  await deleteToTrash(uid, 'expense', txn, txnRef(uid, txn.id));
}

export async function trashIncome(uid, entry) {
  await deleteToTrash(uid, 'income', entry, incDocRef(uid, entry.id));
}

/* ── Restore from trash atomically: re-create original + remove trash entry ── */
export async function restoreFromRecentlyDeleted(uid, item) {
  const { itemType, originalData, id } = item;
  const { id: originalId, ...data } = originalData;
  const target =
    itemType === "income"  ? incDocRef(uid, originalId) :
    itemType === "billing" ? extDocRef(uid, originalId) :
                             txnRef(uid, originalId);
  const batch = writeBatch(db);
  batch.set(target, { ...clean(data), updatedAt: serverTimestamp() }, { merge: itemType === "billing" });
  batch.delete(recentlyDeletedDocRef(uid, id));
  await batch.commit();
}

export async function permanentlyDeleteFromRecentlyDeleted(uid, id) {
  if (!uid || !id) return;
  await deleteDoc(recentlyDeletedDocRef(uid, id));
}

export async function emptyRecentlyDeleted(uid) {
  if (!uid) return;
  const snap = await getDocs(query(recentlyDeletedRef(uid)));
  await commitInChunks(snap.docs.map((d) => (b) => b.delete(d.ref)));
}


/* ═══════════════════════════════════════════════════════════════════
   RECURRING RULES (rent, SIP, salary, subscriptions)
   Collection: users/{uid}/recurring — covered by the catch-all rule.
   Posting an occurrence writes an ordinary transaction / income doc with a
   deterministic id (see utils/recurring.js), so it is idempotent.
═══════════════════════════════════════════════════════════════════ */

const recurringRef    = (uid)     => collection(db, "users", uid, "recurring");
const recurringDocRef = (uid, id) => doc(db, "users", uid, "recurring", id);

export function subscribeToRecurring(uid, onData) {
  return listen(
    query(recurringRef(uid)),
    "recurring rules",
    (snap) => {
      const rules = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      rules.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      onData(rules);
    }
  );
}

export async function upsertRecurringRule(uid, rule) {
  const { id, ...data } = rule;
  // A field given as undefined was cleared (end date, category …): merging would keep the old value
  const cleared = Object.fromEntries(Object.keys(data).filter((k) => data[k] === undefined).map((k) => [k, deleteField()]));
  await setDoc(recurringDocRef(uid, id), { ...clean(data), ...cleared, updatedAt: serverTimestamp() }, { merge: true });
}

/** Partial update (e.g. advance lastHandledKey after posting/skipping). */
export async function patchRecurringRule(uid, id, patch) {
  await updateDoc(recurringDocRef(uid, id), { ...clean(patch), updatedAt: serverTimestamp() });
}

export async function deleteRecurringRule(uid, id) {
  await deleteDoc(recurringDocRef(uid, id));
}

/* ═══════════════════════════════════════════════════════════════════
   TRIPS (group expense splitting)
   Collection: users/{uid}/trips — one document per trip, holding its
   members, expenses and settlements (bounded by firestore.rules).
═══════════════════════════════════════════════════════════════════ */

const tripsRef   = (uid)     => collection(db, "users", uid, "trips");
const tripDocRef = (uid, id) => doc(db, "users", uid, "trips", id);

export function subscribeToTrips(uid, onData) {
  return listen(
    query(tripsRef(uid)),
    "trips",
    (snap) => {
      const trips = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      trips.sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));
      onData(trips);
    }
  );
}

export async function upsertTrip(uid, trip) {
  const { id, ...data } = trip;
  await setDoc(tripDocRef(uid, id), { ...clean(data), updatedAt: serverTimestamp() });
}

export async function deleteTrip(uid, id) {
  await deleteDoc(tripDocRef(uid, id));
}
