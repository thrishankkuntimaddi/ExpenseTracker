// ─── Shared budget (Budget page) ─────────────────────────────────
// One monthly limit for a couple or a family. Everyone's spending in the
// chosen categories adds up; each person's entries stay on their own phone —
// only "how much I spent this month" (and per category) is shared.
// Create one, invite with a link, join with a link; see who spent what,
// what's left, and where the month is heading.
import { useEffect, useMemo, useState } from 'react';
import { Users, Plus, Link2, Copy, Share2, Pencil, LogOut, Trash2, Check, Loader2, Lock } from 'lucide-react';
import ModalShell, { Field, PrimaryButton, GhostButton } from '../../components/ModalShell';
import { fieldStyle } from '../../components/formTokens';
import { SectionHeading, PrimaryPill, LinkButton } from '../../components/Page';
import { BudgetBar } from '../plan/components/BudgetStatusCard';
import { CategoryIcon } from '../../components/CategoryPicker';
import { CATEGORIES, categoryMeta } from '../../utils/categories';
import { formatMoney, getDisplayCurrency } from '../../utils/money';
import { subscribeToBudgetSpend, getSharedBudget } from '../../services/sharedBudgets';
import { combine, paceFor, parseBudgetInvite, budgetInviteMessage, MAX_MEMBERS } from '../../utils/sharedBudget';
import { budgetInviteLink, pendingBudgetInvite, clearPendingBudgetInvite } from './sharedInvite';
import { toKey } from '../../utils/recurring';
import { monthName } from '../../app/month';
import { useShell } from '../../app/shellContext';
import { t as tr } from '../../i18n';

const SPENDABLE = CATEGORIES.filter((c) => !['responsibility', 'other'].includes(c.key));

export default function SharedBudgetSection({ shared, monthKey }) {
  const [modal, setModal] = useState(null);   // { kind: 'create' } | { kind: 'edit', budget } | { kind: 'join', id? } | { kind: 'invite', budget }
  // Opened from an invite link: ask to join (once the list has loaded)
  // (read here, cleared when the question closes — an initializer must not clear it: React may run it twice)
  const [invited, setInvited] = useState(pendingBudgetInvite);
  const shown = modal ?? (invited && shared?.available && shared.loaded ? { kind: 'join', id: invited } : null);
  const close = () => { setModal(null); if (invited) { clearPendingBudgetInvite(); setInvited(null); } };

  if (!shared) return null;
  const { budgets } = shared;

  return (
    <>
      <SectionHeading id="budget-shared" title={tr('Shared budget')} hint={budgets.length ? tr('with your partner or family') : undefined}
        action={budgets.length > 0 && shared.available && <LinkButton id="shared-budget-join-link" onClick={() => setModal({ kind: 'join' })}>{tr('Join one')}</LinkButton>} />
      {!shared.available ? (
        <div className="card" style={{ padding: 16, fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.55 }}>
          {tr('A shared budget needs a free account — it adds up spending from everyone’s phones.')}
        </div>
      ) : budgets.length === 0 ? (
        <div className="card" id="shared-budget-empty" style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--savings-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={17} style={{ color: 'var(--savings)' }} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 750, color: 'var(--text)' }}>{tr('Budget together')}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3, lineHeight: 1.55 }}>
                {tr('One monthly limit for the home — groceries, bills, eating out. Everyone keeps adding on their own phone and you all see what’s left.')}
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                <Lock size={11} /> {tr('Only totals are shared — never your entries.')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
            <PrimaryPill id="shared-budget-create" Icon={Plus} onClick={() => setModal({ kind: 'create' })}>{tr('Start one')}</PrimaryPill>
            <PrimaryPill id="shared-budget-join" Icon={Link2} tone="savings" onClick={() => setModal({ kind: 'join' })}>{tr('Join with a link')}</PrimaryPill>
          </div>
        </div>
      ) : (
        budgets.map((b) => <BudgetCard key={b.id} budget={b} shared={shared} monthKey={monthKey} onModal={setModal} />)
      )}
      {budgets.length > 0 && shared.available && (
        <div style={{ marginTop: 8 }}>
          <LinkButton id="shared-budget-create-more" onClick={() => setModal({ kind: 'create' })}>{tr('Start another')}</LinkButton>
        </div>
      )}

      {(shown?.kind === 'create' || shown?.kind === 'edit') && (
        <EditModal budget={shown.budget} shared={shared} onClose={close}
          onCreated={(budget) => setModal({ kind: 'invite', budget })} />
      )}
      {shown?.kind === 'join' && <JoinModal initialId={shown.id} shared={shared} onClose={close} />}
      {shown?.kind === 'invite' && <InviteModal budget={shown.budget} onClose={close} />}
    </>
  );
}

