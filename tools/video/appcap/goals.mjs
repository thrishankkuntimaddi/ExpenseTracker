// Drive the real Goals screen (demo mode): create goals, add money to them, save screenshots.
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
const dump = () => p.evaluate(() => [...document.querySelectorAll('button,input,select')].filter(e => e.offsetParent).map(e => `${e.tagName}#${e.id}|${(e.innerText || e.placeholder || '').replace(/\s+/g, ' ').slice(0, 40)}`).join('\n'));
await p.goto('http://localhost:5198/?demo=1', { waitUntil: 'networkidle2' }); await wait(1500);
await p.evaluate(() => document.getElementById('explore-goals').click()); await wait(1200);
for (const g of CFG.goals) {
  await p.evaluate(() => document.getElementById('goal-add').click()); await wait(800);
  await typeIn('#goal-name', g.name); await typeIn('#goal-target', String(g.target));
  if (g.monthly) await typeIn('#goal-monthly', String(g.monthly));
  if (g.held) await typeIn('#goal-held', g.held);
  await clickText('Create goal'); await wait(1000);
  if (g.add) {
    const id = await p.evaluate((n) => { const btns = [...document.querySelectorAll('button[id^="goal-contribute-"]')]; let best = null, bl = 1e9; btns.forEach(x => { let c = x; for (let i = 0; i < 10 && c; i++) { c = c.parentElement; if (c && c.innerText.includes(n)) { if (c.innerText.length < bl) { bl = c.innerText.length; best = x; } break; } } }); return best ? best.id : null; }, g.name);
    console.log('contribute', id);
    if (id) { await p.evaluate((i) => document.getElementById(i).click(), id); await wait(800); 
      const amt = 'add-amount';
      if (amt) { await typeIn('#' + amt, String(g.add)); await wait(200);
        const ok = await p.evaluate(() => { const el = [...document.querySelectorAll('button')].filter(e => e.offsetParent).reverse().find(e => /^(add|save)/i.test(e.innerText.trim()) && !/account|another/i.test(e.innerText)); if (el) { el.click(); return el.innerText; } });
        console.log('saved via', ok); await wait(900); }
    }
  }
}
// remove the demo's own Goa goal from view by scrolling our goals into place
await hideDemo(); await wait(300);
await p.screenshot({ path: `${OUT}/${CFG.prefix}.png` });
await b.close();
