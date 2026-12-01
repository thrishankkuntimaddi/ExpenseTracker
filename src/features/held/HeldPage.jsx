// ─── Kept with me: friends' money you're holding ─────────────────
// Muzamil sends ₹5,000 to keep — his savings, not yours. Your bank shows
// ₹13,000; this page (and Accounts, Home, Net worth) says ₹5,000 of it is
// his. Move it (draw it out, keep it in your purse), give it back in cash
// or by UPI, or through someone — "Preetham, send it on to Muzamil" — and
// it stays open, on the way, until you mark that it reached him.
// See utils/held.js for the model (settings.held).
import { useMemo, useState } from 'react';
import { Plus, Vault, ArrowLeftRight, Undo2, Check, ChevronDown, X, Send, Landmark } from 'lucide-react';
import { PageHeader, HeaderAction, SummaryCard, SectionHeading, EmptyState, PrimaryPill } from '../../components/Page';
import ModalShell, { Field, PrimaryButton, GhostButton } from '../../components/ModalShell';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal';
import AccountPicker from '../../components/AccountPicker';
import { KIND_ICON } from '../../components/accountChoice';
import { fieldStyle } from '../../components/formTokens';
import { useShell } from '../../app/shellContext';
import { generateId } from '../../utils/storage';
import { formatAmount, todayInputValue, dateInputToISO } from '../../utils/dateHelpers';
import { listAccounts, accountLabel, colorOf, defaultAccountId, heldResolver } from '../../utils/accounts';
import { heldList, holdingState, heldTotals, makeMove, addKept, addMove, removeMove, markReached, updateHolding } from '../../utils/held';
import { debtLedger } from '../../utils/debts';
import { t as tr } from '../../i18n';

const TONE = 'borrowed';
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const amountInput = (set) => (e) => { const v = e.target.value.replace(/,/g, ''); if (v === '' || /^\d*\.?\d{0,2}$/.test(v)) set(v); };

