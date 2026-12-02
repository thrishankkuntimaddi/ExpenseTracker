// Sync only what changed, against the Firestore emulator with the real SDK:
//   firebase emulators:exec --only firestore --project demo-rules "node scripts/test-delta-sync.mjs"
import { initializeApp } from 'firebase/app';
import {
  initializeFirestore, memoryLocalCache, connectFirestoreEmulator, doc, setDoc, updateDoc, deleteDoc, collection,
  query, where, onSnapshot, getDocsFromCache, getDocsFromServer, getCountFromServer, getDocFromServer, Timestamp, serverTimestamp,
} from 'firebase/firestore';
// Node has no localStorage: the browser's, in memory
const mem = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) } });
const { syncCollection } = await import('../src/services/deltaSync.js');

const as = (name, uid = 'u1') => {
  const app = initializeApp({ projectId: 'demo-rules', apiKey: 'x' }, name);
  const db = initializeFirestore(app, { localCache: memoryLocalCache() });
  connectFirestoreEmulator(db, '127.0.0.1', 8080, { mockUserToken: { user_id: uid, email: `${uid}@x.test`, email_verified: true } });
  return db;
};
const phone = as('phone'), laptop = as('laptop');
const entry = (name, amount) => ({ name, amount, date: '2026-12-01T10:00:00.000Z', type: 'expense', updatedAt: serverTimestamp() });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const check = (label, ok) => { if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`); };

// The phone has a ledger
for (let i = 0; i < 5; i++) await setDoc(doc(phone, 'users/u1/transactions', `t${i}`), entry(`Tea ${i}`, 10 + i));

const reads = { listen: [], server: 0, count: 0 };
const fsFor = (db) => ({
  query, where, onSnapshot,
  listen: (q, name, next) => { reads.listen.push(name); return onSnapshot(q, (s) => next(s), (e) => console.error('listen', e.code)); },
  getDocsFromCache,
  getDocsFromServer: (q) => { reads.server++; return getDocsFromServer(q); },
  getCountFromServer: (q) => { reads.count++; return getCountFromServer(q); },
  fromMillis: (ms) => Timestamp.fromMillis(ms),
  report: (e) => console.error('report', e?.code),
});
let shown = [];
const ref = collection(laptop, 'users/u1/transactions');
const stop1 = syncCollection({ uid: 'u1', name: 'transactions', ref, fs: fsFor(laptop), onDocs: (d) => { shown = d.map((x) => x.id).sort(); } });
await wait(1500);
check('laptop, first open: whole ledger read once', reads.server === 1 && shown.length === 5);

// Changes on the phone reach the laptop through the small listener
await setDoc(doc(phone, 'users/u1/transactions', 'new1'), entry('Lunch', 200));
await updateDoc(doc(phone, 'users/u1/transactions', 't4'), { amount: 99, updatedAt: serverTimestamp() });
await wait(1500);
check('a new entry on the phone shows on the laptop', shown.includes('new1'));
// the edit: read value from the laptop's cache
const t4 = (await getDocsFromCache(query(ref))).docs.find((d) => d.id === 't4');
check('an edit on the phone shows on the laptop', t4?.data().amount === 99);

// A write made on the laptop shows at once (cache listener sees pending writes)
setDoc(doc(laptop, 'users/u1/transactions', 'mine'), entry('Bus', 30));
await wait(50);
check('the laptop’s own new entry shows at once', shown.includes('mine'));
await wait(1000);

// An old entry deleted on the phone: the change listener can't see it …
await deleteDoc(doc(phone, 'users/u1/transactions', 't0'));
await wait(1200);
const stillThere = shown.includes('t0');
// … asking the server about that one entry removes it
await getDocFromServer(doc(laptop, 'users/u1/transactions', 't0'));
await wait(300);
console.log(`      (deleted old entry still listed before the one-entry check: ${stillThere})`);
check('one-entry check removes an entry deleted elsewhere', !shown.includes('t0'));

// Reopen: the count agrees → no full read
stop1();
reads.server = 0; reads.count = 0;
const stop2 = syncCollection({ uid: 'u1', name: 'transactions', ref, fs: fsFor(laptop), onDocs: (d) => { shown = d.map((x) => x.id).sort(); } });
await wait(1200);
check('reopen: one count, no full read', reads.count === 1 && reads.server === 0);
check('reopen: everything still shown', shown.length === 6);

// Deleted on the phone while the laptop was closed → count disagrees → full read clears it
stop2();
await deleteDoc(doc(phone, 'users/u1/transactions', 't1'));
reads.server = 0; reads.count = 0;
syncCollection({ uid: 'u1', name: 'transactions', ref, fs: fsFor(laptop), onDocs: (d) => { shown = d.map((x) => x.id).sort(); } });
await wait(2000);
check('deleted while closed: count disagrees, full read', reads.count === 1 && reads.server === 1);
check('deleted while closed: gone from the laptop', !shown.includes('t1') && shown.length === 5);

// Someone else can't count or read my entries
const stranger = as('stranger', 'u2');
let denied = false;
try { await getCountFromServer(collection(stranger, 'users/u1/transactions')); } catch { denied = true; }
check('another account cannot count my entries', denied);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
