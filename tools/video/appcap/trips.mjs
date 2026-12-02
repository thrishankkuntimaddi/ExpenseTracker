// Drive the real Trips screen (capture server :5198): a 4-person trip, every payment entered, then the settlement.
import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
const require = createRequire(path.join(os.homedir(), 'Documents/Content Videos/_work/node/'));
const puppeteer = require('puppeteer-core');
const OUT = path.join(os.homedir(), 'Documents/Content Videos/_work/appshots');
const CFG = process.argv[2] ? JSON.parse(process.argv[2]) : { name: 'Coorg team trip', people: 'Arjun, Vikram, Priya, Sharma sir', prefix: 'trip',
  rows: [['Vikram', 'Fuel', '3200'], ['Arjun', 'Homestay', '6400'], ['Priya', 'Food · day 1', '2100'], ['Sharma sir', 'Coffee estate tour', '1600'], ['Arjun', 'Dinner', '2400'], ['Priya', 'Toll & parking', '480'], ['Vikram', 'Breakfast', '900']] };
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
p.on('pageerror', e => console.log('ERR', e.message));
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const clickText = (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('button')].find(e => e.offsetParent && e.innerText.trim().includes(t)); if (el) el.click(); return !!el; }, t);
const hideDemo = () => p.evaluate(() => { let n = document.getElementById('demo-signup'); while (n && n.parentElement && n.parentElement.innerText.length < 140) n = n.parentElement; if (n && n.innerText.includes('Demo')) n.style.display = 'none'; });
const typeIn = async (sel, txt) => { await p.focus(sel); await p.keyboard.down('Meta'); await p.keyboard.press('a'); await p.keyboard.up('Meta'); await p.keyboard.type(txt); };
const scrollTo = (y) => p.evaluate((y) => { const s = document.querySelector('.tab-body') || document.scrollingElement; s.scrollTop = y; window.scrollTo(0, y); }, y);
await p.goto('http://localhost:5198/?demo=1', { waitUntil: 'networkidle2' }); await wait(1500);
await p.evaluate(() => document.getElementById('explore-trips').click()); await wait(1200);
await clickText('Start a trip'); await wait(800);
await typeIn('input[placeholder="Goa road trip"]', CFG.name);
await typeIn('input[placeholder^="Add names"]', CFG.people);
await clickText('Add'); await wait(400);
const removed = await p.evaluate(() => { const r = [...document.querySelectorAll('button[aria-label="Remove"]')].filter(e => e.offsetParent); if (r.length) { r[0].click(); return r.length; } return 0; });
console.log('remove buttons', removed); await wait(300);
await clickText('Create trip'); await wait(1500);
const rows = CFG.rows;
for (let i = 0; i < rows.length; i++) {
  await typeIn(`input[aria-label="Person, row ${i + 1}"]`, rows[i][0]); await wait(150); await p.keyboard.press('Enter');
  await typeIn(`input[aria-label="What, row ${i + 1}"]`, rows[i][1]);
  await typeIn(`input[aria-label="Amount ₹, row ${i + 1}"]`, rows[i][2]);
  await wait(250);
}
await p.evaluate(() => document.activeElement.blur()); await wait(800); await hideDemo();
await scrollTo(0); await wait(300); await p.screenshot({ path: `${OUT}/${CFG.prefix}_people.png` });
const into = (re) => p.evaluate((src) => { const re = new RegExp(src, 'i'); const el = [...document.querySelectorAll('div,section,h2,h3,p,span,button')].find(e => e.offsetParent && re.test(e.innerText) && e.innerText.length < 200); if (el) el.scrollIntoView({ block: 'start' }); return !!el; }, re);
console.log('stats', await into('THE TRIP SO FAR')); await wait(400); await p.screenshot({ path: `${OUT}/${CFG.prefix}_rows.png` });
console.log('settle', await into('who pays whom|settle up|pays whom')); await wait(400); await p.screenshot({ path: `${OUT}/${CFG.prefix}_whopays.png` });

const txt = await p.evaluate(() => document.body.innerText.slice(0, 1500));
console.log(txt.replace(/\n+/g, ' | ').slice(0, 900));
await b.close(); process.exit(0);
await clickText('Close trip'); await wait(1000); await hideDemo();
await p.screenshot({ path: `${OUT}/${CFG.prefix}_settle.png` });
console.log((await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(Boolean))).join(' | '));
await b.close();