export default function HeldPage({ transactions = [], income = [], settings, onPatchSettings, theme }) {
  const shell = useShell();
  const dark = theme === 'monoflow';
  const list = useMemo(() => heldList(settings), [settings]);
  const resolve = useMemo(() => heldResolver(settings), [settings]);
  const rows = useMemo(() => list.map((h) => ({ h, s: holdingState(h, resolve) }))
    .sort((a, b) => b.s.owed - a.s.owed || Date.parse(b.s.lastDate ?? 0) - Date.parse(a.s.lastDate ?? 0)), [list, resolve]);
  const totals = heldTotals(settings, resolve);
  const open = rows.filter((r) => r.s.open);
  const closed = rows.filter((r) => !r.s.open);
  const [modal, setModal] = useState(null);       // { kind: 'keep' | 'move' | 'back', id? }
  const [confirm, setConfirm] = useState(null);   // { h, m } — remove a move
  const [showClosed, setShowClosed] = useState(false);
  const accounts = listAccounts(settings);
  const accOf = (id) => accounts.find((a) => a.id === id);
  // People you already know (Debts, earlier holdings) — typed names complete
  const names = useMemo(() => [...new Set([...list.map((h) => h.person.trim()), ...debtLedger(transactions, income).map((p) => p.name)])].filter(Boolean), [list, transactions, income]);

  // Function patches: built from the settings as they are when written
  const write = (fn) => onPatchSettings?.((cur) => ({ held: fn(heldList(cur)) }));
  const holding = modal?.id ? rows.find((r) => r.h.id === modal.id) : null;

  function reached(h, m) {
    write((l) => markReached(l, h.id, m.id, new Date().toISOString()));
    shell?.toast?.({
      text: `${formatAmount(m.amount)} ${tr('reached')} ${h.person}`, sign: 'check',
      action: { label: tr('Undo'), onClick: () => write((l) => markReached(l, h.id, m.id, null, false)) },
    });
  }

  return (
    <div className="tab-root held-page">
      <PageHeader title={tr('Kept with me')} subtitle={tr('Friends’ money you’re holding — not yours to spend')}
        actions={<HeaderAction id="held-add" Icon={Plus} label={tr('Keep money')} onClick={() => setModal({ kind: 'keep' })} />} />

      <div className="tab-body">
        {list.length === 0 ? (
          <EmptyState Icon={Vault} tone={TONE} title={tr('Holding someone’s money?')}
            text={tr('A friend sends you their savings to keep. It sits in your bank, but it isn’t yours — so Home, budgets and stats leave it out, and each account shows how much of it is theirs. Move it, give it back in cash or by UPI, or through someone else.')}
            action={<PrimaryPill id="held-empty-add" Icon={Plus} tone={TONE} onClick={() => setModal({ kind: 'keep' })}>{tr('Keep money for someone')}</PrimaryPill>} />
        ) : (
          <>
            <SummaryCard id="held-summary" label={tr('Not yours — kept for others')} value={totals.owed}
              figures={[
                { label: 'In your accounts', value: formatAmount(totals.withMe) },
                { label: 'On the way', value: formatAmount(totals.onTheWay), color: totals.onTheWay > 0 ? `var(--${TONE})` : undefined },
                { label: totals.people === 1 ? 'Person' : 'People', value: String(totals.people) },
              ]}>
              <p style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.5, margin: '10px 0 0' }}>
                {tr('Your accounts show the real balance with it inside; Home’s balance is only your own money.')}
              </p>
            </SummaryCard>

            {open.length > 0 && <SectionHeading title={tr('Holding now')} />}
            {open.map(({ h, s }) => (
              <HoldingCard key={h.id} h={h} s={s} accOf={accOf} dark={dark}
                onKeep={() => setModal({ kind: 'keep', id: h.id })}
                onMove={() => setModal({ kind: 'move', id: h.id })}
                onBack={() => setModal({ kind: 'back', id: h.id })}
                onReached={(m) => reached(h, m)}
                onRemove={(m) => setConfirm({ h, m })}
                onNote={(note) => write((l) => updateHolding(l, h.id, { note }))} />
            ))}

            {closed.length > 0 && (
              <>
                <SectionHeading title={tr('Given back')} hint={String(closed.length)}
                  action={<button type="button" id="held-show-closed" onClick={() => setShowClosed((v) => !v)} style={{ border: 'none', background: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{showClosed ? tr('Hide') : tr('Show')}</button>} />
                {showClosed && closed.map(({ h, s }) => (
                  <HoldingCard key={h.id} h={h} s={s} accOf={accOf} dark={dark} closed
                    onKeep={() => setModal({ kind: 'keep', id: h.id })}
                    onRemove={(m) => setConfirm({ h, m })} />
                ))}
              </>
            )}
          </>
        )}

        <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.55, margin: '14px 6px 0' }}>
          {tr('Kept money is never income and giving it back is never spending. Moving it between your accounts here moves whose money is where; “Move money” on Accounts asks whose money it is too.')}
        </p>
      </div>

      {modal?.kind === 'keep' && (
        <KeepModal settings={settings} names={names} holding={holding?.h}
          onSave={({ person, note, move }) => {
            write((l) => addKept(l, { holdingId: holding?.h.id, person, note, move }));
            shell?.toast?.({ text: `${formatAmount(move.amount)} ${tr('kept for')} ${holding?.h.person ?? person.trim()}`, sign: 'check' });
          }}
          onClose={() => setModal(null)} />
      )}
      {modal?.kind === 'move' && holding && (
        <HeldMoveModal settings={settings} h={holding.h} s={holding.s}
          onSave={(move) => {
            write((l) => addMove(l, holding.h.id, move));
            shell?.toast?.({ text: `${holding.h.person}${tr('’s')} ${formatAmount(move.amount)} → ${accountLabel(accOf(move.toAccountId))}`, sign: 'check' });
          }}
          onClose={() => setModal(null)} />
      )}
      {modal?.kind === 'back' && holding && (
        <GiveBackModal settings={settings} h={holding.h} s={holding.s} names={names}
          onSave={(move) => {
            write((l) => addMove(l, holding.h.id, move));
            shell?.toast?.({ text: move.via === 'person' ? `${formatAmount(move.amount)} ${tr('on the way to')} ${holding.h.person} ${tr('via')} ${move.viaName}` : `${formatAmount(move.amount)} ${tr('given back to')} ${holding.h.person}`, sign: 'check' });
          }}
          onClose={() => setModal(null)} />
      )}
      {confirm && (
        <ConfirmDeleteModal title={tr('Remove this entry?')}
          message={`${MOVE_LABEL(confirm.m, confirm.h, accOf)} · ${formatAmount(confirm.m.amount)}`}
          details={confirm.h.moves.length === 1 ? [tr('It is the only one — the whole record goes.')] : null}
          confirmLabel={tr('Remove')}
          onConfirm={() => { write((l) => removeMove(l, confirm.h.id, confirm.m.id)); setConfirm(null); }}
          onCancel={() => setConfirm(null)} />
      )}
    </div>
  );
}

