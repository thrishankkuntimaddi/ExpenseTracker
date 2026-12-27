// ─── Load Monthly Data — Manual Historical Import ─────────────────
import { useState, useCallback, useRef, useMemo } from 'react';
import { X, Upload, CheckCircle2, AlertCircle, Calendar, FileText, ChevronDown } from 'lucide-react';
import { getCurrentMonthValue, formatMonthLabel } from '../utils/periodHelpers';
import { dateInputToISO, localMonthKey } from '../utils/dateHelpers';
import { importId } from '../utils/importHelpers';
import { bulkImport } from '../services/firestore';
import { auth } from '../services/firebase';
import Portal from './Portal';
import { useEscape } from '../hooks/useEscape';

import { t as tr } from '../i18n';
import { moneyScale } from '../utils/money';
/* ── Parse text block: "[Day/Date] Name Amount" per line ── */
function parseEntries(text, selectedMonth) {
  if (!text || !selectedMonth) return [];
  const [defaultYear, defaultMonth] = selectedMonth.split('-').map(Number);
  const daysInDefaultMonth = new Date(defaultYear, defaultMonth, 0).getDate();

  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => {
      const tokens = line.split(/\s+/);
      if (tokens.length < 2) return null;

      const lastToken = tokens[tokens.length - 1];
      const amount = Math.round(parseFloat(lastToken) * moneyScale()) / moneyScale();
      if (isNaN(amount) || amount <= 0) return null;

      let nameTokens = tokens.slice(0, tokens.length - 1);
      let dayNum = 1;
      let exactDateStr = null;

      if (nameTokens.length > 1) {
        const first = nameTokens[0];
        // Match day number: "1" to "31" or "01" to "31"
        if (/^\d{1,2}$/.test(first)) {
          const d = parseInt(first, 10);
          if (d >= 1 && d <= daysInDefaultMonth) {
            dayNum = d;
            nameTokens = nameTokens.slice(1);
          }
        }
        // Match YYYY-MM-DD
        else if (/^\d{4}-\d{2}-\d{2}$/.test(first)) {
          exactDateStr = first;
          nameTokens = nameTokens.slice(1);
        }
        // Match DD/MM/YYYY or DD-MM-YYYY
        else if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(first)) {
          const p = first.split(/[/-]/);
          const dd = p[0].padStart(2, '0');
          const mm = p[1].padStart(2, '0');
          const yyyy = p[2];
          exactDateStr = `${yyyy}-${mm}-${dd}`;
          nameTokens = nameTokens.slice(1);
        }
      }

      const name = nameTokens.join(' ').trim();
      if (!name) return null;

      let finalIsoDate, finalMonth;
      if (exactDateStr) {
        finalIsoDate = dateInputToISO(exactDateStr);
        finalMonth = exactDateStr.slice(0, 7);
      } else {
        const padDay = String(dayNum).padStart(2, '0');
        const padMonth = String(defaultMonth).padStart(2, '0');
        finalIsoDate = dateInputToISO(`${defaultYear}-${padMonth}-${padDay}`);
        finalMonth = selectedMonth;
      }

      return { name, amount, date: finalIsoDate, month: finalMonth };
    })
    .filter(Boolean);
}

