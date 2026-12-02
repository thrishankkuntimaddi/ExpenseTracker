// ─── Firebase Initialisation ─────────────────────────────────────
import { initializeApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
  useDeviceLanguage as useBrowserLanguageForAuthEmails,
  connectAuthEmulator,
} from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  CACHE_SIZE_UNLIMITED,
  terminate,
  clearIndexedDbPersistence,
  connectFirestoreEmulator,
} from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { firebaseConfig, firebaseConfigError } from "./firebaseConfig";

export { firebaseConfigError };

// With no config, export null handles instead of crashing at import time;
// AuthGate shows a "setup required" screen in that case.
const app = firebaseConfigError ? null : initializeApp(firebaseConfig);

// App Check — blocks requests that don't come from this app (scripts, bots).
// Enabled when a reCAPTCHA v3 site key is provided at build time.
const appCheckKey = import.meta.env.VITE_APPCHECK_SITE_KEY;
if (app && appCheckKey) {
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(appCheckKey),
    isTokenAutoRefreshEnabled: true,
  });
}

// Auth with IndexedDB persistence (survives tab close + token refresh)
export const auth = app ? getAuth(app) : null;
if (auth) {
  setPersistence(auth, browserLocalPersistence).catch(() => {});
  // Password-reset and verification emails in the browser's language
  useBrowserLanguageForAuthEmails(auth); // eslint-disable-line react-hooks/rules-of-hooks -- Firebase API, not a React hook
}

// Firestore with IndexedDB offline cache: instant first paint from disk,
// offline reads/writes, and only changed docs re-downloaded on reconnect.
// Unlimited: the ledgers are read from this cache and only changes come from
// the server (services/deltaSync.js), so entries must never be evicted.
export const db = app ? initializeFirestore(app, {
  ignoreUndefinedProperties: true,
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager(), cacheSizeBytes: CACHE_SIZE_UNLIMITED }),
}) : null;

// Local testing only (`npm run dev` with VITE_USE_EMULATORS=1): talk to the
// Firebase emulators instead of the real project. Never part of a build.
if (app && import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8085);
}

/* Wipe the on-device Firestore cache (call on sign-out so the next person on
   a shared device can't read the previous user's data from IndexedDB).
   The Firestore instance is unusable afterwards — reload the page. */
export async function clearLocalFirestoreCache() {
  if (!db) return;
  await terminate(db);
  await clearIndexedDbPersistence(db);
}

export default app;
