// ─── Shared budget invites ───────────────────────────────────────
// https://<the web app>/join?budget=<id> — the same /join path trip invites
// use, so Android hands it to the installed app (App Links). The id is kept
// through the sign-in screen; Budget then asks "Join …?".
import { isNative } from '../../native';
import { APP_URL } from '../../config/sites';
import { parseBudgetInvite } from '../../utils/sharedBudget';

const PENDING_KEY = 'et_join_budget';

function appUrl() {
  if (isNative || typeof window === 'undefined') return APP_URL;
  const { origin, protocol } = window.location;
  if (!/^https?:$/.test(protocol)) return APP_URL;
  return origin + (import.meta.env.BASE_URL || '/');
}

export const budgetInviteLink = (id) => `${appUrl()}join?budget=${id}`;

/** Read ?budget= from the address once, at start; keep it until signed in. */
export function captureBudgetInviteFromUrl() {
  if (typeof window === 'undefined') return null;
  try {
    const url = new URL(window.location.href);
    const raw = url.searchParams.get('budget');
    const id = raw ? parseBudgetInvite(raw) : null;
    if (!id) return pendingBudgetInvite();
    rememberBudgetInvite(id);
    url.searchParams.delete('budget');
    const path = url.pathname.replace(/\/join\/?$/, '/');
    window.history.replaceState(null, '', path + (url.search || '') + url.hash);
    return id;
  } catch { return null; }
}
export function rememberBudgetInvite(id) {
  try { localStorage.setItem(PENDING_KEY, id); } catch { /* storage unavailable */ }
}
export function pendingBudgetInvite() {
  try { return localStorage.getItem(PENDING_KEY); } catch { return null; }
}
export function clearPendingBudgetInvite() {
  try { localStorage.removeItem(PENDING_KEY); } catch { /* storage unavailable */ }
}