function BudgetCard({ budget, shared, monthKey, onModal }) {
  const shell = useShell();
  const [spend, setSpend] = useState(null);
  const [confirm, setConfirm] = useState(null);   // 'leave' | 'delete'
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setSpend(null);
    return subscribeToBudgetSpend(budget.id, monthKey, setSpend);
  }, [budget.id, monthKey]);

  const c = useMemo(() => combine(budget, spend ?? [], shared.uid), [budget, spend, shared.uid]);
  const owner = budget.ownerUid === shared.uid;
  const cur = budget.currency || getDisplayCurrency();
  const money = (n) => formatMoney(n, cur);
  const todayKey = toKey(new Date());
  const pace = paceFor(c.spent, monthKey, todayKey, budget.currency);
  const [y, m] = monthKey.split('-').map(Number);
  const pacePct = pace ? (Number(todayKey.slice(8)) / new Date(y, m, 0).getDate()) * 100 : null;
  const color = c.over ? 'var(--expense)' : c.pct > 0.85 ? 'var(--waste)' : pace && c.limit && pace.projected > c.limit ? 'var(--lent)' : 'var(--income)';
  const counts = budget.categories?.length ? budget.categories.map((k) => categoryMeta(k).label).join(', ') : tr('All spending');

  async function act(kind) {
    setBusy(true);
    try {
      if (kind === 'leave') { await shared.leave(budget.id); shell?.toast(`${tr('You left')} ${budget.name}`); }
      else { await shared.remove(budget.id); shell?.toast(`${budget.name} ${tr('deleted')}`); }
    } catch {
      shell?.toast(tr('Couldn’t do that — check your connection and try again.'));
    } finally { setBusy(false); setConfirm(null); }
  }

  return (
    <div className="card shared-budget" id={`shared-budget-${budget.id}`} style={{ padding: 16, marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{budget.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {`${monthName(monthKey, { month: 'long' })} · ${counts}`}
          </div>
        </div>
        <button aria-label={tr('Invite')} title={tr('Invite')} onClick={() => onModal({ kind: 'invite', budget })} style={iconBtn}><Share2 size={14} /></button>
        {owner && <button aria-label={tr('Edit')} title={tr('Edit')} onClick={() => onModal({ kind: 'edit', budget })} style={iconBtn}><Pencil size={13} /></button>}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginTop: 14 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: c.over ? 'var(--expense)' : 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{spend == null ? '…' : money(Math.abs(c.left))}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.over ? tr('over the limit') : tr('left for everyone')}</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text)' }}>{money(c.spent)}</strong> {tr('of')} {money(c.limit)}
          {pace && c.limit > 0 && <div style={{ fontSize: 11, color: pace.projected > c.limit ? 'var(--lent)' : 'var(--text-muted)', marginTop: 2 }}>{`${tr('Heading for')} ${money(pace.projected)}`}</div>}
        </div>
      </div>
      <div style={{ marginTop: 10 }}><BudgetBar pct={c.pct * 100} pacePct={pacePct} color={color} /></div>

      {/* Who spent what */}
      <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
        {c.people.map((p) => (
          <div key={p.uid} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PersonDot person={p} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12.5 }}>
                <span style={{ fontWeight: 650, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.me ? `${p.name} (${tr('you')})` : p.name}</span>
                <span style={{ fontWeight: 700, color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{money(p.amount)}</span>
              </div>
              <div style={{ height: 4, borderRadius: 99, background: 'var(--surface2)', marginTop: 4, overflow: 'hidden' }}>
                <div style={{ width: `${Math.round(p.share * 100)}%`, height: '100%', borderRadius: 99, background: p.me ? 'var(--accent)' : 'var(--savings)' }} />
              </div>
            </div>
          </div>
        ))}
        {budget.memberUids?.length === 1 && (
          <button onClick={() => onModal({ kind: 'invite', budget })} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', border: '1px dashed var(--border-dark)', background: 'transparent', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 650, fontFamily: 'inherit', cursor: 'pointer' }}>
            <Plus size={13} /> {tr('Invite your partner or family')}
          </button>
        )}
      </div>

      {/* Where it went */}
      {c.cats.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
          {c.cats.slice(0, 6).map((k) => (
            <span key={k.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 9px', background: 'var(--surface2)', fontSize: 11, color: 'var(--text-secondary)' }}>
              <CategoryIcon category={k.key} size={11} /> {categoryMeta(k.key).label} <strong style={{ color: 'var(--text)' }}>{money(k.amount)}</strong>
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
        {confirm ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <span>{confirm === 'leave' ? tr('Leave this budget? Your totals are taken off.') : tr('Delete it for everyone?')}</span>
            <button onClick={() => setConfirm(null)} style={textBtn}>{tr('Cancel')}</button>
            <button id={`shared-budget-confirm-${budget.id}`} disabled={busy} onClick={() => act(confirm)} style={{ ...textBtn, color: 'var(--expense)' }}>{busy ? <Loader2 size={12} className="spin" /> : confirm === 'leave' ? tr('Leave') : tr('Delete')}</button>
          </div>
        ) : owner ? (
          <button onClick={() => setConfirm('delete')} style={{ ...textBtn, color: 'var(--text-muted)' }}><Trash2 size={12} /> {tr('Delete')}</button>
        ) : (
          <button onClick={() => setConfirm('leave')} style={{ ...textBtn, color: 'var(--text-muted)' }}><LogOut size={12} /> {tr('Leave')}</button>
        )}
      </div>
    </div>
  );
}

function PersonDot({ person }) {
  const [broken, setBroken] = useState(false);
  const initials = person.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, overflow: 'hidden', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: person.me ? 'var(--accent)' : 'var(--savings)', color: '#fff', fontSize: 11, fontWeight: 700 }}>
      {person.photo && !broken
        ? <img src={person.photo} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : initials}
    </span>
  );
}

function EditModal({ budget, shared, onClose, onCreated }) {
  const shell = useShell();
  const [name, setName] = useState(budget?.name ?? tr('Home'));
  const [limit, setLimit] = useState(budget?.limit != null ? String(budget.limit) : '');
  const [cats, setCats] = useState(budget?.categories ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const currency = budget?.currency ?? getDisplayCurrency();
  const ok = name.trim() && Number(limit) > 0;
  const toggle = (k) => setCats((list) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]));

  async function save() {
    if (!ok) return;
    setBusy(true); setError('');
    try {
      if (budget) {
        await shared.update(budget.id, { name: name.trim(), limit: Number(limit), categories: cats });
        shell?.toast(tr('Shared budget saved'));
        onClose();
      } else {
        const id = await shared.create({ name: name.trim(), limit: Number(limit), currency, categories: cats });
        onCreated({ id, name: name.trim() });
      }
    } catch {
      setError(tr('Couldn’t save — check your connection and try again.'));
      setBusy(false);
    }
  }

  return (
    <ModalShell title={budget ? tr('Edit shared budget') : tr('Start a shared budget')} subtitle={tr('Only totals are shared — never your entries.')} onClose={onClose}
      footer={<><GhostButton onClick={onClose}>{tr('Cancel')}</GhostButton><PrimaryButton id="shared-budget-save" onClick={save} disabled={!ok || busy}>{busy ? <Loader2 size={14} className="spin" /> : <Check size={14} />} {budget ? tr('Save') : tr('Create')}</PrimaryButton></>}>
      <div style={{ display: 'grid', gap: 14 }}>
        {error && <div role="alert" style={{ fontSize: 12.5, color: 'var(--expense)', fontWeight: 600 }}>{error}</div>}
        <Field label="Name"><input id="shared-budget-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} style={fieldStyle} placeholder={tr('Home')} /></Field>
        <Field label="Monthly limit" hint={`${tr('For everyone together, in')} ${currency}`}>
          <input id="shared-budget-limit" inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value.replace(/[^\d.]/g, ''))} style={fieldStyle} placeholder="40000" />
        </Field>
        <Field label="What counts" hint={cats.length ? `${cats.length} ${tr('categories')}` : tr('All spending counts. Pick categories to count only those (groceries, bills …).')}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setCats([])} style={chip(cats.length === 0)}>{tr('All spending')}</button>
            {SPENDABLE.map((c) => (
              <button type="button" key={c.key} onClick={() => toggle(c.key)} style={chip(cats.includes(c.key))}>
                <CategoryIcon category={c.key} size={11} /> {c.label}
              </button>
            ))}
          </div>
        </Field>
      </div>
    </ModalShell>
  );
}