/* ═══════════════════════════════════════════════════════════════ */
export default function LoadMonthlyData({
  onClose,
  transactions = [], income = [],
}) {
  const currentMonth = getCurrentMonthValue();

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [incomeText,    setIncomeText]    = useState('');
  const [expenseText,   setExpenseText]   = useState('');
  const [status,        setStatus]        = useState('idle');
  const [errorMsg,      setErrorMsg]      = useState('');
  const overlayRef = useRef(null);

  /* ── Live preview (derived — no effect/state needed) ── */
  const preview = useMemo(() => {
    const incEntries = parseEntries(incomeText, selectedMonth);
    const expEntries = parseEntries(expenseText, selectedMonth);
    return {
      income:   incEntries.length,
      expense:  expEntries.length,
      total:    incEntries.length + expEntries.length,
      incTotal: incEntries.reduce((s, e) => s + e.amount, 0),
      expTotal: expEntries.reduce((s, e) => s + e.amount, 0),
    };
  }, [incomeText, expenseText, selectedMonth]);

  /* ── Escape key / Android back ── */
  useEscape(onClose);

  /* ── Already-imported check (read-only info) ── */
  const alreadyImported = useMemo(() => {
    if (!selectedMonth) return false;
    return [...transactions, ...income].some(
      item => localMonthKey(item.date) === selectedMonth
    );
  }, [selectedMonth, transactions, income]);

  const handleImport = useCallback(async () => {
    setErrorMsg('');

    const incEntries = parseEntries(incomeText, selectedMonth);
    const expEntries = parseEntries(expenseText, selectedMonth);

    if (incEntries.length === 0 && expEntries.length === 0) {
      setErrorMsg('Please enter at least one valid income or expense entry.');
      return;
    }

    const uid = auth.currentUser?.uid;
    if (!uid) { setErrorMsg('You must be signed in to import.'); return; }

    // Stable ids → importing the same text twice overwrites, never duplicates
    const seen = {};
    const toRecord = (entry, type) => {
      const key = [type, entry.date.slice(0, 10), entry.name.toLowerCase(), entry.amount];
      const occ = seen[key.join('|')] = (seen[key.join('|')] ?? -1) + 1;
      return {
        id:     importId('monthly', key, occ),
        name:   entry.name,
        amount: entry.amount,
        type,
        date:   entry.date,
        month:  entry.month || selectedMonth,
      };
    };

    setStatus('importing');
    try {
      await bulkImport(uid, {
        income:       incEntries.map((e) => toRecord(e, 'income')),
        transactions: expEntries.map((e) => toRecord(e, 'expense')),
      });
      setStatus('success');
    } catch (err) {
      console.error('[LoadMonthlyData] Import failed:', err);
      setErrorMsg(`Import failed: ${err.message}. Re-running the import is safe (no duplicates).`);
      setStatus('error');
    }
  }, [selectedMonth, incomeText, expenseText]);

  const f = n => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n);

  /* ── Styles ── */
  const textAreaStyle = {
    width: '100%', minHeight: 120,
    padding: '10px 12px', borderRadius: 10,
    fontSize: 13, fontFamily: 'monospace',
    border: '1.5px solid var(--input-border)',
    background: 'var(--input-bg)', color: 'var(--text)',
    resize: 'vertical', outline: 'none', lineHeight: 1.7,
    transition: 'border-color 0.15s',
  };

  const canImport = status !== 'importing' && (preview?.total ?? 0) > 0;

  return (
    <Portal>
      <>
        {/* Backdrop */}
        <div
          ref={overlayRef}
          onClick={e => { if (e.target === overlayRef.current) onClose(); }}
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px', animation: 'lmd-fade-in 0.18s ease',
          }}
        >
          {/* Modal */}
          <div style={{
            background: 'var(--surface)', borderRadius: 20,
            border: '1px solid var(--border)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
            width: '100%', maxWidth: 500, maxHeight: '92vh',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            animation: 'lmd-slide-up 0.22s cubic-bezier(0.16,1,0.3,1)',
          }}>

            {/* Header */}
            <div style={{
              padding: '18px 20px 14px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
              flexShrink: 0,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'var(--accent-bg)', border: '1px solid var(--accent-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Upload size={16} style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                    {tr("Load Past Data")}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                    Import historical income &amp; expenses
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: 'var(--surface2)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--text-muted)', flexShrink: 0,
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--expense-bg)'; e.currentTarget.style.color = 'var(--expense)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px' }}>

              {status === 'success' ? (
                /* ── Success ── */
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', padding: '32px 16px', gap: 14, textAlign: 'center',
                }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: 20,
                    background: 'var(--income-bg)', border: '2px solid var(--income-border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <CheckCircle2 size={32} style={{ color: 'var(--income)' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: 17, fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                      {tr("Data Imported Successfully!")}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                    {formatMonthLabel(selectedMonth)} {tr("data has been saved.")}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {preview?.income > 0 && (
                      <span style={{ padding: '5px 12px', borderRadius: 20, background: 'var(--income-bg)', color: 'var(--income)', fontSize: 12, fontWeight: 700, border: '1px solid var(--income-border)' }}>
                        {preview.income} {tr("income entries")}
                      </span>
                    )}
                    {preview?.expense > 0 && (
                      <span style={{ padding: '5px 12px', borderRadius: 20, background: 'var(--expense-bg)', color: 'var(--expense)', fontSize: 12, fontWeight: 700, border: '1px solid var(--expense-border)' }}>
                        {preview.expense} {tr("expense entries")}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <button
                      onClick={() => { setStatus('idle'); setIncomeText(''); setExpenseText(''); setSelectedMonth(currentMonth); }}
                      style={{ padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 700, background: 'var(--surface2)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      {tr("Import Another")}
                    </button>
                    <button
                      onClick={onClose}
                      style={{ padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 700, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      {tr("Done")}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Month/Year Selector */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                      <Calendar size={11} />
                      Target Month &amp; Year
                    </label>
                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={e => setSelectedMonth(e.target.value)}
                      style={{
                        width: '100%', padding: '10px 14px',
                        borderRadius: 10, fontSize: 14, fontWeight: 700,
                        border: '1.5px solid var(--accent-border)',
                        background: 'var(--accent-bg)', color: 'var(--accent)',
                        outline: 'none', fontFamily: 'inherit',
                        cursor: 'pointer',
                      }}
                    />
                  </div>

                  {/* Already-imported info banner */}
                  {alreadyImported && (
                    <div style={{
                      padding: '8px 14px', borderRadius: 10, marginBottom: 14,
                      background: 'var(--income-bg)', border: '1px solid var(--income-border)',
                      fontSize: 11, color: 'var(--income)', fontWeight: 600,
                    }}>
                      {tr("ℹ️ Data already exists for")} {formatMonthLabel(selectedMonth)}{tr(". You can still add more entries.")}
                    </div>
                  )}

                  {/* Format hint */}
                  <div style={{ padding: '10px 14px', borderRadius: 10, background: 'var(--surface2)', border: '1px solid var(--border)', marginBottom: 14 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', margin: '0 0 4px' }}>
                      <FileText size={10} style={{ display: 'inline', marginRight: 4 }} />
                      {tr("Format:")} <code style={{ background: 'var(--surface3)', padding: '1px 5px', borderRadius: 4 }}>[Day] Name Amount</code> {tr("(one per line)")}
                    </p>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      • <span style={{ fontFamily: 'monospace', color: 'var(--text)' }}>{tr("01 Salary 25000")}</span> {tr("(Day 1 of selected month)")}<br/>
                      • <span style={{ fontFamily: 'monospace', color: 'var(--text)' }}>{tr("15 Rent 8000")}</span> {tr("(Day 15 of selected month)")}<br/>
                      • <span style={{ fontFamily: 'monospace', color: 'var(--text)' }}>{tr("Tea 15")}</span> {tr("(Defaults to Day 1)")}
                    </div>
                  </div>

                  {/* Income */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--income)', display: 'inline-block' }} />
                        {tr("Income")}
                      </span>
                      {preview?.income > 0 && (
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--income)', background: 'var(--income-bg)', padding: '2px 8px', borderRadius: 20, border: '1px solid var(--income-border)', textTransform: 'none' }}>
                          {preview.income} {tr("entries ·")} {f(preview.incTotal)}
                        </span>
                      )}
                    </label>
                    <textarea
                      placeholder={"01 Salary 25000\n15 Freelance 5000\n25 Bonus 2000"}
                      value={incomeText}
                      onChange={e => setIncomeText(e.target.value)}
                      style={textAreaStyle}
                      onFocus={e => (e.target.style.borderColor = 'var(--income)')}
                      onBlur={e => (e.target.style.borderColor = 'var(--input-border)')}
                    />
                  </div>

                  {/* Expenses */}
                  <div style={{ marginBottom: errorMsg ? 12 : 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--expense)', display: 'inline-block' }} />
                        {tr("Expenses")}
                      </span>
                      {preview?.expense > 0 && (
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--expense)', background: 'var(--expense-bg)', padding: '2px 8px', borderRadius: 20, border: '1px solid var(--expense-border)', textTransform: 'none' }}>
                          {preview.expense} {tr("entries ·")} {f(preview.expTotal)}
                        </span>
                      )}
                    </label>
                    <textarea
                      placeholder={"01 Rent 8000\n05 Electricity 1200\n12 Grocery 1500\n20 Tea 15"}
                      value={expenseText}
                      onChange={e => setExpenseText(e.target.value)}
                      style={textAreaStyle}
                      onFocus={e => (e.target.style.borderColor = 'var(--expense)')}
                      onBlur={e => (e.target.style.borderColor = 'var(--input-border)')}
                    />
                  </div>

                  {/* Error */}
                  {errorMsg && (
                    <div style={{ padding: '10px 14px', borderRadius: 10, marginTop: 12, background: 'var(--expense-bg)', border: '1.5px solid var(--expense-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertCircle size={14} style={{ color: 'var(--expense)', flexShrink: 0 }} />
                      <p style={{ fontSize: 12, color: 'var(--expense)', fontWeight: 600, margin: 0 }}>{errorMsg}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            {status !== 'success' && (
              <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexShrink: 0, background: 'var(--surface)' }}>
                <button
                  onClick={onClose}
                  style={{ flex: 1, padding: '11px', borderRadius: 10, fontSize: 13, fontWeight: 700, background: 'var(--surface2)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  {tr("Cancel")}
                </button>
                <button
                  onClick={handleImport}
                  disabled={!canImport}
                  style={{
                    flex: 2, padding: '11px', borderRadius: 10, fontSize: 13, fontWeight: 800,
                    background: canImport ? 'var(--accent)' : 'var(--surface2)',
                    color: canImport ? '#fff' : 'var(--text-muted)',
                    border: 'none', cursor: canImport ? 'pointer' : 'not-allowed',
                    fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (canImport) e.currentTarget.style.background = 'var(--accent-hover)'; }}
                  onMouseLeave={e => { if (canImport) e.currentTarget.style.background = 'var(--accent)'; }}
                >
                  {status === 'importing' ? (
                    <>
                      <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
                      {tr("Importing…")}
                    </>
                  ) : (
                    <>
                      <Upload size={14} />
                      {(preview?.total ?? 0) > 0 ? `Import ${preview.total} Entries` : tr("Import Data")}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        <style>{`
          @keyframes lmd-fade-in { from { opacity: 0; } to { opacity: 1; } }
          @keyframes lmd-slide-up {
            from { opacity: 0; transform: translateY(20px) scale(0.97); }
            to   { opacity: 1; transform: translateY(0)    scale(1);    }
          }
        `}</style>
      </>
    </Portal>
  );
}
