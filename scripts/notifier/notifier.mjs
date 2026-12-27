// ─── Notifier: the app's only server-side job ────────────────────
// Runs every ~10 minutes from GitHub Actions (.github/workflows/notifier.yml),
// free on the Firebase Spark plan. It decides nothing about anyone's money —
// it only delivers what the apps already wrote:
//
//   1. Website reminders. Each app uploads its reminder plan to
//      users/{uid}/push_plan/current; due items are pushed to that account's
//      browsers that turned reminders on (push_tokens with reminders: true).
//      Android and desktop apps schedule their own and are never sent these.
//   0. The account list for Profile → Admin sees: once a day, every sign-in
//      account that has no user_activity record yet (signed up, never opened
//      an up-to-date app) gets one from its sign-in record — email, name,
//      when it was created and last signed in. Nothing about anyone's money.
//   0b. Closing, restoring and purging accounts for the owner (Profile → Admin
//      sees writes the request in account_admin/{uid}; see accounts()).
//   0c. Finishing account deletions people asked for themselves
//      (account_admin/{uid}.state = self_delete_requested — the app does
//      most of it; the server removes what's left and the sign-in).
//   0d. Feedback & problem reports (feedback/{id}): each new one is pushed to
//      the owner's devices and mailed to the owner — see feedbackAlerts().
//   2. Security alerts. New users/{uid}/security_events (wrong PINs, lock
//      changes, a sign-in on a new device) are pushed to the account's other
//      devices and emailed to the account's address (when SMTP is
//      configured) — once per event, see alerts().
//
// Environment:
//   FIREBASE_SERVICE_ACCOUNT  service-account JSON (required)
//   SMTP_URL                  e.g. smtps://you%40gmail.com:app-password@smtp.gmail.com:465 (optional)
//   MAIL_FROM                 "Expense Tracker <you@gmail.com>" (optional)
//   APP_URL                   link in emails (default: the GitHub Pages site)
//   JOIN_URL / LANDING_URL    trip invite links: the app (/join?trip=…) and the product page
//   DRY_RUN=1                 log only
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { getAuth } from 'firebase-admin/auth';

const DRY = process.env.DRY_RUN === '1';
const APP_URL = process.env.APP_URL || 'https://expensetracker-in.web.app/';
const LATE_LIMIT = 3 * 3600e3;      // a reminder more than 3 h late is dropped, not sent stale
const ALERT_TYPES = new Set(['wrong_pins', 'locked_out', 'lock_off', 'pin_reset_started']);   // + new_device (see alerts)

const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!sa) { console.log('FIREBASE_SERVICE_ACCOUNT is not set — nothing to do.'); process.exit(0); }
initializeApp({ credential: cert(JSON.parse(sa)) });
const db = getFirestore();
const fcm = getMessaging();

const now = Date.now();
const stats = { plans: 0, reminders: 0, alerts: 0, emails: 0, dropped: 0, badTokens: 0 };

/* ── helpers ── */
const uidOf = (ref) => ref.parent.parent.id;
/* Only users/{uid}/{collection}/{id}. A collection-group query also finds deeper
   paths (users/eve/x/victim/push_plan/…), which would read as someone else's
   account, and closed accounts' archives (deleted_accounts/**). */
const ownDocs = (docs) => docs.filter((d) => { const p = d.ref.path.split('/'); return p.length === 4 && p[0] === 'users'; });

async function tokensFor(uid, pick) {
  const snap = await db.collection('users').doc(uid).collection('push_tokens').get();
  return snap.docs.map((d) => ({ id: d.id, ref: d.ref, ...d.data() })).filter((t) => t.token && pick(t));
}

/** Send one message to several tokens; forget tokens that are gone. */
async function push(tokens, { title, body, route, tag, type }) {
  if (!tokens.length) return 0;
  const data = { title, body, route: route ?? 'today', tag: tag ?? type ?? 'et', type: type ?? 'reminder' };
  if (DRY) { console.log('[dry] push', tokens.length, data); return tokens.length; }
  const res = await fcm.sendEach(tokens.map((t) => (t.platform === 'android'
    ? { token: t.token, notification: { title, body }, data, android: { priority: 'high', notification: { channelId: type === 'security' ? 'security' : 'reminders_alert', tag: data.tag } } }
    : { token: t.token, data, webpush: { headers: { Urgency: 'high', TTL: '3600' } } })));
  await Promise.all(res.responses.map((r, i) => {
    const code = r.error?.code ?? '';
    if (/registration-token-not-registered|invalid-registration-token/.test(code)) {   // not invalid-argument: that is a payload problem, the token is fine
      stats.badTokens++;
      return tokens[i].ref.delete().catch(() => {});
    }
    return null;
  }));
  return res.successCount;
}

