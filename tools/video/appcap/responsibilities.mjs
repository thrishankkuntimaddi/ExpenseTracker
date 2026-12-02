// Drive the real Responsibilities screen (demo mode) and save screenshots. Usage: node responsibilities.mjs '<json cfg>'
import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
const require = createRequire(path.join(os.homedir(), 'Documents/Content Videos/_work/node/'));
const puppeteer = require('puppeteer-core');
const OUT = path.join(os.homedir(), 'Documents/Content Videos/_work/appshots');
const CFG = JSON.parse(process.argv[2]);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
p.on('pageerror', e => console.log('ERR', e.message));
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const clickText = (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('button')].filter(e => e.offsetParent).reverse().find(e => e.innerText.trim() === t); if (el) el.click(); return !!el; }, t);
const hideDemo = () => p.evaluate(() => { let n = document.getElementById('demo-signup'); while (n && n.parentElement && n.parentElement.innerText.length < 140) n = n.parentElement; if (n && n.innerText.includes('Demo')) n.style.display = 'none'; });
const typeIn = async (sel, txt) => { await p.focus(sel); await p.keyboard.down('Meta'); await p.keyboard.press('a'); await p.keyboard.up('Meta'); await p.keyboard.type(txt); };
await p.goto('http://localhost:5198/?demo=1', { waitUntil: 'networkidle2' }); await wait(1500);
await p.evaluate(() => document.getElementById('explore-responsibilities').click()); await wait(1200);
for (const r of CFG.items) {
  await p.evaluate(() => (document.getElementById('resp-add') || document.getElementById('resp-empty-add')).click()); await wait(800);
  await typeIn('#resp-title', r.title); await typeIn('#resp-total', String(r.total));
  if (r.for) await typeIn('#resp-for', r.for);
  if (r.to) await typeIn('#resp-to', r.to);
  await p.evaluate((id) => document.getElementById(id)?.click(), 'resp-plan-' + (r.plan || 'monthly')); await wait(300);
  const ok = await clickText('Add'); await wait(900);
  console.log('add', r.title, ok, await p.evaluate(() => !!document.getElementById('resp-title')));
}
await hideDemo(); await wait(400);
await p.screenshot({ path: `${OUT}/${CFG.prefix}_list.png` });
console.log((await p.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 700));
// open the first one, if it opens a detail
const opened = await p.evaluate((t) => { const el = [...document.querySelectorAll('button,[role=button],div')].find(e => e.offsetParent && e.innerText.trim().startsWith(t) && e.innerText.length < 200); if (el) { el.click(); return true; } return false; }, CFG.items[0].title);
await wait(900); await hideDemo();
await p.screenshot({ path: `${OUT}/${CFG.prefix}_detail.png` });
console.log('opened', opened);
await b.close();
