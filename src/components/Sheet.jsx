// ─── Sheet ────────────────────────────────────────────────────────
// A small spreadsheet for fast entry (Trips, Billings, Debts):
//   • every cell is a plain input — click and type
//   • Enter moves to the next cell, then the next row; ↑/↓ move between rows
//   • there is always one empty row at the bottom: typing in it adds a row
//   • "pick" cells complete as you type ("ra" → Ravi, "g" → Got back);
//     a new name is accepted when the column allows it
//   • amount cells take sums: "120+80" becomes 200
//   • paste a block copied from Excel / Google Sheets and it fills rows
//   • × removes a row at once, with Undo
//   • reorderable: drag a row by its number to move it (Alt+↑/↓ on a keyboard)
//
// Columns: { key, label, type: 'text' | 'amount' | 'pick' | 'date' | 'check', width,
//   placeholder, options: [{ value, label }] (pick), onCreate(label) → value
//   (pick, optional: accept new values), choices (pick, optional: the subset
//   that may be picked — the rest still display), align, line: 2 }
// On a phone the sheet never scrolls sideways: when it is narrower than its
// columns need, the columns marked line: 2 (a note, a date) drop to a second
// line under the row, and the main ones share the width.
// canEditRow(row) → false locks one row (shared trips: other people's rows).
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X, Check } from 'lucide-react';
import { evalAmount, parseDateText } from '../utils/sheetValues';

import { t as tr } from '../i18n';
const matchOption = (options, text) => { const t = text.trim().toLowerCase(); return t ? options.find((o) => o.label.toLowerCase() === t) : null; };
// Of the names starting with what was typed, the shortest ("Kir" → Kiran, not Kiranr)
const completeOption = (options, text) => {
  const t = text.toLowerCase();
  if (!t) return null;
  return options.filter((o) => o.label.toLowerCase().startsWith(t))
    .sort((a, b) => a.label.length - b.label.length || a.label.localeCompare(b.label))[0] ?? null;
};