/* ── 1. Website reminders ── */
async function reminders() {
  let docs;
  try {
    docs = (await db.collectionGroup('push_plan').where('nextAt', '<=', now).get()).docs;
  } catch (err) {
    // The collection-group index isn't deployed yet (firestore.indexes.json): read them all
    console.warn('push_plan query needs its index; scanning instead:', err.message);
    docs = (await db.collectionGroup('push_plan').get()).docs.filter((d) => (d.data().nextAt ?? Infinity) <= now);
  }
  for (const doc of ownDocs(docs)) {
    // One account's bad plan must not stop everyone else's reminders
    try { await sendPlan(doc); }
    catch (err) { stats.badPlans = (stats.badPlans ?? 0) + 1; console.error('plan failed', uidOf(doc.ref), err.message); }
  }
}
async function sendPlan(doc) {
  stats.plans++;
  const plan = doc.data();
  const uid = uidOf(doc.ref);
  // Written by the apps, so checked here: push data must be strings
  const items = (Array.isArray(plan.items) ? plan.items : [])
    .filter((i) => i && Number.isFinite(i.at) && typeof i.title === 'string')
    .map((i) => ({ ...i, body: String(i.body ?? ''), route: String(i.route ?? 'today'), type: String(i.type ?? 'reminder') }));
  const sentUpTo = plan.sentUpTo ?? now - LATE_LIMIT;
  const due = items.filter((i) => i.at > sentUpTo && i.at <= now);
  const fresh = due.filter((i) => now - i.at <= LATE_LIMIT);
  stats.dropped += due.length - fresh.length;
  if (fresh.length) {
    const tokens = await tokensFor(uid, (t) => t.platform === 'web' && t.reminders);
    for (const item of fresh) stats.reminders += await push(tokens, { ...item, tag: `reminder-${item.type}` });
  }
  const later = items.filter((i) => i.at > now).map((i) => i.at);
  if (!DRY) await doc.ref.update({ sentUpTo: now, nextAt: later.length ? Math.min(...later) : 8.64e15 });
}

/* ── 2. Security alerts ──
   At most one email (and one push) per real event, ever:
   • an event is claimed ("sending") in a transaction before anything is
     sent, so a crash, timeout or overlapping run can't send it twice
   • answered already in the app ("It was me", Lock, Sign out) → not sent
   • one incident, one email: "5 wrong PINs" followed by "locked" — and the
     PIN reset that follows a lockout — go out as a single email
   • no more than one email of a kind per account per hour
   • a send that fails is retried on the next runs, three times at most */
const STALE_AFTER = 72 * 3600e3;    // GitHub can pause schedules; older than this isn't news
const INCIDENT_MS = 2 * 3600e3;
const MAIL_GAP_MS = 3600e3;
let mailer = null;
async function mail(to, { subject, text, html, id }) {
  if (!process.env.SMTP_URL || !to) return false;
  if (DRY) { console.log('[dry] mail', to, subject); return true; }
  if (!mailer) {
    const { default: nodemailer } = await import('nodemailer');
    // Short timeouts: a send must never outlive the 5-minute job (and be resent)
    const url = new URL(process.env.SMTP_URL);
    url.searchParams.set('connectionTimeout', '10000');
    url.searchParams.set('greetingTimeout', '10000');
    url.searchParams.set('socketTimeout', '20000');
    mailer = nodemailer.createTransport(url.toString());
  }
  await mailer.sendMail({ from: process.env.MAIL_FROM || 'Expense Tracker', to, subject, text, html, messageId: `<${id}@expensetracker.app>` });
  return true;
}

function describe(e) {
  switch (e.type) {
    case 'wrong_pins': return { title: `${e.count ?? 'Several'} wrong PINs on ${e.device}`, body: 'Someone may be trying to open your Expense Tracker on that device.', act: 'If it wasn’t you, lock or sign out that device from Profile → Security.' };
    case 'locked_out': return { title: `Expense Tracker locked on ${e.device}`, body: 'Too many wrong PINs — it now needs your account sign-in to open.', act: 'If it wasn’t you, sign that device out from Profile → Security and change your password.' };
    case 'lock_off': return { title: 'App lock was turned off', body: `On ${e.device}.`, act: 'If it wasn’t you, turn it back on in Profile → Security and change your PIN.' };
    case 'pin_reset_started': return { title: 'Your app lock PIN is being reset', body: `Someone signed in again on ${e.device} to choose a new PIN.`, act: 'If it wasn’t you, change your account password.' };
    case 'new_device': return { title: 'New sign-in to your Expense Tracker', body: `${e.device ?? 'A new device'} signed in to your account for the first time.`, act: 'If it wasn’t you, sign it out from Profile → Security and change your password.' };
    default: return null;
  }
}
const ALERT_EMAIL_TYPES = new Set([...ALERT_TYPES, 'new_device']);

/* Email look (4.1): the app's colourless Liquid Glass, as far as email clients
   allow — Apple grey page, one white rounded card with a hairline, the app icon,
   SF / system type, graphite text, black capsule buttons. No purple. */
const MAIL_ICON = new URL('icon-192.png', APP_URL).href;
const MAIL_FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const mailButton = (href, label, big = false) =>
  `<a href="${href}" style="display:inline-block;background:#0A0A0C;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:${big ? 16 : 15}px;padding:${big ? '14px 30px' : '12px 24px'};border-radius:999px">${label}</a>`;
const mailHead = (label) =>
  `<table role="presentation" cellspacing="0" cellpadding="0"><tr><td><img src="${MAIL_ICON}" width="40" height="40" alt="Expense Tracker" style="display:block;border:0;border-radius:10px"></td><td style="padding-left:12px;font-size:13px;font-weight:600;color:#6C6C70">${label}</td></tr></table>`;

