// ─── BigAmount ───────────────────────────────────────────────────
// The app's headline figure (Stats timeline, page summaries): the symbol
// small and raised, the rupees large, the paise small — ₹5,809.74.
import { currencySymbol, moneyScale } from '../utils/money';

export default function BigAmount({ value = 0, size = 46, color, paise = true, currency, id }) {
  const neg = value < 0;
  const abs = Math.abs(Number(value) || 0);
  const scale = moneyScale(currency);
  const units = Math.round(abs * scale);   // rounded once, so 5.999 is 6.00 and never 5.100
  const whole = Math.floor(units / scale).toLocaleString('en-IN');
  const p = String(units % scale).padStart(scale === 1000 ? 3 : 2, '0');
  const sym = currencySymbol(currency);
  return (
    <span id={id} className="tl-big" style={{ fontSize: size, ...(color ? { color } : {}) }} aria-label={`${neg ? 'minus ' : ''}${sym}${whole}.${p}`}>
      {neg && <span className="tl-minus">−</span>}
      <span className="tl-sym">{sym}</span>
      <span>{whole}</span>
      {paise && <span className="tl-paise">.{p}</span>}
    </span>
  );
}