export default function Sheet({ id, columns, rows, onChange, makeRow, readOnly = false, canEditRow, tone = 'accent', footer, reorderable = false, rowClass, rowLabel = (r) => r.name ?? r.title ?? r.person ?? 'row' }) {
  const [ghost, setGhost] = useState(() => makeRow(rows));
  const [removed, setRemoved] = useState(null);   // { row, index } — for Undo
  const all = readOnly ? rows : [...rows, ghost];
  const px = (c) => Number(String(c.width ?? '').match(/(\d+)px/)?.[1]) || 90;
  const widthOf = (cols) => 34 + (readOnly ? 0 : 30) + cols.reduce((t, c) => t + px(c), 0);
  const fullWidth = widthOf(columns);
  // Too narrow for every column (a phone): the line-2 columns go under the row
  const rootRef = useRef(null);
  const [narrow, setNarrow] = useState(false);
  const canWrap = columns.some((c) => c.line === 2);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !canWrap || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < fullWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [canWrap, fullWidth]);
  const wrapped = canWrap && narrow;
  const main = wrapped ? columns.filter((c) => c.line !== 2) : columns;
  const under = wrapped ? columns.filter((c) => c.line === 2) : [];
  const template = `34px ${main.map((c) => c.width ?? '1fr').join(' ')}${readOnly ? '' : ' 30px'}`;
  // Narrower than this and the sheet scrolls sideways inside its box (never the page)
  const minWidth = widthOf(main);
  const line = { gridTemplateColumns: template, minWidth };

  // Right away when the cell is on screen; a frame later for a row that is about to appear
  const focusCell = (r, c) => {
    const find = () => document.querySelector(`[data-sheet="${id}"][data-r="${r}"][data-c="${c}"]`);
    const go = (el) => { el.focus(); el.select?.(); };
    const el = find();
    if (el) go(el); else requestAnimationFrame(() => { const later = find(); if (later) go(later); });
  };

  function setCells(r, patch) {
    setRemoved(null);
    if (r >= rows.length) {   // the empty row: becomes a real row, and a new empty row appears
      const added = { ...ghost, ...patch };
      const next = [...rows, added];
      onChange(next);
      setGhost(makeRow(next));
    } else {
      onChange(rows.map((row, i) => (i === r ? { ...row, ...patch } : row)));
    }
  }

  function move(r, c, key) {
    if (key === 'next') return c + 1 < columns.length ? focusCell(r, c + 1) : focusCell(r + 1, 0);
    if (key === 'down' && r + 1 < all.length + (readOnly ? 0 : 1)) return focusCell(r + 1, c);
    if (key === 'up' && r > 0) return focusCell(r - 1, c);
  }

  /* Reordering: drag the row number; the row follows the finger and drops where it's let go */
  const [drag, setDrag] = useState(null);   // { from, to, dy }
  function moveRow(from, to) {
    if (from === to || to < 0 || to >= rows.length) return;
    const next = rows.slice();
    const [row] = next.splice(from, 1);
    next.splice(to, 0, row);
    onChange(next); setRemoved(null);
  }
  function startDrag(e, r) {
    if (!reorderable || readOnly || r >= rows.length) return;
    e.preventDefault();
    const els = [...(rootRef.current?.querySelectorAll(':scope > .sheet-row') ?? [])].slice(0, rows.length);
    const mids = els.map((el) => { const b = el.getBoundingClientRect(); return b.top + b.height / 2; });
    const y0 = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // New place = how many of the other rows have their middle above the finger
    const target = (y) => mids.filter((m, i) => i !== r && m < y).length;
    setDrag({ from: r, to: r, dy: 0 });
    const onMove = (ev) => setDrag({ from: r, to: target(ev.clientY), dy: ev.clientY - y0 });
    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp);
      setDrag(null);
      if (ev.type === 'pointerup') moveRow(r, target(ev.clientY));
    };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
  }

  function remove(r) {
    const row = rows[r];
    onChange(rows.filter((_, i) => i !== r));
    setRemoved({ row, index: r });
  }
  function undo() {
    if (!removed) return;
    const next = rows.slice(); next.splice(Math.min(removed.index, next.length), 0, removed.row);
    onChange(next); setRemoved(null);
  }

  /* Paste a block from a spreadsheet: tab-separated cells, one row per line */
  function paste(e, r, c) {
    const text = e.clipboardData?.getData('text') ?? '';
    if (!/[\t\n]/.test(text.trim())) return;   // a single value: normal paste
    e.preventDefault();
    const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
    const next = rows.slice();
    let g = ghost;
    lines.forEach((line, i) => {
      const at = r + i;
      if (at < next.length && canEditRow && !canEditRow(next[at])) return;
      const base = at < next.length ? next[at] : g;
      const patch = {};
      line.split('\t').forEach((raw, j) => {
        const col = columns[c + j]; if (!col) return;
        const v = raw.trim();
        if (col.type === 'amount') { const n = evalAmount(v, col.currency); patch[col.key] = Number.isFinite(n) ? String(n) : ''; }
        else if (col.type === 'date') patch[col.key] = parseDateText(v) || base[col.key];
        else if (col.type === 'pick') { const m = matchOption(col.choices ?? col.options ?? [], v); patch[col.key] = m ? m.value : v && col.onCreate ? col.onCreate(v) : base[col.key]; }
        else patch[col.key] = v;
      });
      if (at < next.length) next[at] = { ...next[at], ...patch };
      else { next.push({ ...g, ...patch }); g = makeRow(next); }
    });
    onChange(next); setGhost(g); setRemoved(null);
    focusCell(r + lines.length, c);
  }

  return (
    <div ref={rootRef} className={`sheet sheet-${tone}${wrapped ? ' sheet-wrapped' : ''}`} data-sheet-root={id}>
      <div className="sheet-head" style={line}>
        <span className="sheet-num">#</span>
        {main.map((c) => <span key={c.key} style={{ textAlign: c.type === 'amount' ? 'right' : 'left' }}>{c.label}</span>)}
        {!readOnly && <span />}
      </div>
      {all.map((row, r) => {
        const isGhost = !readOnly && r === rows.length;
        const locked = readOnly || (!isGhost && canEditRow && !canEditRow(row));
        return (
          <div key={row.id} className={`sheet-row${isGhost ? ' sheet-ghost' : ''}${locked && !readOnly ? ' sheet-locked' : ''}${drag?.from === r ? ' sheet-dragging' : ''}${drag && drag.from !== r && drag.to === r ? ' sheet-drop' : ''}${!isGhost && rowClass ? ` ${rowClass(row)}` : ''}`}
            style={drag?.from === r ? { ...line, transform: `translateY(${drag.dy}px)`, position: 'relative', zIndex: 3 } : line}>
            {reorderable && !isGhost && !readOnly
              ? <span className="sheet-num sheet-handle" role="button" tabIndex={-1} aria-label={`${tr('Move row')} ${r + 1}`} title={tr('Drag to move')} onPointerDown={(e) => startDrag(e, r)}>{r + 1}</span>
              : <span className="sheet-num">{isGhost ? '+' : r + 1}</span>}
            {(() => { const renderCell = (col) => {
              const c = columns.indexOf(col);
              const cell = { 'data-sheet': id, 'data-r': r, 'data-c': c, className: 'sheet-cell', 'aria-label': `${col.label}, row ${r + 1}`, disabled: locked,
                onPaste: (e) => paste(e, r, c), placeholder: isGhost || !row[col.key] ? (wrapped && col.line === 2 && col.type === 'text' ? `${col.label} (${col.placeholder ?? 'optional'})` : col.placeholder) : undefined };
              const nav = (e) => {
                if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); move(r, c, 'next'); }
                else if (e.key === 'ArrowDown' && col.type !== 'date') { e.preventDefault(); e.currentTarget.blur(); move(r, c, 'down'); }
                else if (e.key === 'ArrowUp' && col.type !== 'date') { e.preventDefault(); e.currentTarget.blur(); move(r, c, 'up'); }
                else if (e.key === 'Escape') e.currentTarget.blur();
                if (reorderable && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !isGhost) {
                  const to = r + (e.key === 'ArrowUp' ? -1 : 1);
                  if (to >= 0 && to < rows.length) { moveRow(r, to); focusCell(to, c); }
                }
              };
              if (col.type === 'pick') return <PickCell key={col.key} cell={cell} col={col} value={row[col.key] ?? ''} onCommit={(v) => { if (v !== (row[col.key] ?? '')) setCells(r, { [col.key]: v }); }} onKeyDown={nav} />;
              if (col.type === 'amount') return <AmountCell currency={col.currency} key={col.key} cell={cell} value={row[col.key] ?? ''} onCommit={(v) => { if (v !== String(row[col.key] ?? '')) setCells(r, { [col.key]: v }); }} onKeyDown={nav} />;
              if (col.type === 'check') return (
                <button key={col.key} type="button" data-sheet={id} data-r={r} data-c={c} className={`sheet-cell sheet-check${row[col.key] ? ' on' : ''}`} role="checkbox" aria-checked={!!row[col.key]}
                  aria-label={`${col.label}, row ${r + 1}`} disabled={locked || isGhost} onClick={() => setCells(r, col.onToggle ? col.onToggle(row) : { [col.key]: !row[col.key] })} onKeyDown={nav}>
                  {row[col.key] ? <Check size={14} /> : null}
                </button>
              );
              if (col.type === 'date') return <input key={col.key} {...cell} type="date" value={row[col.key] ?? ''} onChange={(e) => e.target.value && setCells(r, { [col.key]: e.target.value })} onKeyDown={nav} />;
              return <input key={col.key} {...cell} type="text" value={row[col.key] ?? ''} autoComplete="off" onChange={(e) => setCells(r, { [col.key]: e.target.value })} onKeyDown={nav} />;
            };
            return (
              <>
                {main.map(renderCell)}
                {!readOnly && (isGhost || locked
                  ? <span />
                  : <button type="button" className="sheet-del" aria-label={`Remove row ${r + 1}`} tabIndex={-1} onClick={() => remove(r)}><X size={13} /></button>)}
                {under.length > 0 && <div className="sheet-under" style={{ gridTemplateColumns: under.map((c) => (c.type === 'date' ? '132px' : 'minmax(0, 1fr)')).join(' ') }}>{under.map(renderCell)}</div>}
              </>
            ); })()}
          </div>
        );
      })}
      {(footer || removed) && (
        <div className="sheet-foot" style={{ minWidth }}>
          {removed
            ? <span>{tr("Removed “")}{rowLabel(removed.row) || `row ${removed.index + 1}`}” · <button type="button" className="sheet-undo" onClick={undo}>{tr("Undo")}</button></span>
            : <span />}
          {footer}
        </div>
      )}
    </div>
  );
}