function emailOf(text, e, extra, tz) {
  const when = new Date(e.at).toLocaleString('en-IN', { timeZone: tz || 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  const lines = [text.body, ...extra, '', `When: ${when}`, `Device: ${e.device ?? 'unknown'}`, '', text.act, 'If this was you, there’s nothing to do.', '', `Open Expense Tracker: ${APP_URL}`];
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const html = `<!doctype html><html><body style="margin:0;background:#F2F2F7;padding:24px 12px;font-family:${MAIL_FONT};color:#0A0A0C">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5EA;border-radius:24px">
<tr><td style="padding:24px 26px 26px">
  ${mailHead('Expense Tracker · Security')}
  <h1 style="font-size:22px;font-weight:700;letter-spacing:-.01em;margin:18px 0 10px">${esc(text.title)}</h1>
  <p style="font-size:15px;line-height:1.55;margin:0 0 6px;color:#1C1C1E">${esc(text.body)}</p>
  ${extra.map((x) => `<p style="font-size:15px;line-height:1.55;margin:0 0 6px;color:#1C1C1E">${esc(x)}</p>`).join('')}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F2F2F7;border-radius:14px;margin:16px 0;font-size:14px">
    <tr><td style="padding:12px 14px 4px;color:#6C6C70;width:70px">When</td><td style="padding:12px 14px 4px">${esc(when)}</td></tr>
    <tr><td style="padding:4px 14px 12px;color:#6C6C70">Device</td><td style="padding:4px 14px 12px">${esc(e.device ?? 'unknown')}</td></tr>
  </table>
  <p style="font-size:14px;line-height:1.5;margin:0 0 4px"><b>${esc(text.act)}</b></p>
  <p style="font-size:14px;color:#6C6C70;margin:0 0 22px">If this was you, there’s nothing to do.</p>
  ${mailButton(esc(APP_URL), 'Open Expense Tracker')}
</td></tr></table>
<p style="max-width:520px;margin:14px auto 0;font-size:12px;color:#8E8E93;text-align:center">Security emails are sent once per event, at most once an hour of each kind.</p>
</body></html>`;
  return { subject: `Expense Tracker: ${text.title}`, text: lines.join('\n'), html };
}

/** Claim the event for this run; false if another run (or an earlier one) has it. */
async function claim(ref, field = 'notified') {
  return db.runTransaction(async (tx) => {
    const cur = await tx.get(ref);
    if (!cur.exists || cur.data()[field] !== false) return false;
    tx.update(ref, { [field]: 'sending', claimedAt: FieldValue.serverTimestamp() });
    return true;
  });
}

async function alerts() {
  let docs;
  try {
    docs = (await db.collectionGroup('security_events').where('notified', '==', false).get()).docs;
  } catch (err) {
    console.warn('security_events query needs its index; scanning instead:', err.message);
    docs = (await db.collectionGroup('security_events').get()).docs.filter((d) => d.data().notified === false);
  }
  // Per account, oldest first, so an incident is seen whole
  const byUid = new Map();
  ownDocs(docs).forEach((d) => { const uid = uidOf(d.ref); byUid.set(uid, [...(byUid.get(uid) ?? []), d]); });
  for (const [uid, list] of byUid) {
    list.sort((a, b) => (a.data().at ?? 0) - (b.data().at ?? 0));
    const events = list.map((d) => ({ ref: d.ref, id: d.id, ...d.data() }));
    const lockouts = events.filter((e) => e.type === 'locked_out');
    const metaRef = db.collection('users').doc(uid).collection('security').doc('notifier');
    let meta = {};
    try { meta = (await metaRef.get()).data() ?? {}; } catch { /* first time */ }
    let tz = null;
    try { tz = (await db.collection('users').doc(uid).collection('push_plan').doc('current').get()).data()?.tz ?? null; } catch { /* none */ }
    let email;
    for (const e of events) {
      const done = (fields) => (DRY ? null : e.ref.update(fields).catch(() => {}));
      try {
        const text = ALERT_EMAIL_TYPES.has(e.type) ? describe(e) : null;
        if (!text) { await done({ notified: true, notifiedAt: FieldValue.serverTimestamp(), skipped: 'not-emailed' }); continue; }
        if (now - (e.at ?? 0) > STALE_AFTER) { await done({ notified: 'stale' }); console.warn('dropped stale', e.id); continue; }
        if (e.dismissedAt) { await done({ notified: true, notifiedAt: FieldValue.serverTimestamp(), skipped: 'answered-in-app' }); continue; }
        // Part of a lockout in this batch: that email tells the whole story
        const lockout = e.type !== 'locked_out' && lockouts.find((l) => l.device === e.device && Math.abs((l.at ?? 0) - (e.at ?? 0)) < INCIDENT_MS);
        if (lockout && ['wrong_pins', 'pin_reset_started'].includes(e.type)) { await done({ notified: true, notifiedAt: FieldValue.serverTimestamp(), skipped: `merged:${lockout.id}` }); continue; }
        if (now - (meta.lastMail?.[e.type] ?? 0) < MAIL_GAP_MS) { await done({ notified: true, notifiedAt: FieldValue.serverTimestamp(), skipped: 'rate-limited' }); continue; }
        if (!DRY && !(await claim(e.ref))) continue;

        const extra = [];
        if (e.type === 'locked_out') {
          const reset = events.find((x) => x.type === 'pin_reset_started' && x.device === e.device && (x.at ?? 0) >= (e.at ?? 0) && x.at - e.at < INCIDENT_MS);
          if (reset) extra.push('Then someone signed in again on that device to choose a new PIN.');
        }
        if (!e.pushedAt) {
          const tokens = await tokensFor(uid, (t) => t.security !== false && t.id !== e.deviceId);
          stats.alerts += await push(tokens, { title: text.title, body: `${text.body} ${text.act}`, route: 'profile', type: 'security', tag: `security-${e.id}` });
          if (!DRY) await e.ref.update({ pushedAt: FieldValue.serverTimestamp() });
        }
        if (email === undefined) { try { email = (await getAuth().getUser(uid)).email ?? null; } catch { email = null; } }
        try {
          if (await mail(email, { ...emailOf(text, e, extra, tz), id: `${uid}-${e.id}` })) {
            stats.emails++;
            meta = { ...meta, lastMail: { ...(meta.lastMail ?? {}), [e.type]: now } };
            if (!DRY) await metaRef.set({ lastMail: { [e.type]: now } }, { merge: true });
          }
          await done({ notified: true, notifiedAt: FieldValue.serverTimestamp() });
        } catch (err) {
          const attempts = (e.attempts ?? 0) + 1;
          console.error('mail failed', e.id, err.message);
          await done({ notified: attempts >= 3 ? 'failed' : false, attempts, lastError: String(err.message).slice(0, 300) });
        }
      } catch (err) {
        console.error('alert failed', e.id, err.message);   // the next event still goes
      }
    }
  }
}

/* ── 3. Trip invites by email ──
   users/{uid}/outbox/{id} { type: 'trip_invite', to, tripId, fromName } —
   written by the app's invite window. One email each (claimed first, like
   alerts), at most 20 a day per account, and only for a trip that account
   organises. */
const INVITES_PER_DAY = 20;
const JOIN_BASE = process.env.JOIN_URL || `${APP_URL.replace(/\/?$/, '/')}join`;   // /join?trip=<id> opens the Android app when installed
const LANDING_URL = process.env.LANDING_URL || 'https://thrishankkuntimaddi.github.io/ExpenseTracker/';

function inviteEmail({ fromName, trip, link }) {
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const who = fromName || trip.ownerName || 'A friend';
  const fmt = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const dates = trip.startDate ? `${fmt(trip.startDate)}${trip.endDate ? ` – ${fmt(trip.endDate)}` : ''}` : '';
  const meta = [dates, trip.people ? `${trip.people} people` : ''].filter(Boolean).join(' · ');
  const subject = `${who} invited you to “${trip.name}” on Expense Tracker`;
  const text = [
    `${who} invited you to the trip “${trip.name}”${meta ? ` (${meta})` : ''} on Expense Tracker.`,
    '', 'Everyone adds what they spend — fuel, food, tolls — and sees who owes whom, live. No maths at the end.',
    '', `Join the trip: ${link}`, 'Sign in, or create a free account in a few seconds — then pick your name on the trip.',
    '', `Get Expense Tracker (web, Android, Mac, Windows, Linux): ${LANDING_URL}`,
  ].join('\n');
  const feature = (icon, title, body) => `<td style="width:33%;padding:8px;vertical-align:top"><div style="font-size:22px">${icon}</div><div style="font-weight:700;font-size:13px;margin:6px 0 2px;color:#0A0A0C">${title}</div><div style="font-size:12px;color:#6C6C70;line-height:1.45">${body}</div></td>`;
  const html = `<!doctype html><html><body style="margin:0;background:#F2F2F7;padding:24px 12px;font-family:${MAIL_FONT};color:#0A0A0C">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5EA;border-radius:24px;overflow:hidden">
<tr><td style="padding:24px 26px 4px">
  ${mailHead('Expense Tracker · Trip invite')}
  <div style="font-size:24px;font-weight:700;letter-spacing:-.015em;margin-top:18px;line-height:1.25">${esc(who)} invited you to join</div>
</td></tr>
<tr><td style="padding:16px 26px 6px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F2F2F7;border-radius:18px"><tr>
    <td style="width:52px;padding:14px 0 14px 14px"><div style="width:44px;height:44px;border-radius:13px;background:#D9F2F6;font-size:22px;line-height:44px;text-align:center">✈️</div></td>
    <td style="padding:14px"><div style="font-size:18px;font-weight:700;color:#0A0A0C">${esc(trip.name)}</div>${meta ? `<div style="font-size:13px;color:#6C6C70;margin-top:3px">${esc(meta)}</div>` : ''}</td>
  </tr></table>
  <p style="font-size:15px;line-height:1.55;color:#1C1C1E;margin:18px 0 6px">Add what you spend on the trip — fuel, food, tolls, tickets — and everyone sees who owes whom, live. When it ends, one tap shows the simplest way to settle up.</p>
  <div style="text-align:center;margin:22px 0 8px">${mailButton(esc(link), `Join “${esc(trip.name)}”`, true)}</div>
  <p style="font-size:12.5px;color:#8E8E93;text-align:center;margin:0 0 22px">Sign in, or create a free account in a few seconds — then pick your name.</p>
</td></tr>
<tr><td style="background:#F9F9FB;padding:18px 18px 8px;border-top:1px solid #E5E5EA">
  <div style="font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8E8E93;padding:0 8px">More than trips</div>
  <table role="presentation" width="100%"><tr>
    ${feature('🎯', 'Budgets that pace you', 'A daily “safe to spend” and a projected month end.')}
    ${feature('🧾', 'Bills that remind you', 'Rent, EMIs and SIPs on schedule — never missed.')}
    ${feature('🔒', 'Private by design', 'App lock, encrypted backups in your own Drive.')}
  </tr></table>
  <div style="text-align:center;padding:10px 0 16px"><a href="${esc(LANDING_URL)}" style="font-size:13px;font-weight:700;color:#0A0A0C;text-decoration:underline">Get the app — web, Android, Mac, Windows, Linux →</a></div>
</td></tr>
</table>
<p style="max-width:520px;margin:14px auto 0;font-size:11px;color:#8E8E93;text-align:center;line-height:1.5">You got this because ${esc(who)} entered your address to invite you to a trip. No account was created for you, and you won’t get more emails unless you’re invited again.</p>
</body></html>`;
  return { subject, text, html };
}

async function invites() {
  let docs;
  try {
    docs = (await db.collectionGroup('outbox').where('sent', '==', false).get()).docs;
  } catch (err) {
    console.warn('outbox query needs its index; scanning instead:', err.message);
    docs = (await db.collectionGroup('outbox').get()).docs.filter((d) => d.data().sent === false);
  }
  const today = new Date().toISOString().slice(0, 10);
  const counts = new Map();
  for (const d of ownDocs(docs)) {
    const m = d.data();
    const uid = uidOf(d.ref);
    const done = (fields) => (DRY ? null : d.ref.update(fields).catch(() => {}));
    try {
      if (m.type !== 'trip_invite' || !m.to || !m.tripId) { await done({ sent: 'invalid' }); continue; }
      if (now - (m.at ?? 0) > STALE_AFTER) { await done({ sent: 'stale' }); continue; }
      const metaRef = db.collection('users').doc(uid).collection('security').doc('notifier');
      if (!counts.has(uid)) { const meta = (await metaRef.get()).data() ?? {}; counts.set(uid, meta.invites?.day === today ? meta.invites.count : 0); }
      if (counts.get(uid) >= INVITES_PER_DAY) { await done({ sent: 'limit' }); continue; }
      const trip = (await db.collection('trip_invites').doc(m.tripId).get()).data();
      const shared = (await db.collection('shared_trips').doc(m.tripId).get()).data();
      if (!trip || !shared || shared.ownerUid !== uid) { await done({ sent: 'not-yours' }); continue; }
      if (!DRY && !(await claim(d.ref, 'sent'))) continue;
      const link = `${JOIN_BASE}${JOIN_BASE.includes('?') ? '&' : '?'}trip=${m.tripId}`;
      try {
        if (await mail(m.to, { ...inviteEmail({ fromName: m.fromName, trip, link }), id: `${uid}-${d.id}` })) stats.invites = (stats.invites ?? 0) + 1;
        counts.set(uid, counts.get(uid) + 1);
        if (!DRY) await metaRef.set({ invites: { day: today, count: counts.get(uid) } }, { merge: true });
        await done({ sent: true, sentAt: FieldValue.serverTimestamp() });
      } catch (err) {
        const attempts = (m.attempts ?? 0) + 1;
        console.error('invite failed', d.id, err.message);
        await done({ sent: attempts >= 3 ? 'failed' : false, attempts, lastError: String(err.message).slice(0, 300) });
      }
    } catch (err) {
      console.error('invite failed', d.id, err.message);
    }
  }
}

/* ── The full account list (once a day) ──
   The apps write user_activity/{uid} themselves, so an account that signed
   up and never came back to an up-to-date app has none and the owner can't
   see it. Give those one from the sign-in records. Only the fields the apps
   write (firestore.rules checks the whole record on their next write), and
   never over a record an app already wrote. */
const ROSTER_EVERY = 24 * 3600e3;
async function roster() {
  const metaRef = db.collection('notifier_meta').doc('roster');
  const last = (await metaRef.get()).data()?.at ?? 0;
  if (now - last < ROSTER_EVERY) return;
  const have = new Set((await db.collection('user_activity').select().get()).docs.map((d) => d.id));
  const missing = [];
  let accounts = 0, pageToken;
  do {
    const page = await getAuth().listUsers(1000, pageToken);
    accounts += page.users.length;
    page.users.filter((u) => !have.has(u.uid)).forEach((u) => missing.push(u));
    pageToken = page.pageToken;
  } while (pageToken);
  const ms = (v) => Date.parse(v ?? '') || null;
  for (let i = 0; i < missing.length && !DRY; i += 400) {
    const batch = db.batch();
    missing.slice(i, i + 400).forEach((u) => {
      const created = ms(u.metadata.creationTime);
      batch.create(db.collection('user_activity').doc(u.uid), {
        email: String(u.email ?? '').slice(0, 200),
        name: String(u.displayName ?? '').slice(0, 120),
        createdAt: created,
        lastOpenedAt: ms(u.metadata.lastRefreshTime) ?? ms(u.metadata.lastSignInTime) ?? created ?? 0,
      });
    });
    // create() refuses a record an app wrote in the meantime — then nothing in this batch lands; the next day retries
    await batch.commit().catch((err) => console.warn('roster batch skipped:', err.message));
  }
  if (!DRY) await metaRef.set({ at: now, accounts, added: missing.length });
  stats.accounts = accounts; stats.rosterAdded = missing.length;
}

/* ── Closing and restoring accounts (asked for in Admin sees) ──
   account_admin/{uid}.state, written by the owner's verified account:
     delete_requested  → the data moves to deleted_accounts/{uid} (same
                         layout), then sign-in is switched off. Only for an
                         account quiet for INACTIVE_DAYS, never the owner's.
     restore_requested → the data moves back and sign-in is switched on.
     purge_requested   → the archive and the sign-in account go for good.
   Archives older than KEEP_DAYS are purged on their own. Each step reports
   back on the same doc (state, doneAt, error), which the admin screen shows. */
const INACTIVE_DAYS = 25;
const KEEP_DAYS = 90;
const OWNER_EMAILS = ['thrishankkuntimaddi@gmail.com'];   // keep in step with src/config/admin.js
const DAY_MS = 86400e3;

/** Run `fn` over `list`, at most `n` at a time. */
async function pool(list, n, fn) {
  let i = 0;
  const workers = Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; await fn(list[k], k); } });
  await Promise.all(workers);
}

