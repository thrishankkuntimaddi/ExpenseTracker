// Vertical Short version of comparison C<k> (1080x1920, 60 fps, under 3 min):
// title card → WITHOUT IT Short → cliffhanger → WITH IT Short → stacked results → countdown end card.
// Tags use the release slot (C1 = EP 03, C2 = EP 06 … C10 = EP 30). The landscape comparison is left untouched.
//   node tools/video/story/compare_short.mjs 3
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { PAIRS } from './pairs.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const WORK = path.join(os.homedir(), 'Documents/Content Videos/_work');
const OUTROOT = path.join(os.homedir(), 'Documents/Content Videos/Expense Tracker');
const DESK = path.join(os.homedir(), 'Desktop');
const PY = path.join(WORK, 'venv/bin/python');
const require = createRequire(path.join(WORK, 'node/'));
const puppeteer = require('puppeteer-core');

const k = +process.argv[2];
const P = PAIRS[k];
const code = 'C' + k, slot = 3 * k, left = 30 - slot, ep = String(slot).padStart(2, '0');
const feat = P.feature.replace(/[^A-Za-z]/g, '');
const dir = path.join(WORK, 'ep', code + '_short');
fs.mkdirSync(dir, { recursive: true });
// the comparison folder lives in Expense Tracker, or was moved to the Desktop
const outDir = [path.join(OUTROOT, `${code}_${feat}Compared`), path.join(DESK, `${code}_${feat}Compared`)].find((d) => fs.existsSync(d)) || path.join(OUTROOT, `${code}_${feat}Compared`);
fs.mkdirSync(outDir, { recursive: true });

const find = (c) => { for (const root of [OUTROOT, DESK]) { const d = fs.readdirSync(root).find((x) => x.startsWith(c + '_')); if (!d) continue; const f = fs.readdirSync(path.join(root, d)).find((x) => x.endsWith('_1080x1920.mp4')); if (f) return path.join(root, d, f); } throw new Error('no Short for ' + c); };
const A = find(P.a[0]), B = find(P.b[0]);
const dur = (f) => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.toString().trim();
const run = (args) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' }); if (r.status) throw new Error('ffmpeg failed'); };
const dA = dur(A) - 3.2, dB = dur(B) - 3.2;   // drop each Short's own end card

// card lengths, trimmed if needed to stay under YouTube's 3-minute Shorts limit
let T = { intro: 4.0, cliff: 3.2, results: 8.0, end: 3.6 };
const total = () => T.intro + dA + T.cliff + dB + T.results + T.end;
if (total() > 178.5) { T = { intro: 3.0, cliff: 2.4, results: 6.5, end: 3.2 }; }
if (total() > 178.5) throw new Error(`too long for a Short: ${total().toFixed(1)} s`);

const coverAt = (c) => +(fs.readFileSync(path.join(HERE, 'episodes', c + '.js'), 'utf8').match(/coverAt:\s*([\d.]+)/) || [0, 8])[1];
run(['-ss', String(coverAt(P.a[0])), '-i', A, '-frames:v', '1', path.join(dir, 'frameA.png')]);
run(['-ss', String(coverAt(P.b[0])), '-i', B, '-frames:v', '1', path.join(dir, 'frameB.png')]);

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
await page.goto('file://' + path.join(HERE, 'cards_v.html'), { waitUntil: 'load' });
const shot = async (id, d, name) => { await page.evaluate((i, x) => window.show(i, x), id, d); await page.screenshot({ path: path.join(dir, name) }); };
const tag = `EP ${ep} · ${P.feature.toUpperCase()} · COMPARED`;
await shot('intro', { 'i-ep': `EP ${ep}`, 'i-k': `${P.feature.toUpperCase()} · WITH vs WITHOUT`, 'i-t': P.title, 'i-s': 'Same problem. Two families of habits.' }, 'intro.png');
await shot('cliff', {}, 'cliff.png');
await shot('results', { 'r-ep': tag, 'r-ai': 'file://' + path.join(dir, 'frameA.png'), 'r-bi': 'file://' + path.join(dir, 'frameB.png'), 'r-a': P.ra, 'r-b': P.rb, 'r-f': 'Expense Tracker · powered by Poelys' }, 'results.png');
await shot('end', { 'e-n': String(left), 'e-l': left ? 'left :)' : 'LAUNCH!' }, 'end.png');
await browser.close();

