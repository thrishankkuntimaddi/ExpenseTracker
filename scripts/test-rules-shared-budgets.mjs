// Firestore rules check for shared budgets. Run against the emulator:
//   firebase emulators:exec --only firestore --project demo-rules "node scripts/test-rules-shared-budgets.mjs"
import { initializeApp } from 'firebase/app';
import {
  getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, collection, query, where,
  arrayUnion, arrayRemove, deleteField,
} from 'firebase/firestore';

const as = (uid) => {
  const app = initializeApp({ projectId: 'demo-rules', apiKey: 'x' }, uid);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8080, { mockUserToken: { user_id: uid, email: `${uid}@x.test`, email_verified: true } });
  return db;
};
const asha = as('asha'), ravi = as('ravi'), eve = as('eve');
let failures = 0;
const expect = async (label, shouldPass, fn) => {
  let ok = true;
  try { await fn(); } catch { ok = false; }
  const good = ok === shouldPass;
  if (!good) failures++;
  console.log(`${good ? 'PASS' : 'FAIL'}  ${label}  (${ok ? 'allowed' : 'denied'})`);
};
const B = 'budgetAbcdefghij0123';
const budget = { name: 'Home', limit: 40000, currency: 'INR', categories: [], ownerUid: 'asha', memberUids: ['asha'], people: { asha: { name: 'Asha' } }, status: 'open', createdAt: 1, updatedAt: 1 };
const spend = (uid, month = '2026-12') => ({ uid, month, total: 1200, cats: { food: 1200 }, currency: 'INR', updatedAt: 1 });

await expect('create a budget with only yourself on it', true, () => setDoc(doc(asha, 'shared_budgets', B), budget));
await expect('cannot create one owned by someone else', false, () => setDoc(doc(eve, 'shared_budgets', 'other0000000000000001'), { ...budget, ownerUid: 'asha', memberUids: ['asha'] }));
await expect('cannot create with others already on it', false, () => setDoc(doc(eve, 'shared_budgets', 'other0000000000000002'), { ...budget, ownerUid: 'eve', memberUids: ['eve', 'ravi'], people: { eve: { name: 'E' } } }));
await expect('unknown fields are refused', false, () => setDoc(doc(asha, 'shared_budgets', 'other0000000000000003'), { ...budget, secret: 1 }));
await expect('anyone with the link can read it (to see what they join)', true, () => getDoc(doc(ravi, 'shared_budgets', B)));
await expect('a stranger cannot list budgets they are not on', false, () => getDocs(query(collection(eve, 'shared_budgets'), where('memberUids', 'array-contains', 'asha'))));

await expect('ravi joins: adds just himself', true, () => updateDoc(doc(ravi, 'shared_budgets', B), { memberUids: arrayUnion('ravi'), 'people.ravi': { name: 'Ravi' }, updatedAt: 2 }));
await expect('a member lists budgets he is on', true, () => getDocs(query(collection(ravi, 'shared_budgets'), where('memberUids', 'array-contains', 'ravi'))));
await expect('joining cannot change the limit', false, () => updateDoc(doc(eve, 'shared_budgets', B), { memberUids: arrayUnion('eve'), 'people.eve': { name: 'Eve' }, limit: 1 }));
await expect('joining cannot add someone else', false, () => updateDoc(doc(eve, 'shared_budgets', B), { memberUids: arrayUnion('mallory'), 'people.mallory': { name: 'M' } }));
await expect('joining cannot rename another member', false, () => updateDoc(doc(eve, 'shared_budgets', B), { memberUids: arrayUnion('eve'), 'people.eve': { name: 'Eve' }, 'people.asha': { name: 'X' } }));
await expect('a member who is not the creator cannot change the limit', false, () => updateDoc(doc(ravi, 'shared_budgets', B), { limit: 1 }));
await expect('the creator changes the limit', true, () => updateDoc(doc(asha, 'shared_budgets', B), { limit: 45000, updatedAt: 3 }));

await expect('a member writes his own month totals', true, () => setDoc(doc(ravi, `shared_budgets/${B}/spend/2026-12_ravi`), spend('ravi')));
await expect('… not under someone else’s id', false, () => setDoc(doc(ravi, `shared_budgets/${B}/spend/2026-12_asha`), spend('asha')));
await expect('… not claiming to be someone else', false, () => setDoc(doc(ravi, `shared_budgets/${B}/spend/2026-12_asha`), spend('ravi')));
await expect('… not with extra fields (no entries)', false, () => setDoc(doc(ravi, `shared_budgets/${B}/spend/2026-12_ravi`), { ...spend('ravi'), entries: [] }));
await expect('a stranger cannot write totals', false, () => setDoc(doc(eve, `shared_budgets/${B}/spend/2026-12_eve`), spend('eve')));
await expect('members read the month’s totals', true, () => getDocs(query(collection(asha, `shared_budgets/${B}/spend`), where('month', '==', '2026-12'))));
await expect('a stranger cannot read the totals', false, () => getDocs(query(collection(eve, `shared_budgets/${B}/spend`), where('month', '==', '2026-12'))));

await expect('the creator cannot be "left" by someone else', false, () => updateDoc(doc(ravi, 'shared_budgets', B), { memberUids: arrayRemove('asha'), 'people.asha': deleteField() }));
await expect('ravi deletes his totals', true, () => deleteDoc(doc(ravi, `shared_budgets/${B}/spend/2026-12_ravi`)));
await expect('ravi leaves: takes just himself off', true, () => updateDoc(doc(ravi, 'shared_budgets', B), { memberUids: arrayRemove('ravi'), 'people.ravi': deleteField(), updatedAt: 4 }));
await expect('after leaving he cannot read the totals', false, () => getDocs(query(collection(ravi, `shared_budgets/${B}/spend`), where('month', '==', '2026-12'))));
await expect('a member cannot delete the budget', false, () => deleteDoc(doc(eve, 'shared_budgets', B)));
await expect('the creator deletes it', true, () => deleteDoc(doc(asha, 'shared_budgets', B)));

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