/** Copy every document under `src` (and the doc itself) to the same paths under `dst`.
    One query per collection and the documents' own sub-collections looked up
    40 at a time — copying one document after another took longer than the
    whole job may run for an account with a few thousand entries (4.6.0). */
async function copyTree(src, dst, writer) {
  let n = 0;
  const snap = await src.get();
  if (snap.exists) { writer.set(dst, snap.data()); n += 1; }
  for (const col of await src.listCollections()) {
    const docs = (await col.get()).docs;
    docs.forEach((d) => { writer.set(dst.collection(col.id).doc(d.id), d.data()); });
    n += docs.length;
    await pool(docs, 40, async (d) => {
      // Rare (entries have no sub-collections): copy the document's own tree; it was counted above
      if ((await d.ref.listCollections()).length) n += await copyTree(d.ref, dst.collection(col.id).doc(d.id), writer) - 1;
    });
  }
  return n;
}

/** copyTree, then make sure every write landed. BulkWriter's close() resolves even
    when writes failed, and the callers delete the source next — so a failure has
    to stop them. The request stays open and the next run tries again. */
async function copyAll(src, dst) {
  const w = db.bulkWriter();
  const lost = [];
  w.onWriteError((err) => {
    if (err.failedAttempts < 5) return true;
    lost.push(err.documentRef.path);
    return false;
  });
  const n = await copyTree(src, dst, w);
  await w.close();
  if (lost.length) throw new Error(`${lost.length} of ${n} documents could not be copied — nothing was deleted`);
  return n;
}

