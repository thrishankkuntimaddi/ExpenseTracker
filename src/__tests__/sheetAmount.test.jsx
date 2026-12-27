// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import Sheet from '../components/Sheet';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

/** Types into the sheet's first amount cell and returns the value it commits. */
async function typed(text, currency) {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  let rows = [{ id: 'r1', amount: '' }];
  const columns = [{ key: 'amount', label: 'Amount', type: 'amount', currency, width: '90px' }];
  await act(async () => root.render(<Sheet id="s" rows={rows} onChange={(r) => { rows = typeof r === 'function' ? r(rows) : r; }} makeRow={() => ({ id: 'new', amount: '' })} rowLabel={() => 'row'} columns={columns} />));
  const input = host.querySelector('input');
  await act(async () => input.focus());
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => input.blur());
  await act(async () => root.unmount());
  host.remove();
  return rows[0].amount;
}

describe('an amount typed into a sheet', () => {
  it('is worked out and kept to what the currency holds', async () => {
    expect(await typed('10/3', 'INR')).toBe('3.33');
    expect(await typed('10/3', 'KWD')).toBe('3.333');
  });
});