const MOVE_LABEL = (m, h, accOf) => {
  const acc = (id) => accountLabel(accOf(id)) || tr('an account');
  if (m.kind === 'in') return `${tr('Kept')} · ${tr('into')} ${acc(m.accountId)}`;
  if (m.kind === 'move') return `${tr('Moved')} · ${acc(m.accountId)} → ${acc(m.toAccountId)}`;
  if (m.via === 'person') return `${tr('Sent via')} ${m.viaName} · ${tr('from')} ${acc(m.accountId)}${m.reached ? ` · ${tr('reached')} ${h.person}` : ` · ${tr('not there yet')}`}`;
  return `${tr('Given back')} · ${tr('from')} ${acc(m.accountId)}`;
};

function AccChip({ acc, amount, dark }) {
  const Icon = KIND_ICON[acc?.kind] ?? Landmark;
  return (
    <span className="held-where" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 99, background: 'var(--surface2)', fontSize: 12, color: 'var(--text-secondary)' }}>
      <span className="acct-dot" style={{ background: colorOf(acc, dark) }} aria-hidden />
      {acc?.kind !== 'bank' && <Icon size={12} />}
      {accountLabel(acc) || tr('Account')}
      <strong style={{ color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{formatAmount(amount)}</strong>
    </span>
  );
}