/** Anything stored under this document (itself or any collection below it)? */
async function hasData(ref) {
  if ((await ref.get()).exists) return true;
  return (await ref.listCollections()).length > 0;
}

/** What an account leaves outside users/{uid}: shared trips and budgets, invite code, referral. */
async function removeEverywhere(uid) {
  const trips = await db.collection('shared_trips').where('memberUids', 'array-contains', uid).get();
  for (const d of trips.docs) {
    const t = d.data();
    if (t.ownerUid === uid) {
      await db.recursiveDelete(d.ref);
      await db.collection('trip_invites').doc(d.id).delete().catch(() => {});
    } else {
      const memberId = t.uidMember?.[uid];
      await d.ref.update({
        memberUids: FieldValue.arrayRemove(uid),
        [`uidMember.${uid}`]: FieldValue.delete(),
        [`people.${uid}`]: FieldValue.delete(),
        removedUids: FieldValue.arrayUnion(uid),
        ...(memberId ? { retiredMembers: FieldValue.arrayUnion(memberId) } : {}),
      });
    }
  }
  // Shared budgets: delete the ones they made; leave the others (their totals go too)
  const budgets = await db.collection('shared_budgets').where('memberUids', 'array-contains', uid).get();
  for (const d of budgets.docs) {
    if (d.data().ownerUid === uid) { await db.recursiveDelete(d.ref); continue; }
    const mine = await d.ref.collection('spend').where('uid', '==', uid).get();
    await Promise.all(mine.docs.map((s) => s.ref.delete()));
    await d.ref.update({ memberUids: FieldValue.arrayRemove(uid), [`people.${uid}`]: FieldValue.delete() });
  }
  const codes = await db.collection('referral_codes').where('uid', '==', uid).get();
  await Promise.all(codes.docs.map((c) => c.ref.delete()));
  await db.collection('referrals').doc(uid).delete().catch(() => {});
}