/* Completes as you type; commits on Enter / leaving the cell */
function PickCell({ cell, col, value, onCommit, onKeyDown }) {
  const options = col.choices ?? col.options ?? [];
  const label = (col.options ?? []).find((o) => o.value === value)?.label ?? (typeof value === 'string' ? value : '');
  const [text, setText] = useState(null);   // null: not editing
  const editing = useRef(null);
  const input = useRef(null);
  const selectFrom = useRef(null);   // highlight the completed part right after React updates the input
  const justFocused = useRef(false); // a click that focused the cell keeps it all selected (typing replaces it)
  useLayoutEffect(() => {
    if (selectFrom.current != null && input.current) { input.current.setSelectionRange(selectFrom.current, input.current.value.length); selectFrom.current = null; }
  });
  const commit = () => {
    if (editing.current == null) return;
    const t = editing.current.trim();
    editing.current = null; setText(null);
    if (!t) return onCommit('');
    const m = matchOption(options, t);
    if (m) return onCommit(m.value);
    if (col.onCreate) return onCommit(col.onCreate(t));
    // not a choice and new values aren't allowed: keep what was there
  };
  return (
    <input {...cell} ref={input} type="text" autoComplete="off" value={text ?? label}
      onFocus={(e) => { editing.current = label; setText(label); e.target.select(); justFocused.current = true; }}
      onMouseUp={(e) => { if (justFocused.current) { e.preventDefault(); justFocused.current = false; } }}
      onChange={(e) => {
        const t = e.target.value;
        const deleting = e.nativeEvent?.inputType?.startsWith('delete');
        const m = !deleting && completeOption(options, t);
        if (m && m.label.length > t.length) {
          // Set it on the input right now too: when the completion is the same as last
          // keystroke's ("K" → Kiran, "Ki" → Kiran) React has nothing to re-render
          e.target.value = m.label; e.target.setSelectionRange(t.length, m.label.length);
          editing.current = m.label; setText(m.label); selectFrom.current = t.length;
        } else { editing.current = t; setText(t); }
      }}
      onPaste={(e) => { cell.onPaste(e); if (e.defaultPrevented) { editing.current = null; setText(null); } }}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Tab') commit(); onKeyDown(e); }} />
  );
}