function HoldingCard({ h, s, accOf, dark, closed = false, onKeep, onMove, onBack, onReached, onRemove, onNote }) {
  const [open, setOpen] = useState(false);
  const [noteEdit, setNoteEdit] = useState(null);
  return (
    <div className="card held-card" id={`held-${h.id}`} style={{ padding: '14px 16px', marginBottom: 10, display: 'grid', gap: 10, opacity: closed ? 0.8 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ width: 36, height: 36, borderRadius: 12, background: `var(--${TONE}-bg)`, color: `var(--${TONE})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 800 }}>
          {h.person.trim().charAt(0).toUpperCase() || '?'}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--text)' }}>{h.person}</div>
          {noteEdit == null ? (
            <button type="button" onClick={() => onNote && setNoteEdit(h.note ?? '')} disabled={!onNote}
              style={{ border: 'none', background: 'none', padding: 0, fontFamily: 'inherit', fontSize: 12, color: 'var(--text-muted)', cursor: onNote ? 'pointer' : 'default', textAlign: 'left' }}>
              {h.note || (onNote ? tr('Add a note — what it’s for') : '')}
            </button>
          ) : (
            <input autoFocus value={noteEdit} onChange={(e) => setNoteEdit(e.target.value)} placeholder={tr('His bike savings…')}
              onBlur={() => { onNote(noteEdit); setNoteEdit(null); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setNoteEdit(null); }}
              style={{ ...fieldStyle, padding: '6px 8px', fontSize: 12.5, marginTop: 2 }} />
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div className="held-owed" style={{ fontSize: 19, fontWeight: 800, color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>{formatAmount(closed ? s.kept : s.owed)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{closed ? `${tr('all back')}${s.lastDate ? ` · ${fmtDate(s.lastDate)}` : ''}` : tr('theirs, with you')}</div>
        </div>
      </div>

      {!closed && s.where.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{tr('Where')}</span>
          {s.where.map((w) => <AccChip key={w.id} acc={accOf(w.id)} amount={w.amount} dark={dark} />)}
        </div>
      )}

      {s.transit.map((m) => (
        <div key={m.id} className="held-transit" id={`held-transit-${m.id}`}
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: `var(--${TONE}-bg)` }}>
          <Send size={15} style={{ color: `var(--${TONE})`, flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, color: 'var(--text)', lineHeight: 1.45 }}>
            <strong>{formatAmount(m.amount)}</strong> {tr('with')} <strong>{m.viaName}</strong> {tr('on the way to')} {h.person}
            <span style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)' }}>{tr('Sent')} {fmtDate(m.date)} · {tr('stays open until it reaches them')}</span>
          </span>
          <button type="button" id={`held-reached-${m.id}`} className="add-paid-opt on" onClick={() => onReached(m)} style={{ flexShrink: 0 }}>
            <Check size={13} /> {tr('Reached')}
          </button>
        </div>
      ))}

      {s.over > 0 && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{tr('You gave back')} {formatAmount(s.over)} {tr('more than you kept — that part was your own money.')}</div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {!closed && s.withMe > 0 && <button type="button" id={`held-back-${h.id}`} className="add-paid-opt on" onClick={onBack}><Undo2 size={13} /> {tr('Give back')}</button>}
        {!closed && s.withMe > 0 && <button type="button" id={`held-move-${h.id}`} className="add-paid-opt" onClick={onMove}><ArrowLeftRight size={13} /> {tr('Move it')}</button>}
        <button type="button" id={`held-more-${h.id}`} className="add-paid-opt" onClick={onKeep}><Plus size={13} /> {closed ? tr('Keep again') : tr('Add more')}</button>
        <button type="button" id={`held-history-${h.id}`} className="add-paid-opt" onClick={() => setOpen((v) => !v)} aria-expanded={open} style={{ marginLeft: 'auto' }}>
          {tr('History')} <ChevronDown size={13} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} />
        </button>
      </div>

      {open && (
        <div className="held-moves" style={{ display: 'grid', gap: 2, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
          {[...s.moves].reverse().map((m) => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 12.5, fontWeight: 650, color: 'var(--text)' }}>{MOVE_LABEL(m, h, accOf)}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{fmtDate(m.date)}{m.reachedDate ? ` · ${tr('reached')} ${fmtDate(m.reachedDate)}` : ''}{m.note ? ` · ${m.note}` : ''}</span>
              </span>
              <span style={{ fontSize: 13, fontWeight: 750, fontVariantNumeric: 'tabular-nums', color: m.kind === 'in' ? 'var(--income)' : 'var(--text)' }}>
                {m.kind === 'in' ? '+' : m.kind === 'out' ? '−' : ''}{formatAmount(m.amount)}
              </span>
              <button type="button" aria-label={tr('Remove')} onClick={() => onRemove(m)}
                style={{ width: 26, height: 26, border: 'none', background: 'var(--surface2)', color: 'var(--text-muted)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DateNote({ date, setDate, note, setNote }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 150px', gap: 8 }}>
      <Field label={tr('Note')}><input id="held-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={tr('Optional')} style={fieldStyle} /></Field>
      <Field label={tr('Date')}><input id="held-date" type="date" value={date} max={todayInputValue()} onChange={(e) => e.target.value && setDate(e.target.value)} style={fieldStyle} /></Field>
    </div>
  );
}

/* Someone gives you money to keep (or more of it) */
export function KeepModal({ settings, names = [], holding, onSave, onClose }) {
  const [person, setPerson] = useState(holding?.person ?? '');
  const [amount, setAmount] = useState('');
  const [acct, setAcct] = useState(defaultAccountId(settings));
  const [date, setDate] = useState(todayInputValue());
  const [note, setNote] = useState('');
  const [why, setWhy] = useState('');
  const n = Number(amount);
  const can = person.trim() && n > 0 && acct;
  function save() {
    if (!can) return;
    onSave({ person, note: why, move: makeMove({ id: generateId(), kind: 'in', amount: n, date: dateInputToISO(date), accountId: acct, note }) });
    onClose();
  }
  return (
    <ModalShell title={holding ? `${tr('More from')} ${holding.person}` : tr('Keep money for someone')}
      subtitle={tr('Their money in your account — not income, not yours to spend')} onClose={onClose}
      footer={<>
        <GhostButton onClick={onClose}>{tr('Cancel')}</GhostButton>
        <PrimaryButton id="held-keep-save" onClick={save} disabled={!can}><Check size={14} /> {can ? `${tr('Keep')} ${formatAmount(n)}` : tr('Keep')}</PrimaryButton>
      </>}>
      {!holding && (
        <Field label={tr('Whose money?')}>
          <input id="held-person" list="held-names" autoFocus value={person} onChange={(e) => setPerson(e.target.value)} placeholder={tr('Muzamil')} style={fieldStyle} />
          <datalist id="held-names">{names.map((x) => <option key={x} value={x} />)}</datalist>
        </Field>
      )}
      <Field label={tr('Amount')}>
        <input id="held-amount" inputMode="decimal" autoFocus={!!holding} value={amount} onChange={amountInput(setAmount)}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); }} placeholder="0" style={{ ...fieldStyle, fontSize: 18, fontWeight: 800 }} />
      </Field>
      <AccountPicker id="held-in" label="Came into" value={acct} onChange={setAcct} settings={settings} kinds={['bank', 'cash']} />
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: -8 }}>{tr('UPI or a transfer → your bank · handed over in cash → Cash')}</div>
      {!holding && (
        <Field label={tr('What it’s for')}><input id="held-why" value={why} onChange={(e) => setWhy(e.target.value)} placeholder={tr('His savings — keep it safe')} style={fieldStyle} /></Field>
      )}
      <DateNote date={date} setDate={setDate} note={note} setNote={setNote} />
    </ModalShell>
  );
}

/* Their money from one of your accounts to another (drawn out into your purse …) */
export function HeldMoveModal({ settings, h, s, onSave, onClose }) {
  const here = (id) => s.where.find((w) => w.id === id)?.amount ?? 0;
  const [from, setFrom] = useState(s.where[0]?.id ?? defaultAccountId(settings));
  const open = listAccounts(settings).filter((a) => !a.archived && a.kind !== 'card');
  const [to, setTo] = useState(open.find((a) => a.id !== from && a.kind === 'cash')?.id ?? open.find((a) => a.id !== from)?.id ?? '');
  const [amount, setAmount] = useState(String(here(s.where[0]?.id) || ''));
  const [date, setDate] = useState(todayInputValue());
  const [note, setNote] = useState('');
  const n = Number(amount);
  const max = here(from);
  const can = from && to && from !== to && n > 0 && n <= max + 0.001;
  const what = listAccounts(settings).find((a) => a.id === to)?.kind === 'cash' ? 'Drawn out as cash' : 'Moved';
  function save() {
    if (!can) return;
    onSave(makeMove({ id: generateId(), kind: 'move', amount: n, date: dateInputToISO(date), accountId: from, toAccountId: to, note }));
    onClose();
  }
  return (
    <ModalShell title={`${tr('Move')} ${h.person}${tr('’s money')}`} subtitle={tr('Between your own accounts — it stays theirs')} onClose={onClose}
      footer={<>
        <GhostButton onClick={onClose}>{tr('Cancel')}</GhostButton>
        <PrimaryButton id="held-move-save" onClick={save} disabled={!can}><Check size={14} /> {can ? `${tr(what)} · ${formatAmount(n)}` : tr('Move')}</PrimaryButton>
      </>}>
      <AccountPicker id="held-move-from" label="From" value={from} onChange={(id) => { setFrom(id); setAmount(String(here(id) || '')); if (id === to) setTo(open.find((a) => a.id !== id)?.id ?? ''); }} settings={settings} kinds={['bank', 'cash']} />
      <div style={{ fontSize: 11, color: max > 0 ? 'var(--text-muted)' : 'var(--expense)', marginTop: -8 }}>{max > 0 ? `${h.person}${tr('’s money here')}: ${formatAmount(max)}` : `${tr('None of')} ${h.person}${tr('’s money is here')}`}</div>
      <AccountPicker id="held-move-to" label="To" value={to} onChange={setTo} settings={settings} exclude={from} kinds={['bank', 'cash']} />
      <Field label={tr('Amount')}>
        <input id="held-move-amount" inputMode="decimal" value={amount} onChange={amountInput(setAmount)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
          placeholder="0" style={{ ...fieldStyle, fontSize: 18, fontWeight: 800 }} />
      </Field>
      {n > max + 0.001 && max > 0 && <div style={{ fontSize: 11.5, color: 'var(--expense)', marginTop: -8 }}>{tr('Only')} {formatAmount(max)} {tr('of theirs is in this account')}</div>}
      <DateNote date={date} setDate={setDate} note={note} setNote={setNote} />
    </ModalShell>
  );
}

/* Give it back: cash or UPI, straight to them or through someone */
export function GiveBackModal({ settings, h, s, names = [], onSave, onClose }) {
  const [from, setFrom] = useState(s.where[0]?.id ?? defaultAccountId(settings));
  const [amount, setAmount] = useState(String(s.withMe || ''));
  const [via, setVia] = useState('direct');
  const [viaName, setViaName] = useState('');
  const [date, setDate] = useState(todayInputValue());
  const [note, setNote] = useState('');
  const n = Number(amount);
  const can = from && n > 0 && (via === 'direct' || viaName.trim());
  const acc = listAccounts(settings).find((a) => a.id === from);
  function save() {
    if (!can) return;
    onSave(makeMove({ id: generateId(), kind: 'out', amount: n, date: dateInputToISO(date), accountId: from, via, viaName, note }));
    onClose();
  }
  return (
    <ModalShell title={`${tr('Give back to')} ${h.person}`} subtitle={`${tr('Still theirs')}: ${formatAmount(s.owed - s.onTheWay)}`} onClose={onClose}
      footer={<>
        <GhostButton onClick={onClose}>{tr('Cancel')}</GhostButton>
        <PrimaryButton id="held-back-save" onClick={save} disabled={!can}><Check size={14} /> {can ? (via === 'person' ? `${tr('Send via')} ${viaName.trim()} · ${formatAmount(n)}` : `${tr('Give back')} · ${formatAmount(n)}`) : tr('Give back')}</PrimaryButton>
      </>}>
      <Field label={tr('Amount')}>
        <input id="held-back-amount" inputMode="decimal" autoFocus value={amount} onChange={amountInput(setAmount)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
          placeholder="0" style={{ ...fieldStyle, fontSize: 18, fontWeight: 800 }} />
      </Field>
      {n > s.withMe + 0.001 && <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: -8 }}>{formatAmount(n - s.withMe)} {tr('more than you hold for them — that part comes from your own money')}</div>}
      <AccountPicker id="held-back-from" label="Paid from" value={from} onChange={setFrom} settings={settings} kinds={['bank', 'cash']} />
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: -8 }}>
        {acc?.kind === 'cash' ? tr('Handed over in cash') : tr('UPI or a bank transfer')}
        {s.where.length > 0 && !s.where.some((w) => w.id === from) && ` · ${tr('their money in')} ${s.where.map((w) => accountLabel(listAccounts(settings).find((a) => a.id === w.id))).join(', ')} ${tr('becomes yours')}`}
      </div>
      <div role="radiogroup" aria-label={tr('How')} className="add-paid" id="held-back-via">
        <span className="add-paid-label">{tr('How')}</span>
        <div className="acct-chips">
          <button type="button" role="radio" aria-checked={via === 'direct'} id="held-via-direct" className={`add-paid-opt${via === 'direct' ? ' on' : ''}`} onClick={() => setVia('direct')}>{tr('Straight to')} {h.person}</button>
          <button type="button" role="radio" aria-checked={via === 'person'} id="held-via-person" className={`add-paid-opt${via === 'person' ? ' on' : ''}`} onClick={() => setVia('person')}><Send size={12} /> {tr('Via someone')}</button>
        </div>
      </div>
      {via === 'person' && (
        <>
          <Field label={tr('Who passes it on?')}>
            <input id="held-via-name" list="held-via-names" autoFocus value={viaName} onChange={(e) => setViaName(e.target.value)} placeholder={tr('Preetham')} style={fieldStyle} />
            <datalist id="held-via-names">{names.filter((x) => x.toLowerCase() !== h.person.trim().toLowerCase()).map((x) => <option key={x} value={x} />)}</datalist>
          </Field>
          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: -6, lineHeight: 1.5 }}>
            {tr('It leaves your account now, but stays open as “on the way” until you mark that it reached')} {h.person}.
          </div>
        </>
      )}
      <DateNote date={date} setDate={setDate} note={note} setNote={setNote} />
    </ModalShell>
  );
}