async function accounts() {
  const reqs = (await db.collection('account_admin').get()).docs;
  for (const d of reqs) {
    const uid = d.id, r = d.data();
    const live = db.collection('users').doc(uid), archive = db.collection('deleted_accounts').doc(uid);
    const report = (fields) => (DRY ? console.log('account', uid, fields) : d.ref.set({ ...fields, doneAt: Date.now() }, { merge: true }));
    try {
      const expired = r.state === 'deleted' && r.purgeAfter && r.purgeAfter < now;
      if (r.state === 'delete_requested') {
        const user = await getAuth().getUser(uid).catch(() => null);
        const act = (await db.collection('user_activity').doc(uid).get()).data() ?? {};
        const seen = Math.max(Number(act.lastOpenedAt) || 0, Date.parse(user?.metadata?.lastRefreshTime ?? '') || 0, Date.parse(user?.metadata?.lastSignInTime ?? '') || 0);
        if (user?.email && OWNER_EMAILS.includes(user.email.toLowerCase())) { await report({ state: 'refused', error: 'This is the owner’s account.' }); continue; }
        if (!r.force && now - seen < INACTIVE_DAYS * DAY_MS) { await report({ state: 'refused', error: `Used ${Math.floor((now - seen) / DAY_MS)} days ago — only accounts quiet for ${INACTIVE_DAYS}+ days can be closed.` }); continue; }
        if (DRY) { console.log('would close', uid); continue; }
        console.log('closing', uid);
        await d.ref.set({ startedAt: Date.now() }, { merge: true });
        const copied = await copyAll(live, archive);
        await db.recursiveDelete(live);
        if (user) { await getAuth().updateUser(uid, { disabled: true }); await getAuth().revokeRefreshTokens(uid); }
        await report({ state: 'deleted', deletedAt: now, purgeAfter: now + KEEP_DAYS * DAY_MS, docs: copied, error: null });
        stats.closed = (stats.closed ?? 0) + 1;
      } else if (r.state === 'self_delete_requested') {
        // The person asked (in the app) and couldn't finish: remove it all for good
        const user = await getAuth().getUser(uid).catch(() => null);
        if (user?.email && OWNER_EMAILS.includes(user.email.toLowerCase())) { await report({ state: 'refused', error: 'This is the owner’s account.' }); continue; }
        if (DRY) { console.log('would delete (asked by the person)', uid); continue; }
        await removeEverywhere(uid);
        await db.recursiveDelete(live);
        await db.recursiveDelete(archive).catch(() => {});
        await getAuth().deleteUser(uid).catch((err) => { if (err.code !== 'auth/user-not-found') throw err; });
        await db.collection('user_activity').doc(uid).delete().catch(() => {});
        await report({ state: 'purged', purgedAt: now, by: 'user', error: null });
        stats.selfDeleted = (stats.selfDeleted ?? 0) + 1;
      } else if (r.state === 'restore_requested') {
        const user = await getAuth().getUser(uid).catch(() => null);
        // Only a closed account: sign-in off, or data waiting in the archive
        if (!(user?.disabled || await hasData(archive))) { await report({ state: 'refused', error: 'Not closed — nothing to restore.' }); continue; }
        if (DRY) { console.log('would restore', uid); continue; }
        console.log('restoring', uid);
        await d.ref.set({ startedAt: Date.now() }, { merge: true });
        const copied = await copyAll(archive, live);
        await db.recursiveDelete(archive);
        await getAuth().updateUser(uid, { disabled: false }).catch((err) => { if (err.code !== 'auth/user-not-found') throw err; });
        await report({ state: 'active', restoredAt: now, docs: copied, purgeAfter: null, error: null });
        stats.restored = (stats.restored ?? 0) + 1;
      } else if (r.state === 'purge_requested' || expired) {
        const user = await getAuth().getUser(uid).catch(() => null);
        // Only a closed account: sign-in already off and nothing left in the live data
        if ((user && !user.disabled) || await hasData(live)) { await report({ state: 'refused', error: 'Not closed — close the account first.' }); continue; }
        if (DRY) { console.log('would purge', uid); continue; }
        await db.recursiveDelete(archive);
        await getAuth().deleteUser(uid).catch((err) => { if (err.code !== 'auth/user-not-found') throw err; });
        await db.collection('user_activity').doc(uid).delete().catch(() => {});
        await report({ state: 'purged', purgedAt: now, error: null });
        stats.purged = (stats.purged ?? 0) + 1;
      }
    } catch (err) {
      console.error('account step failed', uid, err.message);
      await report({ error: String(err.message).slice(0, 300) }).catch(() => {});
    }
  }
}