function JoinModal({ initialId, shared, onClose }) {
  const shell = useShell();
  const [text, setText] = useState(initialId ?? '');
  const [found, setFound] = useState(null);       // { id, budget } | { id, error } — what the link points at
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const id = parseBudgetInvite(text);

  useEffect(() => {
    if (!id) return undefined;
    let gone = false;
    getSharedBudget(id).then(
      (b) => { if (!gone) setFound(b ? { id, budget: b } : { id, error: tr('This budget doesn’t exist any more — ask for a new link.') }); },
      () => { if (!gone) setFound({ id, error: tr('Couldn’t check that link — are you online?') }); },
    );
    return () => { gone = true; };
  }, [id]);

  const current = found?.id === id ? found : null;
  const preview = current?.budget ?? null;
  const state = !id ? 'idle' : !current ? 'checking' : joining ? 'joining' : preview ? 'ready' : 'idle';
  const error = joinError || current?.error || '';

  async function join() {
    setJoining(true); setJoinError('');
    try {
      await shared.join(id);
      shell?.toast(`${tr('You joined')} ${preview?.name ?? ''}`);
      onClose();
    } catch (e) {
      setJoinError(e?.message || tr('Couldn’t join — try again.'));
      setJoining(false);
    }
  }
  const already = preview?.memberUids?.includes(shared.uid);
  const people = Object.values(preview?.people ?? {}).map((p) => p.name).filter(Boolean);

  return (
    <ModalShell title={tr('Join a shared budget')} subtitle={tr('Paste the link someone sent you')} onClose={onClose}
      footer={<><GhostButton onClick={onClose}>{tr('Cancel')}</GhostButton><PrimaryButton id="shared-budget-join-go" onClick={join} disabled={state !== 'ready' || already || (preview?.memberUids?.length ?? 0) >= MAX_MEMBERS}>{state === 'joining' ? <Loader2 size={14} className="spin" /> : <Check size={14} />} {tr('Join')}</PrimaryButton></>}>
      <div style={{ display: 'grid', gap: 12 }}>
        {!initialId && <input id="shared-budget-link" autoFocus value={text} onChange={(e) => { setText(e.target.value); setJoinError(''); }} placeholder="https://…/join?budget=…" style={fieldStyle} />}
        {state === 'checking' && <div style={{ fontSize: 12.5, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}><Loader2 size={13} className="spin" /> {tr('Checking the link…')}</div>}
        {error && <div role="alert" style={{ fontSize: 12.5, color: 'var(--expense)', fontWeight: 600 }}>{error}</div>}
        {preview && (
          <div className="card" style={{ padding: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)' }}>{preview.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              {`${formatMoney(preview.limit, preview.currency)} ${tr('a month')} · ${preview.categories?.length ? preview.categories.map((k) => categoryMeta(k).label).join(', ') : tr('All spending')}`}
            </div>
            {people.length > 0 && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{`${tr('With')} ${people.join(', ')}`}</div>}
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', fontSize: 11.5, color: 'var(--text-muted)', marginTop: 10, lineHeight: 1.5 }}>
              <Lock size={12} style={{ flexShrink: 0, marginTop: 2 }} /> {tr('Joining shares how much you spend each month in these categories — never your entries, names or notes.')}
            </div>
            {already && <div style={{ fontSize: 12, color: 'var(--income)', fontWeight: 650, marginTop: 8 }}>{tr('You’re already on this budget')}</div>}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

function InviteModal({ budget, onClose }) {
  const shell = useShell();
  const [copied, setCopied] = useState(false);
  const link = budgetInviteLink(budget.id);
  const message = budgetInviteMessage(budget, link, shell?.user?.displayName);
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* blocked */ } };
  const share = async () => { try { await navigator.share({ title: budget.name, text: message }); } catch { /* cancelled */ } };
  return (
    <ModalShell title={`${tr('Invite to')} ${budget.name}`} subtitle={tr('Send this link to your partner or family. They sign in and join.')} onClose={onClose}
      footer={<PrimaryButton onClick={onClose}>{tr('Done')}</PrimaryButton>}>
      <div style={{ display: 'grid', gap: 10 }}>
        <input id="shared-budget-invite-link" readOnly value={link} onFocus={(e) => e.target.select()} style={{ ...fieldStyle, fontSize: 12 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <GhostButton id="shared-budget-copy" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? tr('Copied') : tr('Copy link')}</GhostButton>
          {canShare && <GhostButton onClick={share}><Share2 size={14} /> {tr('Share')}</GhostButton>}
          <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" style={{ flex: 1, padding: 11, borderRadius: 11, fontSize: 13, fontWeight: 700, background: 'var(--income-bg)', color: 'var(--income)', textDecoration: 'none', textAlign: 'center' }}>WhatsApp</a>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>{tr('Anyone with the link can join until you delete the budget. Up to 8 people.')}</div>
      </div>
    </ModalShell>
  );
}

const iconBtn = { width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'var(--surface2)', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 };
const textBtn = { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 6px', border: 'none', background: 'transparent', fontSize: 12, fontWeight: 650, fontFamily: 'inherit', cursor: 'pointer', color: 'var(--text-secondary)' };
const chip = (on) => ({
  display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 10px', fontSize: 11.5, fontWeight: 650, fontFamily: 'inherit', cursor: 'pointer',
  border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`, background: on ? 'var(--accent-bg)' : 'var(--surface2)', color: on ? 'var(--accent)' : 'var(--text-secondary)',
});
