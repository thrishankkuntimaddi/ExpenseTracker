// Drive the real Debts quick-entry table (demo mode) and save a screenshot.
import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
const require = createRequire(path.join(os.homedir(), 'Documents/Content Videos/_work/node/'));
const puppeteer = require('puppeteer-core');
const OUT = path.join(os.homedir(), 'Documents/Content Videos/_work/appshots');
const CFG = JSON.parse(process.argv[2]);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
p.on('pageerror', e => console.log('ERR', e.message));
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const hideDemo = () => p.evaluate(() => { let n = document.getElementById('demo-signup'); while (n && n.parentElement && n.parentElement.innerText.length < 140) n = n.parentElement; if (n && n.innerText.includes('Demo')) n.style.display = 'none'; });
const typeIn = async (sel, txt) => { await p.focus(sel); await p.keyboard.down('Meta'); await p.keyboard.press('a'); await p.keyboard.up('Meta'); await p.keyboard.type(txt); };
await p.goto('http://localhost:5198/?demo=1', { waitUntil: 'networkidle2' }); await wait(1500);
await p.evaluate(() => document.getElementById('explore-people').click()); await wait(1200);
for (let i = 0; i < CFG.rows.length; i++) {
  const [who, type, amt, note] = CFG.rows[i];
  await typeIn(`input[aria-label="Person, row ${i + 1}"]`, who); await wait(100);
  await typeIn(`input[aria-label="Type, row ${i + 1}"]`, type); await wait(100);
  await typeIn(`input[aria-label="Amount ₹, row ${i + 1}"]`, String(amt));
  if (note) await typeIn(`input[aria-label="Note, row ${i + 1}"]`, note);
  await wait(200);
}
await p.evaluate(() => document.activeElement.blur()); await wait(300);
console.log('save:', await p.evaluate(() => { const s = document.getElementById('debts-quick-save'); const t = s && s.innerText; s && s.click(); return t; }));
await wait(1500); await hideDemo();
if (CFG.expand) { await p.evaluate(() => { const el = [...document.querySelectorAll('button,div,span')].find(e => e.offsetParent && /^settled/i.test(e.innerText.trim()) && e.innerText.length < 30); el && el.click(); }); await wait(800); await p.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = 260; })); await wait(400); }
if (CFG.hideRavi) await p.evaluate(() => { const r = document.getElementById('debt-ravi'); if (r) r.style.display = 'none'; });
await p.screenshot({ path: `${OUT}/${CFG.prefix}.png` });
console.log((await p.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 900));
await b.close();