/* ── Feedback & problems → the owner ──
   feedback/{id} { kind, text, email, name, page, platform, version, device }
   written by the apps (Help → Report a problem / Share an idea, crashes, an
   account deletion the app couldn't finish). Each new one is pushed to the
   owner's devices and mailed to the owner — at most 20 a run; the rest wait. */
const FEEDBACK_LABEL = { bug: 'Problem report', idea: 'New idea', question: 'Question', crash: 'App crash', deletion: 'Account deletion', other: 'Feedback' };
let ownerCache;
async function owners() {
  if (ownerCache) return ownerCache;
  ownerCache = [];
  for (const email of OWNER_EMAILS) {
    try { const u = await getAuth().getUserByEmail(email); ownerCache.push({ uid: u.uid, email }); } catch { ownerCache.push({ uid: null, email }); }
  }
  return ownerCache;
}
async function feedbackAlerts() {
  let docs;
  try { docs = (await db.collection('feedback').where('notified', '==', false).limit(20).get()).docs; }
  catch (err) { console.warn('feedback query failed:', err.message); return; }
  if (!docs.length) return;
  const to = await owners();
  for (const d of docs) {
    const f = d.data();
    if (!DRY && !(await claim(d.ref))) continue;
    const label = FEEDBACK_LABEL[f.kind] ?? 'Feedback';
    const who = f.name || f.email || 'Someone';
    const title = `${label} from ${who}`;
    const body = String(f.text ?? '').slice(0, 180);
    try {
      for (const o of to) {
        if (o.uid) stats.feedbackPushes = (stats.feedbackPushes ?? 0) + await push(await tokensFor(o.uid, (t) => t.security !== false), { title, body, route: 'profile', type: 'security', tag: `feedback-${d.id}` });
        const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
        const facts = [['From', `${f.name ?? ''} <${f.email ?? ''}>`], ['Where', f.page || '—'], ['App', `${f.platform ?? ''} ${f.version ?? ''}`], ['Device', f.device ?? '—']];
        await mail(o.email, {
          id: `feedback-${d.id}`,
          subject: `Expense Tracker · ${title}`,
          text: [title, '', f.text ?? '', '', ...facts.map(([k, v]) => `${k}: ${v}`), '', `Answer it in Profile → Admin sees → Inbox: ${APP_URL}`].join('\n'),
          html: `<!doctype html><html><body style="margin:0;background:#F2F2F7;padding:24px 12px;font-family:${MAIL_FONT};color:#0A0A0C">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5EA;border-radius:24px"><tr><td style="padding:24px 26px 26px">
${mailHead('Expense Tracker · Admin sees')}
<h1 style="font-size:20px;font-weight:700;margin:18px 0 10px">${esc(title)}</h1>
<p style="font-size:15px;line-height:1.55;white-space:pre-wrap;margin:0 0 14px">${esc(f.text)}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F2F2F7;border-radius:14px;margin:0 0 18px;font-size:13px">${facts.map(([k, v]) => `<tr><td style="padding:6px 14px;color:#6C6C70;width:70px">${k}</td><td style="padding:6px 14px">${esc(v)}</td></tr>`).join('')}</table>
${mailButton(esc(APP_URL), 'Open the Inbox')}
</td></tr></table></body></html>`,
        }).catch((err) => console.warn('feedback mail failed', err.message));
      }
      if (!DRY) await d.ref.update({ notified: true });
      stats.feedback = (stats.feedback ?? 0) + 1;
    } catch (err) {
      console.error('feedback alert failed', d.id, err.message);
      if (!DRY) await d.ref.update({ notified: false }).catch(() => {});
    }
  }
}

