"""Mix an episode from its cues.json: dialogue (with phone / inner-voice treatment), sfx, music moods, ambience.

    <venv>/bin/python tools/video/story/mix.py cues.json out.wav
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import sound as S  # noqa: E402

SR = S.SR


def load(p):
    a, sr = sf.read(p)
    a = a.mean(1) if a.ndim > 1 else a
    if sr != SR:
        a = signal.resample_poly(a, SR, sr)
    return a


def main(cues_path, out):
    C = json.load(open(cues_path))
    dur = C['duration']
    n = int(dur * SR) + SR
    bus = {k: np.zeros((2, n)) for k in ('vo', 'sfx', 'mus', 'amb')}

    def add(b, at, x, g=1.0, pan=0.0):
        x = np.asarray(x, float)
        if x.ndim == 1:
            l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            x = np.vstack([x * l * 1.414, x * r * 1.414])
        i = int(at * SR)
        if i >= n:
            return
        if i < 0:
            x = x[:, -i:]; i = 0
        m = min(x.shape[1], n - i)
        bus[b][:, i:i + m] += x[:, :m] * g

    for v in C['voices']:
        if not v.get('path'):
            continue
        a = load(v['path'])
        if v['kind'] == 'phone':
            a = S.bp(a, 320, 3400, 3) * 1.6
            a = np.tanh(a * 1.5) / 1.5
        elif v['kind'] == 'think':
            a = S.lp(a, 6500) * 0.85
            ir = np.random.default_rng(3).standard_normal(int(0.5 * SR)) * np.exp(-np.arange(int(0.5 * SR)) / SR * 9) * 0.03
            a = a + signal.fftconvolve(a, ir)[: len(a)]
        add('vo', v['t'], a, v.get('gain', 1.0))

    cache = {}
    for s in C['sfx']:
        f = S.SFX.get(s['name'])
        if not f:
            print('unknown sfx', s['name']); continue
        if s['name'] not in cache:
            cache[s['name']] = f()
        add('sfx', s['t'], cache[s['name']], s.get('gain', 1.0), s.get('pan', 0.0))

    # music: segments between mood changes
    ms = sorted(C['music'], key=lambda m: m['t'])
    for i, m in enumerate(ms):
        t1 = ms[i + 1]['t'] if i + 1 < len(ms) else dur
        if m['mood'] in (None, 'none', 'stop'):
            continue
        if m['mood'] == 'end':
            add('mus', m['t'], S.end_sting(), 1.0)
            continue
        seg = S.music(m['mood'], t1 - m['t'] + 0.6, seed=i)
        add('mus', m['t'], seg, 1.0)

    am = sorted(C['amb'], key=lambda m: m['t'])
    for i, a in enumerate(am):
        t1 = am[i + 1]['t'] if i + 1 < len(am) else dur
        x = S.ambience(a['amb'], t1 - a['t'] + 0.3)
        if len(x):
            f = min(len(x) // 4, int(0.25 * SR))
            if f > 0:
                x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
            add('amb', a['t'], x, 1.0)

    vo = bus['vo']
    env = S.lp(np.abs(vo).max(0), 5)
    duck = 1 - 0.6 * np.clip(env * 7, 0, 1)
    mus = bus['mus'] * duck * 0.55
    amb = bus['amb'] * (1 - 0.35 * np.clip(env * 7, 0, 1))
    dry = vo * 1.0 + bus['sfx'] * 0.8 + mus + amb
    ir_n = int(1.2 * SR)
    rng = np.random.default_rng(9)
    ir = rng.standard_normal((2, ir_n)) * np.exp(-np.arange(ir_n) / SR * 5)
    ir = np.vstack([S.lp(ir[0], 6000), S.lp(ir[1], 6000)]) * 0.02
    send = mus * 0.8 + bus['sfx'] * 0.35 + vo * 0.08
    wet = np.vstack([signal.fftconvolve(send[c], ir[c])[:n] for c in range(2)])
    mixed = dry + wet * 1.6
    mixed = mixed[:, : int(dur * SR)]
    peak = np.max(np.abs(mixed)) + 1e-9
    mixed = np.tanh(mixed / peak * 1.15) * 0.9
    raw = str(out) + '.raw.wav'
    sf.write(raw, mixed.T, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', str(out)], check=True)
    Path(raw).unlink()


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
