// Frame-exact renderer for the story scenes. Loads a scene HTML that exposes window.scene = { ready, duration, setTime(t) },
// steps its clock one frame at a time in headless Chrome and pipes PNG frames into ffmpeg.
//
//   node tools/video/render.mjs tools/video/scenes/ep01_test.html out.mp4 [--w 1080 --h 1920 --fps 60] [--from s --to s] [--preview]
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import os from 'node:os';

const require = createRequire(path.join(os.homedir(), 'Documents/Content Videos/_work/node/'));
const puppeteer = require('puppeteer-core');

const a = process.argv.slice(2);
const opt = (k, d) => (a.includes(`--${k}`) ? a[a.indexOf(`--${k}`) + 1] : d);
const pos = [];
for (let i = 0; i < a.length; i++) { if (a[i] === '--preview') continue; if (a[i].startsWith('--')) { i++; continue; } pos.push(a[i]); }
const [scene, out] = pos;
const W = +opt('w', 1080), H = +opt('h', 1920), FPS = +opt('fps', 60);
const preview = a.includes('--preview');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files', '--force-color-profile=srgb', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
page.on('console', (m) => console.log(`  [page] ${m.text()}`));
page.on('pageerror', (e) => console.log(`  [pageerror] ${e.message}`));
await page.goto('file://' + path.resolve(scene) + `?w=${W}&h=${H}`, { waitUntil: 'load' });
await page.waitForFunction('window.scene && window.scene.ready === true', { timeout: 60000 });
const dur = await page.evaluate('window.scene.duration');
const t0 = +opt('from', 0), t1 = +opt('to', dur);
const n = Math.round((t1 - t0) * FPS);

const enc = preview ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22'] : ['-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-tune', 'animation'];
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
  ...enc, '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const cdp = await page.createCDPSession();
const start = Date.now();
for (let f = 0; f < n; f++) {
  await page.evaluate((t) => window.scene.setTime(t), t0 + f / FPS);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 60 === 0) process.stdout.write(`\r  frame ${f}/${n}  ${((Date.now() - start) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await browser.close();
console.log(`\n  -> ${out} (${n} frames, ${((Date.now() - start) / 1000).toFixed(0)}s)`);