/* ── System health for Profile → Admin sees → Health ──
   system_health/notifier: this run — each job's time and error, the counts —
   plus the last 48 runs. system_health/usage: Firestore reads, writes and
   deletes per day for the last 7 days, from Cloud Monitoring (hourly; needs
   the "Monitoring Viewer" role on the service account — without it the
   Health tab says so and shows the rest). */
const PROJECT = JSON.parse(sa).project_id;
const USAGE_EVERY = 3600e3;
const METRICS = { reads: 'document/read_count', writes: 'document/write_count', deletes: 'document/delete_count' };

async function usage() {
  const ref = db.collection('system_health').doc('usage');
  const prev = (await ref.get()).data() ?? {};
  // Hourly — but after an error (the role was just added) try again on every run
  // (No billing account: asking again won't change the answer — once a day)
  const every = /billing/i.test(prev.error ?? '') ? 24 * USAGE_EVERY : USAGE_EVERY;
  if (now - (prev.at ?? 0) < every && (!prev.error || /billing/i.test(prev.error))) return;
  const { access_token: token } = await cert(JSON.parse(sa)).getAccessToken();
  // Days in Pacific time — that's when Firebase's free daily quota resets
  const end = new Date(now), start = new Date(now - 7 * 86400e3);
  const days = {};
  let error = null, detail = null;
  for (const [key, metric] of Object.entries(METRICS)) {
    const q = new URLSearchParams({
      filter: `metric.type="firestore.googleapis.com/${metric}"`,
      'interval.startTime': start.toISOString(), 'interval.endTime': end.toISOString(),
      'aggregation.alignmentPeriod': '3600s', 'aggregation.perSeriesAligner': 'ALIGN_SUM', 'aggregation.crossSeriesReducer': 'REDUCE_SUM',
    });
    const res = await fetch(`https://monitoring.googleapis.com/v3/projects/${PROJECT}/timeSeries?${q}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      // Say exactly what Google said: a missing role and a switched-off API both answer 403
      const why = await res.json().then((b) => b?.error?.message ?? '', () => '');
      const off = /has not been used|is disabled|SERVICE_DISABLED|Enable it by visiting/i.test(why);
      const billing = /requires billing/i.test(why);
      error = billing ? 'Usage counts need a billing account (Blaze plan) — the free Spark plan doesn’t give them to programs.'
        : off ? 'The Cloud Monitoring API is switched off for this project.'
        : res.status === 403 ? 'Give the service account the “Monitoring Viewer” role to see reads and writes.' : `Cloud Monitoring said ${res.status}`;
      console.warn('usage:', res.status, why.slice(0, 300));
      detail = `${res.status} · ${why.slice(0, 280)} · as ${JSON.parse(sa).client_email}`;
      break;
    }
    const body = await res.json();
    for (const series of body.timeSeries ?? []) {
      for (const pt of series.points ?? []) {
        const day = new Date(pt.interval.endTime).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
        days[day] = days[day] ?? { reads: 0, writes: 0, deletes: 0 };
        days[day][key] += Number(pt.value.int64Value ?? pt.value.doubleValue ?? 0);
      }
    }
  }
  if (!DRY) await ref.set({ at: now, error, detail, days: error ? {} : days, quota: { reads: 50000, writes: 20000, deletes: 20000 } });
  stats.usage = error ? 'unavailable' : Object.keys(days).length;
}

// Each part on its own: a failure in one (e.g. a quota error) must not stop
// the others, and none may run past its share of the job's time — a hang
// used to eat the whole run, so nothing was recorded and Admin sees kept
// saying "waiting for the server" (4.6.0). Every job logs when it starts.
const LIMITS = { reminders: 60e3, alerts: 90e3, invites: 60e3, roster: 90e3, accounts: 6 * 60e3, feedback: 60e3, usage: 45e3 };
const within = (name, p) => new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error(`timed out after ${Math.round(LIMITS[name] / 1000)} s`)), LIMITS[name]);
  p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
});
const healthRef = db.collection('system_health').doc('notifier');
if (!DRY) await healthRef.set({ running: { at: now, by: process.env.GITHUB_EVENT_NAME || 'local', runId: process.env.GITHUB_RUN_ID || null } }, { merge: true }).catch(() => {});
let failed = false;
const jobs = {};
for (const [name, run] of [['reminders', reminders], ['alerts', alerts], ['invites', invites], ['roster', roster], ['accounts', accounts], ['feedback', feedbackAlerts], ['usage', usage]]) {
  const t0 = Date.now();
  console.log(`▶ ${name}`);
  try { await within(name, run()); jobs[name] = { ok: true, ms: Date.now() - t0 }; console.log(`✓ ${name} ${Date.now() - t0} ms`); }
  catch (err) { failed = name !== 'usage' || failed; jobs[name] = { ok: false, ms: Date.now() - t0, error: String(err?.message ?? err).slice(0, 300) }; console.error(`✗ ${name} failed:`, err); }
}
console.log('done', JSON.stringify(stats));
if (!DRY) {
  try {
    const prev = (await healthRef.get()).data()?.history ?? [];
    const run = { at: now, ok: !failed, ms: Date.now() - now, errors: Object.entries(jobs).filter(([, j]) => !j.ok).map(([n]) => n), by: process.env.GITHUB_EVENT_NAME || 'local' };
    await healthRef.set({ ...run, jobs, stats, running: null, history: [run, ...prev].slice(0, 48) });
  } catch (err) { console.warn('health record failed:', err.message); }
}
// Leave now: an open connection (mail, gRPC) must not keep the job alive until GitHub cancels it
process.exit(failed ? 1 : 0);
