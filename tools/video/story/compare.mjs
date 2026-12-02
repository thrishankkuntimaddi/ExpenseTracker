// Build comparison video C<k> (1920x1080, 60 fps): intro → WITHOUT IT (A) → cliffhanger → WITH IT (B) → side-by-side result → end card.
//   node tools/video/story/compare.mjs 1
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const WORK = path.join(os.homedir(), 'Documents/Content Videos/_work');
const OUTROOT = path.join(os.homedir(), 'Documents/Content Videos/Expense Tracker');
const PY = path.join(WORK, 'venv/bin/python');
const require = createRequire(path.join(WORK, 'node/'));
const puppeteer = require('puppeteer-core');

import { PAIRS } from './pairs.mjs';

const k = +process.argv[2];
const P = PAIRS[k];
const code = 'C' + k, slot = 3 * k, left = 30 - slot;
const dir = path.join(WORK, 'ep', code);
fs.mkdirSync(dir, { recursive: true });
const DESK = path.join(os.homedir(), 'Desktop');
const find = (c) => { for (const root of [OUTROOT, DESK]) { const d = fs.readdirSync(root).find((x) => x.startsWith(c + '_')); if (!d) continue; const f = fs.readdirSync(path.join(root, d)).find((x) => x.endsWith('_1080x1920.mp4') && !x.includes('Compared')); if (f) return path.join(root, d, f); } throw new Error('no Short for ' + c); };
const A = find(P.a[0]), B = find(P.b[0]);
const dur = (f) => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.toString().trim();
const dA = dur(A) - 3.2, dB = dur(B) - 3.2;   // drop each Short's own end card
const run = (args) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' }); if (r.status) throw new Error('ffmpeg failed'); };

// last story frames for the results card
const coverAt = (c) => +(fs.readFileSync(path.join(HERE, 'episodes', c + '.js'), 'utf8').match(/coverAt:\s*([\d.]+)/) || [0, 8])[1];
run(['-ss', String(coverAt(P.a[0])), '-i', A, '-frames:v', '1', path.join(dir, 'lastA.png')]);
run(['-ss', String(coverAt(P.b[0])), '-i', B, '-frames:v', '1', path.join(dir, 'lastB.png')]);

// cards
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto('file://' + path.join(HERE, 'cards.html'), { waitUntil: 'load' });
const shot = async (id, d, name) => { await page.evaluate((i, x) => window.show(i, x), id, d); await page.screenshot({ path: path.join(dir, name) }); };
await shot('intro', { 'i-k': `EP ${String(slot).padStart(2, '0')} · ${P.feature.toUpperCase()}`, 'i-t': P.title, 'i-s': 'Same problem. Two families of habits.' }, 'intro.png');
await shot('sideA', { 'a-t': P.a[1], 'a-s': P.a[2], 'a-k': P.feature.toUpperCase() }, 'bgA.png');
await shot('sideB', { 'b-t': P.b[1], 'b-s': P.b[2], 'b-k': P.feature.toUpperCase() }, 'bgB.png');
await shot('cliff', { 'c-t': 'Now watch someone who kept track…' }, 'cliff.png');
await shot('results', { 'r-ai': 'file://' + path.join(dir, 'lastA.png'), 'r-bi': 'file://' + path.join(dir, 'lastB.png'), 'r-a': P.ra, 'r-b': P.rb, 'r-f': P.feature }, 'results.png');
await shot('end', { 'e-n': String(left), 'e-l': left ? 'left :)' : 'LAUNCH!' }, 'end.png');
await browser.close();

// card audio
const CARDS = [['intro', 5.0, 'hopeful', 'whoosh'], ['cliff', 3.6, 'tense', 'flashback'], ['results', 10.0, 'warm', 'chime'], ['end', 4.2, 'end', 'chime']];
spawnSync(PY, ['-c', `
import sys; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..'))})
import sound as S, numpy as np, soundfile as sf
for name, d, mood, fx in ${JSON.stringify(CARDS)}:
    n = int(d * S.SR)
    m = S.end_sting()[:, :n] if mood == 'end' else S.music(mood, d, seed=3)
    out = np.zeros((2, n)); out[:, :m.shape[1]] += m[:, :n] * 0.6
    x = S.SFX[fx](); out[:, :min(n, len(x))] += x[:n] * 0.8
    out = out / (np.max(np.abs(out)) + 1e-9) * 0.5
    sf.write(${JSON.stringify(dir)} + '/' + name + '.wav', out.T, S.SR)
`], { stdio: 'inherit' });

// segments (identical encode settings so they concat cleanly)
const V = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2'];
const card = (name, d) => run(['-loop', '1', '-framerate', '60', '-t', String(d), '-i', path.join(dir, name + '.png'), '-i', path.join(dir, name + '.wav'),
  '-vf', `fade=in:st=0:d=0.3,fade=out:st=${d - 0.3}:d=0.3`, '-af', `afade=in:d=0.2,afade=out:st=${d - 0.4}:d=0.4,loudnorm=I=-16:TP=-1.5`, '-shortest', ...V, path.join(dir, `seg_${name}.mp4`)]);
const part = (bg, src, d, name) => run(['-loop', '1', '-framerate', '60', '-i', path.join(dir, bg), '-t', String(d), '-i', src,
  '-filter_complex', `[1:v]scale=550:978[s];[0:v][s]overlay=685:51:shortest=1,fade=in:st=0:d=0.3,fade=out:st=${d - 0.35}:d=0.35[v]`, '-map', '[v]', '-map', '1:a',
  '-af', `afade=out:st=${d - 0.5}:d=0.5`, '-t', String(d), ...V, path.join(dir, `seg_${name}.mp4`)]);
card('intro', 5.0);
part('bgA.png', A, dA, 'A');
card('cliff', 3.6);
part('bgB.png', B, dB, 'B');
card('results', 10.0);
card('end', 4.2);
const list = ['intro', 'A', 'cliff', 'B', 'results', 'end'].map((s) => `file '${path.join(dir, `seg_${s}.mp4`)}'`).join('\n');
fs.writeFileSync(path.join(dir, 'concat.txt'), list);
const cname = `${code}_${P.feature.replace(/[^A-Za-z]/g, '')}Compared`;
const outDir = fs.existsSync(path.join(DESK, cname)) ? path.join(DESK, cname) : path.join(OUTROOT, cname);
fs.mkdirSync(outDir, { recursive: true });
const final = path.join(outDir, `${code}_${P.feature.replace(/[^A-Za-z]/g, '')}Compared_1920x1080.mp4`);
run(['-f', 'concat', '-safe', '0', '-i', path.join(dir, 'concat.txt'), '-c', 'copy', '-movflags', '+faststart', final]);
// thumbnail: the results card at 1280x720
run(['-i', path.join(dir, 'results.png'), '-vf', 'scale=1280:720', '-q:v', '2', path.join(outDir, `${code}_Thumbnail.jpg`)]);
console.log(`DONE ${final}  (${dur(final).toFixed(1)} s)`);
