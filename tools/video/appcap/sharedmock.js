// Capture-only: shared trips need other people's phones; the capture uses personal trips only.
const noop = async () => null;
export function subscribeToSharedTrips(uid, onData) { setTimeout(() => onData([]), 0); return () => {}; }
export function subscribeToSharedTripItems(id, onData) { setTimeout(() => onData({ expenses: [], settlements: [] }), 0); return () => {}; }
export const createSharedTrip = noop, updateSharedTrip = noop, saveSharedExpense = noop, deleteSharedExpense = noop, addSharedSettlement = noop,
  deleteSharedSettlement = noop, deleteSharedTrip = noop, joinSharedTrip = noop, linkFriendToTrip = noop, unlinkAccount = noop,
  getSharedTrip = noop, saveInvitePreview = noop, requestInviteEmail = noop;
