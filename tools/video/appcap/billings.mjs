// Drive the real Billings screen (capture server :5198) and save phone screenshots for the videos.
import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
const require = createRequire(path.join(os.homedir(), 'Documents/Content Videos/_work/node/'));
const puppeteer = require('puppeteer-core');
const OUT = path.join(os.homedir(), 'Documents/Content Videos/_work/appshots');
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
p.on('pageerror', e => console.log('ERR', e.message));
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const clickText = (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('button')].find(e => e.offsetParent && e.innerText.trim().startsWith(t)); if (el) el.click(); return !!el; }, t);
const hideDemo = () => p.evaluate(() => { let n = document.getElementById('demo-signup'); while (n && n.parentElement && n.parentElement.innerText.length < 140) n = n.parentElement; if (n && n.innerText.includes('Demo')) n.style.display = 'none'; });
await p.goto('http://localhost:5198/?demo=1', { waitUntil: 'networkidle2' }); await wait(1500);
await p.evaluate(() => document.getElementById('explore-external').click()); await wait(1200);
await clickText('Start a billing'); await wait(700);
await p.focus('input[placeholder^="Session Name"]'); await p.keyboard.type('November groceries'); await wait(200);
await clickText('Create Session'); await wait(1200);
const items = [['Rice 25 kg', '1450'], ['Toor dal 2 kg', '320'], ['Sunflower oil 5 L', '780'], ['Sugar 2 kg', '96'], ['Soap & detergent', '340'], ['Tea powder', '210'], ['Ammamma\'s sweets', '180']];
for (let i = 0; i < items.length; i++) {
  await p.focus(`input[aria-label="Item, row ${i + 1}"]`); await p.keyboard.type(items[i][0]);
  await p.focus(`input[aria-label="Amount ₹, row ${i + 1}"]`); await p.keyboard.down('Meta'); await p.keyboard.press('a'); await p.keyboard.up('Meta'); await p.keyboard.type(items[i][1]);
  await wait(250);
}
await p.evaluate(() => document.activeElement.blur()); await wait(600); await hideDemo();
await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${OUT}/billing_edit.png` });
await p.evaluate(() => { const s = document.querySelector('.tab-body') || document.scrollingElement; s.scrollTop = 520; }); await wait(400);
await p.screenshot({ path: `${OUT}/billing_edit2.png` });
await clickText('Close Billing'); await wait(900); await hideDemo();
await p.screenshot({ path: `${OUT}/billing_close.png` });
const btns = await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(Boolean));
console.log(btns.join(' | '));
const ok = await p.evaluate(() => { const c = [...document.querySelectorAll('button')].filter(e => e.offsetParent).reverse().find(e => /close|confirm|yes/i.test(e.innerText) && !/cancel/i.test(e.innerText)); if (c) { c.click(); return c.innerText; } return null; });
console.log('confirm:', ok); await wait(1500); await hideDemo();
await p.evaluate(() => { const s = document.querySelector('.tab-body') || document.scrollingElement; s.scrollTop = 0; });
await p.screenshot({ path: `${OUT}/billing_list.png` });
await b.close();