/* Numbers and sums; commits on Enter / leaving the cell */
function AmountCell({ cell, value, currency, onCommit, onKeyDown }) {
  const [text, setText] = useState(null);
  const justFocused = useRef(false);
  const editing = useRef(null);
  const commit = () => {
    if (editing.current == null) return;
    const t = editing.current; editing.current = null; setText(null);
    if (!t.trim()) return onCommit('');
    const n = evalAmount(t, currency);
    onCommit(Number.isFinite(n) && n >= 0 ? String(n) : String(value ?? ''));
  };
  return (
    <input {...cell} type="text" inputMode="decimal" autoComplete="off" value={text ?? String(value ?? '')} style={{ textAlign: 'right', fontWeight: 700 }}
      onFocus={(e) => { editing.current = String(value ?? ''); setText(String(value ?? '')); e.target.select(); justFocused.current = true; }}
      onMouseUp={(e) => { if (justFocused.current) { e.preventDefault(); justFocused.current = false; } }}
      onChange={(e) => { const t = e.target.value; if (/^[\d.,+\-*/\s₹$€£¥₩₫₱₦₪฿]*$/.test(t)) { editing.current = t; setText(t); } }}
      onPaste={(e) => { cell.onPaste(e); if (e.defaultPrevented) { editing.current = null; setText(null); } }}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Tab') commit(); onKeyDown(e); }} />
  );
}