spawnSync(PY, ['-c', `
import sys; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..'))})
import sound as S, numpy as np, soundfile as sf
for name, d, mood, fx in ${JSON.stringify([['intro', T.intro, 'hopeful', 'whoosh'], ['cliff', T.cliff, 'tense', 'flashback'], ['results', T.results, 'warm', 'chime'], ['end', T.end, 'end', 'chime']])}:
    n = int(d * S.SR)
    m = S.end_sting()[:, :n] if mood == 'end' else S.music(mood, d, seed=3)
    out = np.zeros((2, n)); out[:, :m.shape[1]] += m[:, :n] * 0.6
    x = S.SFX[fx](); out[:, :min(n, len(x))] += x[:n] * 0.8
    out = out / (np.max(np.abs(out)) + 1e-9) * 0.5
    sf.write(${JSON.stringify(dir)} + '/' + name + '.wav', out.T, S.SR)
`], { stdio: 'inherit' });

const V = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2'];
const card = (name, d) => run(['-loop', '1', '-framerate', '60', '-t', String(d), '-i', path.join(dir, name + '.png'), '-i', path.join(dir, name + '.wav'),
  '-vf', `fade=in:st=0:d=0.3,fade=out:st=${d - 0.3}:d=0.3`, '-af', `afade=in:d=0.2,afade=out:st=${d - 0.4}:d=0.4,loudnorm=I=-16:TP=-1.5`, '-shortest', ...V, path.join(dir, `seg_${name}.mp4`)]);
const part = (src, d, name) => run(['-t', String(d), '-i', src, '-vf', `fade=in:st=0:d=0.25,fade=out:st=${d - 0.35}:d=0.35`, '-af', `afade=out:st=${d - 0.5}:d=0.5`, ...V, path.join(dir, `seg_${name}.mp4`)]);
card('intro', T.intro); part(A, dA, 'A'); card('cliff', T.cliff); part(B, dB, 'B'); card('results', T.results); card('end', T.end);
fs.writeFileSync(path.join(dir, 'concat.txt'), ['intro', 'A', 'cliff', 'B', 'results', 'end'].map((s) => `file '${path.join(dir, `seg_${s}.mp4`)}'`).join('\n'));
const final = path.join(outDir, `${code}_${feat}Compared_1080x1920.mp4`);
run(['-f', 'concat', '-safe', '0', '-i', path.join(dir, 'concat.txt'), '-c', 'copy', '-movflags', '+faststart', final]);
run(['-i', path.join(dir, 'results.png'), '-q:v', '2', path.join(outDir, `${code}_Short_Cover.jpg`)]);

// posting text for the Short
const APP_URL = 'https://thrishankkuntimaddi.github.io/ExpenseTracker/';
const line = `${P.ra[0]} vs ${P.rb[0]}`;
const x = `${line}.\n\nSame problem, two habits. Watch both.\n\nTry it free 👇\n${APP_URL}\n\n${left} to launch :)`;
fs.writeFileSync(path.join(outDir, `${code}_Short_Text.md`), `# ${code} · ${P.feature} compared — Short (EP ${ep})

**Files**
- \`${code}_${feat}Compared_1080x1920.mp4\` — the Short (${dur(final).toFixed(0)} s, under 3 min)
- \`${code}_Short_Cover.jpg\` — Short cover
- The landscape comparison video in this folder is unchanged.

## YouTube Short
**Title**
${line} 😳 | ${P.feature}: with vs without #shorts

**Description**
EP ${ep} of "10 Stories. 10 Lives." — ${P.title.toLowerCase()} Both stories, back to back, then the result.

${P.a[1]}: ${P.a[2]}
${P.b[1]}: ${P.b[2]}

Everything in Expense Tracker is entered by you — no bank linking needed.
🌐 Try it free on the web (demo, no account): ${APP_URL}

${left ? left + ' videos to the full launch :)' : 'This is the last one — launch!'}

#ExpenseTracker #Poelys #PersonalFinance #MoneyHabits #IndianFamily #shorts

**Pinned comment**
Which side were you on before watching — honestly? 👇

## X (if posting the Short there)
*(${x.length} / 280)*

${x}
`);
console.log(`DONE ${final}  (${dur(final).toFixed(1)} s)`);
