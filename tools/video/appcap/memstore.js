// Capture-only stand-in for the Firestore calls Billings and Trips make: same functions, kept in memory.
const db = { billings: [], trips: [] };
const subs = { billings: new Set(), trips: new Set() };
const emit = (k) => subs[k].forEach((f) => f(db[k].map((d) => ({ ...d }))));
const upsert = (k, doc) => { const i = db[k].findIndex((d) => d.id === doc.id); if (i >= 0) db[k][i] = { ...db[k][i], ...doc }; else db[k].unshift({ ...doc }); emit(k); };
export function subscribeToExternalTransactions(uid, onData) { subs.billings.add(onData); setTimeout(() => emit('billings'), 0); return () => subs.billings.delete(onData); }
export async function upsertExternalTransaction(uid, session) { upsert('billings', session); }
export async function closeExternalTransaction(uid, id, patch) { upsert('billings', { id, ...patch, status: 'closed' }); }
export async function deleteExternalTransaction(uid, id) { db.billings = db.billings.filter((d) => d.id !== id); emit('billings'); }
export async function moveToRecentlyDeleted() {}
export function subscribeToTrips(uid, onData) { subs.trips.add(onData); setTimeout(() => emit('trips'), 0); return () => subs.trips.delete(onData); }
export async function upsertTrip(uid, trip) { upsert('trips', trip); }
export async function deleteTrip(uid, id) { db.trips = db.trips.filter((d) => d.id !== id); emit('trips'); }
if (typeof window !== 'undefined') window.__memstore = db;
