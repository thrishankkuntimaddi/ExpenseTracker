// ─── Move money between your own accounts ────────────────────────
// SBI → HDFC, an ATM withdrawal (bank → cash), a cash deposit, paying the
// credit-card bill (bank → card). Stored as the neutral 'cash' entry, so it
// never counts as spending or income — see utils/accounts.js.
// When the From account holds a friend's money (Kept with me), it asks
// whose money moves: theirs stays theirs in the new account (utils/held.js).
import { useState } from 'react';
import { ArrowDown, Check } from 'lucide-react';
import ModalShell, { Field, PrimaryButton, GhostButton } from '../../components/ModalShell';
import { fieldStyle } from '../../components/formTokens';
import AccountPicker from '../../components/AccountPicker';
import { openAccounts, accountLabel, defaultAccountId } from '../../utils/accounts';
import { makeMove } from '../../utils/held';
import { generateId } from '../../utils/storage';
import { todayInputValue, dateInputToISO, isoToMonth, formatAmount } from '../../utils/dateHelpers';
import { t as tr } from '../../i18n';

export default function MoveMoneyModal({ settings, balances, from: startFrom, to: startTo, onAdd, onMoveHeld, onClose }) {
  const open = openAccounts(settings);
  const [from, setFrom] = useState(startFrom ?? defaultAccountId(settings));
  const [to, setTo] = useState(startTo ?? open.find((a) => a.id !== (startFrom ?? defaultAccountId(settings)))?.id ?? '');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayInputValue());
  const [whose, setWhose] = useState('mine');   // 'mine' | a holding id
  const a = open.find((x) => x.id === from), b = open.find((x) => x.id === to);
  const n = Number(amount);
  // Friends' money sitting in the From account
  const heldHere = onMoveHeld ? (balances?.accounts.find((x) => x.id === from)?.heldBy ?? []) : [];
  const theirs = heldHere.find((x) => x.holdingId === whose);
  const can = a && b && a.id !== b.id && n > 0 && (!theirs || n <= theirs.amount + 0.001);
  const balOf = (id) => balances?.accounts.find((x) => x.id === id)?.balance;
  const what = b?.kind === 'card' ? 'Card bill paid' : b?.kind === 'cash' ? 'Cash withdrawn' : a?.kind === 'cash' ? 'Cash deposited' : 'Moved';

  function save() {
    if (!can) return;
    const iso = dateInputToISO(date);
    if (theirs) {
      onMoveHeld(theirs.holdingId, makeMove({ id: generateId(), kind: 'move', amount: n, date: iso, accountId: a.id, toAccountId: b.id, note }),
        `${theirs.person}${tr('’s')} ${formatAmount(n)} → ${accountLabel(b)}`);
      onClose();
      return;
    }
    onAdd({
      id: generateId(), type: 'cash', amount: n, accountId: a.id, toAccountId: b.id,
      name: `${accountLabel(a)} → ${accountLabel(b)}`, ...(note.trim() ? { note: note.trim() } : {}),
      date: iso, month: isoToMonth(iso),
    }, `${tr(what)} · ${formatAmount(n)}`);
    onClose();
  }

  return (
    <ModalShell title={tr('Move money')} subtitle={tr('Between your own accounts — not spending, not income')} onClose={onClose}
      footer={<>
        <GhostButton onClick={onClose}>{tr('Cancel')}</GhostButton>
        <PrimaryButton id="move-save" onClick={save} disabled={!can}><Check size={14} /> {can ? `${tr(what)} · ${formatAmount(n)}` : tr('Move')}</PrimaryButton>
      </>}>
      <AccountPicker id="move-from" label="From" value={from} onChange={(id) => { setFrom(id); setWhose('mine'); if (id === to) setTo(open.find((x) => x.id !== id)?.id ?? ''); }} settings={settings} />
      {balOf(from) != null && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: -8 }}>{tr('Now')} {formatAmount(balOf(from))}</div>}
      {heldHere.length > 0 && (
        <div role="radiogroup" aria-label={tr('Whose money?')} className="add-paid" id="move-whose">
          <span className="add-paid-label">{tr('Whose money?')}</span>
          <div className="acct-chips">
            <button type="button" role="radio" aria-checked={whose === 'mine'} id="move-whose-mine" className={`add-paid-opt${whose === 'mine' ? ' on' : ''}`} onClick={() => setWhose('mine')}>{tr('Mine')}</button>
            {heldHere.map((x) => (
              <button key={x.holdingId} type="button" role="radio" aria-checked={whose === x.holdingId} id={`move-whose-${x.holdingId}`}
                className={`add-paid-opt${whose === x.holdingId ? ' on' : ''}`} onClick={() => { setWhose(x.holdingId); if (!amount) setAmount(String(x.amount)); }}>
                {x.person}{tr('’s')} · {formatAmount(x.amount)}
              </button>
            ))}
          </div>
        </div>
      )}
      {theirs && n > theirs.amount + 0.001 && <div style={{ fontSize: 11.5, color: 'var(--expense)', marginTop: -8 }}>{tr('Only')} {formatAmount(theirs.amount)} {tr('of')} {theirs.person}{tr('’s money is here')}</div>}
      <ArrowDown size={16} style={{ color: 'var(--text-muted)', alignSelf: 'center' }} />
      <AccountPicker id="move-to" label="To" value={to} onChange={setTo} settings={settings} exclude={from} />
      <Field label={tr('Amount')}>
        <input id="move-amount" inputMode="decimal" autoFocus value={amount} onChange={(e) => { const v = e.target.value.replace(/,/g, ''); if (v === '' || /^\d*\.?\d{0,2}$/.test(v)) setAmount(v); }}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); }} placeholder="0" style={{ ...fieldStyle, fontSize: 18, fontWeight: 800 }} />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 150px', gap: 8 }}>
        <Field label={tr('Note')}><input id="move-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={tr('Optional')} style={fieldStyle} /></Field>
        <Field label={tr('Date')}><input type="date" value={date} max={todayInputValue()} onChange={(e) => e.target.value && setDate(e.target.value)} style={fieldStyle} /></Field>
      </div>
    </ModalShell>
  );
}
