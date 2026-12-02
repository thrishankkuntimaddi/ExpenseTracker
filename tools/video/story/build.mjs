// Build one story Short end to end:
//   node tools/video/story/build.mjs A1            → voices, cues, stills sheet, full render, mix, mux, cover
//   node tools/video/story/build.mjs A1 --stills   → voices + a contact sheet of stills only (fast QA)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { spawnSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const WORK = path.join(os.homedir(), 'Documents/Content Videos/_work');
const OUTROOT = path.join(os.homedir(), 'Documents/Content Videos/Expense Tracker');
const PY = path.join(WORK, 'venv/bin/python');
const require = createRequire(path.join(WORK, 'node/'));
const puppeteer = require('puppeteer-core');

const code = process.argv[2];
const stillsOnly = process.argv.includes('--stills');
const LAND = process.argv.includes('--land');
const VW = LAND ? 1920 : 1080, VH = LAND ? 1080 : 1920, SFX = LAND ? '_land' : '';
const epDir = path.join(WORK, 'ep', code);
fs.mkdirSync(epDir, { recursive: true });

// 1 · voiced lines (evaluate the episode in a sandbox with the player's line extractor)
const ctx = { window: {}, console };
ctx.window.window = ctx.window;
vm.createContext(ctx);
for (const f of ['lib.js', 'rig.js', 'cast.js', 'player.js', `episodes/${code}.js`]) {
  let src = fs.readFileSync(path.join(HERE, f), 'utf8');
  vm.runInContext(`(function(window){ var L=window.L, R=window.R, CAST=window.CAST, PLAYER=window.PLAYER; ${src}\n})(window)`, ctx);
}
const EP = ctx.window.EP;
const lines = ctx.window.PLAYER.lines(EP);
fs.writeFileSync(path.join(epDir, 'lines.json'), JSON.stringify(lines, null, 1));
let r = spawnSync(PY, [path.join(HERE, '..', 'voices.py'), '--batch', path.join(epDir, 'lines.json'), path.join(epDir, 'voices.json')], { stdio: 'inherit' });
if (r.status) process.exit(1);
fs.writeFileSync(path.join(epDir, 'voices.js'), 'window.VOICES=' + fs.readFileSync(path.join(epDir, 'voices.json'), 'utf8') + ';');
console.log(`  ${lines.length} lines voiced`);

// 2 · open the scene
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files', '--force-color-profile=srgb', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
page.on('console', (m) => console.log('  [page] ' + m.text()));
page.on('pageerror', (e) => console.log('  [pageerror] ' + e.message));
await page.goto('file://' + path.join(HERE, 'page.html') + '?ep=' + code + (LAND ? '&land=1' : ''), { waitUntil: 'load' });
await page.waitForFunction('window.scene && window.scene.ready === true', { timeout: 60000 });
const info = await page.evaluate(() => ({ duration: window.scene.duration, cues: window.scene.cues, shots: window.scene.shots }));
fs.writeFileSync(path.join(epDir, 'cues.json'), JSON.stringify(info.cues));
console.log(`  duration ${info.duration.toFixed(2)} s, ${info.shots.length} shots`);
if (info.duration < 60) console.log(`  !! UNDER 60 s (${info.duration.toFixed(1)})`);

// 3 · stills contact sheet (every shot's middle + a few extra)
const stillDir = path.join(epDir, 'stills' + SFX);
fs.mkdirSync(stillDir, { recursive: true });
const times = [];
info.shots.forEach(([, a, b]) => { times.push(a + 0.4, (a + b) / 2, b - 0.3); });
times.push(info.duration - 1.0);
let i = 0;
for (const t of times) { await page.evaluate((x) => window.scene.setTime(x), t); await page.screenshot({ path: path.join(stillDir, `s${String(i++).padStart(3, '0')}.png`) }); }
spawnSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(stillDir, 's*.png'), '-vf', (LAND ? 'scale=480:-1,tile=6x' + Math.ceil(times.length / 6) : 'scale=270:-1,tile=8x' + Math.ceil(times.length / 8)), '-frames:v', '1', path.join(epDir, 'sheet' + SFX + '.jpg')]);
console.log('  sheet → ' + path.join(epDir, 'sheet' + SFX + '.jpg'));
if (stillsOnly) { await browser.close(); process.exit(0); }

// 4 · render frames
const FPS = 60, n = Math.round(info.duration * FPS);
const silent = path.join(epDir, 'video' + SFX + '.mp4');
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const cdp = await page.createCDPSession();
const t0 = Date.now();
for (let f = 0; f < n; f++) {
  await page.evaluate((t) => window.scene.setTime(t), f / FPS);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((ok) => ff.stdin.once('drain', ok));
  if (f % 600 === 0) console.log(`  frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
await new Promise((ok) => ff.on('close', ok));

// 5 · cover frame (EP.cover = time) with title band
const ct = EP.coverAt ?? info.duration * 0.3;
await page.evaluate((x) => window.scene.setTime(x), ct);
await page.evaluate((title, tag) => {
  const svg = document.getElementById('v');
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const L = window.LAND, cx = L ? 960 : 540, y0 = L ? 760 : 1380;
  g.innerHTML = `<rect x="0" y="${y0}" width="${L ? 1920 : 1080}" height="${L ? 320 : 420}" fill="#1F1A17" opacity="0.92"/>
    <text x="${cx}" y="${y0 + (L ? 70 : 100)}" text-anchor="middle" font-family="Baloo" font-weight="700" font-size="40" letter-spacing="6" fill="#F7D23E">${tag}</text>
    <text x="${cx}" y="${y0 + (L ? 190 : 240)}" text-anchor="middle" font-family="Baloo" font-weight="800" font-size="${L ? 110 : (title.length > 18 ? 88 : 110)}" fill="#FFFFFF">${title}</text>
    <text x="${cx}" y="${y0 + (L ? 270 : 340)}" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="40" fill="#D9CFC0">Expense Tracker · powered by Poelys</text>`;
  svg.appendChild(g);
}, EP.coverTitle || EP.title, EP.tag || '');
const outDir = path.join(OUTROOT, `${code}_${EP.slug}`);
fs.mkdirSync(outDir, { recursive: true });
await page.screenshot({ path: path.join(epDir, 'cover' + SFX + '.png') });
await browser.close();
spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(epDir, 'cover' + SFX + '.png'), ...(LAND ? ['-vf', 'scale=1280:720'] : []), '-q:v', '2', path.join(outDir, LAND ? `${code}_Thumbnail_1280x720.jpg` : `${code}_Cover.jpg`)]);

// 6 · mix + mux
if (!LAND || !fs.existsSync(path.join(epDir, 'mix.wav'))) { r = spawnSync(PY, [path.join(HERE, 'mix.py'), path.join(epDir, 'cues.json'), path.join(epDir, 'mix.wav')], { stdio: 'inherit' }); if (r.status) process.exit(1); }
const final = path.join(outDir, `${code}_${EP.slug}_${VW}x${VH}.mp4`);
spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', path.join(epDir, 'mix.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final], { stdio: 'inherit' });
console.log(`  DONE → ${final}  (${((Date.now() - t0) / 60000).toFixed(1)} min render)`);
