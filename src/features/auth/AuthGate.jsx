import { useState } from 'react';
import { Zap } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { firebaseConfigError } from '../../services/firebase';
import AuthScreen from './AuthScreen';
import { markAppReady } from '../../app/ready';
import { googleSignInAvailable } from '../../native/googleSignIn';
import { isNative } from '../../native';
import { DOWNLOADS_URL } from '../../config/sites';
import { captureInviteFromUrl } from '../trips/invite';
import { captureBudgetInviteFromUrl } from '../budget/sharedInvite';
import OpenInAppBanner from './OpenInAppBanner';
import { demoOn, startDemo, endDemo, afterDemo, DEMO_USER } from '../../demo/demo';

import { t as tr } from '../../i18n';
// A trip invite link (?trip=…) is kept until the person has signed in
const inviteAtStart = captureInviteFromUrl();   // trip id from an invite link, or null
captureBudgetInviteFromUrl();                     // a shared budget link (?budget=…): kept for Budget

/* Shown when the bundle was built without VITE_FIREBASE_* — better than a stuck splash */
function SetupRequired() {
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'var(--bg)' }}>
      <div className="card" style={{ maxWidth: 460, width: '100%', padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--expense-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={18} style={{ color: 'var(--expense)' }} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)' }}>{tr("Setup required")}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tr("The app started, but it has no backend configuration.")}</div>
          </div>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>{firebaseConfigError}</p>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, marginTop: 10, marginBottom: 0 }}>
          {tr("Nothing is wrong with your data — this build simply cannot reach it. See")} <code>SECURITY.md</code> {tr("and")} <code>.env.example</code> {tr("in the repository.")}
        </p>
      </div>
    </div>
  );
}

/* Full-screen spinner shown while Firebase checks auth state */
function LoadingScreen() {
  return (
    <div style={{
      height: '100dvh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', gap: 16,
    }}>
      <img
        src={import.meta.env.BASE_URL + 'icon-192.png'}
        alt="Expense Tracker Logo"
        style={{
          width: 52, height: 52, borderRadius: 14,
          objectFit: 'cover',
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
        }}
      />
      <div style={{
        width: 36, height: 4, borderRadius: 99,
        background: 'var(--border)', overflow: 'hidden',
      }}>
        <div style={{
          width: '60%', height: '100%', borderRadius: 99,
          background: 'var(--accent)',
          animation: 'authSlide 1.2s ease-in-out infinite alternate',
        }} />
      </div>
      <style>{`
        @keyframes authSlide {
          from { transform: translateX(-20px); }
          to   { transform: translateX(20px); }
        }
      `}</style>
    </div>
  );
}

/**
 * AuthGate wraps the whole app.
 * - loading  → spinner
 * - !user    → Login / SignUp
 * - user     → children
 */
export default function AuthGate({ children }) {
  const { user, loading, signIn, signUp, signInWithGoogle, resetPassword, resendVerification, signOut, deleteAccount, reauthenticate, finishSignedOut, error, setError } = useAuth();
  const [authLoading, setAuthLoading] = useState(false);
  const [startMode] = useState(() => afterDemo());

  if (firebaseConfigError) { markAppReady(); return <SetupRequired />; }
  if (loading || user === undefined) return <LoadingScreen />;

  // Demo: sample data in memory, no account (until the tab closes)
  if (!user && demoOn()) {
    return children({ user: DEMO_USER, signOut: async () => { endDemo(false); return { ok: true }; }, deleteAccount: async () => {}, reauthenticate: async () => true, finishSignedOut: async () => {}, resetPassword: async () => {}, resendVerification: async () => {} });
  }

  if (!user) {
    markAppReady();   // the sign-in screen is the first screen
    // Runs the action with the shared busy flag; errors are shown by useAuth.
    const busy = (fn) => async (...args) => {
      setAuthLoading(true);
      try { await fn(...args); }
      finally { setAuthLoading(false); }
    };
    return (
      <>
      <OpenInAppBanner tripId={inviteAtStart} />
      <AuthScreen
        onSignIn={busy(signIn)}
        onSignUp={busy(signUp)}
        onGoogle={() => signInWithGoogle().catch(() => {})}
        onResetPassword={busy(resetPassword)}
        error={error}
        setError={setError}
        loading={authLoading}
        googleAvailable={googleSignInAvailable}
        appsLink={isNative ? null : DOWNLOADS_URL}
        onDemo={startDemo}
        startMode={startMode}
        invited={!!inviteAtStart}
        inviteId={inviteAtStart}
      />
      </>
    );
  }

  // Inject signOut into children via cloneElement
  return (
    <>
      <OpenInAppBanner tripId={inviteAtStart} />
      {children({ user, signOut, deleteAccount, reauthenticate, finishSignedOut, resetPassword, resendVerification })}
    </>
  );
}
