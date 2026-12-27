// Firestore rules check: documents under users/{uid} live exactly one collection
// deep (a deeper path could pass for another account in the notifier's
// collection-group queries), a cleared field really goes, and account deletion
// can reach everything. Run against the emulator:
//   firebase emulators:exec --only firestore --project demo-rules "node scripts/test-rules-paths.mjs"
import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, deleteDoc, deleteField } from 'firebase/firestore';

const as = (uid, token = { user_id: uid, email: `${uid}@x.test`, email_verified: true }) => {
  const db = getFirestore(initializeApp({ projectId: 'demo-rules', apiKey: 'x' }, uid));
  connectFirestoreEmulator(db, '127.0.0.1', 8080, { mockUserToken: token });
  return db;
};
const eve = as('eve'), server = as('server', 'owner');   // 'owner': the emulator's admin token
let failures = 0;
const expect = async (label, shouldPass, fn) => {
  let ok = true;
  try { ok = (await fn()) !== false; } catch { ok = false; }
  if (ok !== shouldPass) failures++;
  console.log(`${ok === shouldPass ? 'PASS' : 'FAIL'}  ${label}  (${ok ? 'allowed' : 'denied'})`);
};

for (const name of ['push_plan', 'security_events', 'outbox']) {
  await expect(`cannot plant ${name} under another account's id`, false,
    () => setDoc(doc(eve, `users/eve/x/victim/${name}/a`), { nextAt: 1, notified: false, sent: false }));
}
for (const name of ['devices', 'push_plan', 'push_tokens', 'security', 'external_transactions', 'recently_deleted', 'backup_key', 'drive_backup', 'bank_links', 'bank_inbox']) {
  await expect(`own ${name}: write, read, delete`, true, async () => {
    const r = doc(eve, `users/eve/${name}/a`);
    await setDoc(r, { a: 1 }); await getDoc(r); await deleteDoc(r);
  });
}
await expect('a recurring rule’s cleared end date is gone', true, async () => {
  const r = doc(eve, 'users/eve/recurring/r'), rule = { name: 'Rent', amount: 1, kind: 'expense' };
  await setDoc(r, { ...rule, endDate: '2027-01-01' }, { merge: true });
  await setDoc(r, { ...rule, endDate: deleteField() }, { merge: true });
  return !('endDate' in (await getDoc(r)).data());
});

// Asking the server to finish a deletion, on a doc an earlier request left behind
const ask = { state: 'self_delete_requested', requestedAt: 2, reason: 'left: outbox' };
await setDoc(doc(server, 'account_admin/eve'), { state: 'active', requestedAt: 1, note: 'closed by mistake', restoredAt: 1 });
await expect('replacing that doc is refused', false, () => setDoc(doc(eve, 'account_admin/eve'), ask));
await expect('merging the request into it works', true, () => setDoc(doc(eve, 'account_admin/eve'), ask, { merge: true }));

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
