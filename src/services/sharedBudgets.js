// ─── Shared budgets ──────────────────────────────────────────────
//   shared_budgets/{id}                     the budget: name, monthly limit,
//                                           currency, categories that count,
//                                           memberUids[], people{uid:{name,photo}}
//                                           — only its creator changes it
//     └─ spend/{YYYY-MM}_{uid}              one person's totals for one month:
//                                           { uid, month, total, cats, currency }
//                                           — written by that person only
//
// The id is long and random: the invite link carries it. Anyone signed in
// who has it can read the budget (to see what they're joining) and add
// themselves; members can leave. See firestore.rules.
import {
  doc, collection, deleteDoc, onSnapshot, query, where, setDoc, updateDoc, getDoc, getDocs,
  arrayUnion, arrayRemove, deleteField, writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import { noteSnapshot, reportListenError } from "./sync";
import { newSharedTripId } from "./sharedTrips";
import { MAX_MEMBERS } from "../utils/sharedBudget";
import { roundMoney } from "../utils/money";

export const SHARED_BUDGETS = "shared_budgets";
const budgetRef = (id) => doc(db, SHARED_BUDGETS, id);
const spendCol  = (id) => collection(db, SHARED_BUDGETS, id, "spend");
const spendRef  = (id, month, uid) => doc(db, SHARED_BUDGETS, id, "spend", `${month}_${uid}`);

const person = (profile = {}) => Object.fromEntries(Object.entries({
  name: String(profile.name ?? "").slice(0, 100) || "Someone",
  photo: profile.photo ? String(profile.photo).slice(0, 500) : undefined,
}).filter(([, v]) => v !== undefined));

function listen(target, what, onSnap) {
  try {
    return onSnapshot(target, (snap) => { noteSnapshot(snap.metadata); onSnap(snap); }, (err) => reportListenError(err, what));
  } catch (err) {
    reportListenError(err, what);
    return () => {};
  }
}

/** Budgets this account shares (created or joined). */
export function subscribeToSharedBudgets(uid, onData) {
  return listen(
    query(collection(db, SHARED_BUDGETS), where("memberUids", "array-contains", uid)),
    "shared budgets",
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
  );
}

/** Everyone's totals for one month, live. */
export function subscribeToBudgetSpend(id, month, onData) {
  return listen(query(spendCol(id), where("month", "==", month)), "shared budget",
    (snap) => onData(snap.docs.map((d) => d.data())));
}

export async function createSharedBudget(uid, profile, { name, limit, currency, categories = [] }) {
  const id = newSharedTripId();
  await setDoc(budgetRef(id), {
    name: String(name).trim().slice(0, 100), limit: Math.max(0, roundMoney(limit, currency)),
    currency, categories: categories.slice(0, 30),
    ownerUid: uid, memberUids: [uid], people: { [uid]: person(profile) },
    status: "open", createdAt: Date.now(), updatedAt: Date.now(),
  });
  return id;
}

/** The creator changes the name, limit or categories. */
export function updateSharedBudget(id, patch) {
  const allowed = ["name", "limit", "categories", "currency", "status"];
  const data = Object.fromEntries(Object.entries(patch).filter(([k, v]) => allowed.includes(k) && v !== undefined));
  return updateDoc(budgetRef(id), { ...data, updatedAt: Date.now() });
}

/** What the link points at (anyone signed in) — null if it's gone. */
export async function getSharedBudget(id) {
  const snap = await getDoc(budgetRef(id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/** Add yourself. Throws a readable Error when it can't be joined. */
export async function joinSharedBudget(id, uid, profile) {
  const b = await getSharedBudget(id);
  if (!b) throw new Error("This budget doesn’t exist any more — ask for a new link.");
  if (b.memberUids?.includes(uid)) return b;
  if (b.status !== "open") throw new Error("This budget is closed.");
  if ((b.memberUids?.length ?? 0) >= MAX_MEMBERS) throw new Error(`A shared budget can have up to ${MAX_MEMBERS} people.`);
  await updateDoc(budgetRef(id), { memberUids: arrayUnion(uid), [`people.${uid}`]: person(profile), updatedAt: Date.now() });
  return b;
}

/** Your totals for a month (only yours: the rules check the id and uid). */
export function publishSpend(id, uid, month, { total, cats, currency }) {
  return setDoc(spendRef(id, month, uid), { uid, month, total, cats, currency, updatedAt: Date.now() });
}

/** Take yourself off: your totals go first (while you can still reach them). */
export async function leaveSharedBudget(id, uid) {
  const mine = await getDocs(query(spendCol(id), where("uid", "==", uid)));
  await Promise.all(mine.docs.map((d) => deleteDoc(d.ref)));
  await updateDoc(budgetRef(id), { memberUids: arrayRemove(uid), [`people.${uid}`]: deleteField(), updatedAt: Date.now() });
}

/** The creator deletes it: everyone's totals, then the budget. */
export async function deleteSharedBudget(id) {
  const all = await getDocs(spendCol(id));
  for (let i = 0; i < all.docs.length; i += 400) {
    const batch = writeBatch(db);
    all.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await deleteDoc(budgetRef(id));
}
