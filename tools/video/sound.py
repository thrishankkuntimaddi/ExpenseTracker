"""Sound for the story Shorts: synthesised SFX, room tones and a small score, mixed under the Kokoro dialogue.

Every sound is generated here (no samples, no licences). mix(events, dur) -> stereo 48 kHz float array; dialogue is
side-chained so music and ambience duck under speech.
"""
from __future__ import annotations

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
RNG = np.random.default_rng(20)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env_adsr(n, a=0.005, r=0.2):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, 'highpass', fs=SR, output='sos'), x)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


# ─── instruments ────────────────────────────────────────────────
def keys(f, d, vel=0.5, bright=0.5):
    """soft electric-piano: a few decaying partials + tine + tremolo"""
    t = t_(d + 1.2)
    out = np.zeros_like(t)
    for k, a in [(1, 1), (2, 0.35 * bright + 0.1), (3, 0.12 * bright), (4, 0.05 * bright)]:
        out += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k * 0.9))
    out += 0.08 * bright * np.sin(2 * np.pi * f * 7.1 * t) * np.exp(-t * 18)
    out *= 1 + 0.06 * np.sin(2 * np.pi * 4.5 * t)
    e = np.ones_like(t); e[int(d * SR):] = np.exp(-np.arange(len(t) - int(d * SR)) / (0.25 * SR))
    return out * e * vel * env_adsr(len(t), 0.004, 0.05)


def pluck(f, vel=0.5, d=0.9):
    """Karplus-Strong-ish pizzicato"""
    n = int(d * SR)
    p = max(2, int(SR / f))
    buf = RNG.uniform(-1, 1, p) * 0.6
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.994
    return lp(out, 3500) * vel * env_adsr(n, 0.001, 0.15)


def pad(freqs, d, vel=0.2):
    t = t_(d)
    out = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            out += np.sin(2 * np.pi * ff * t + RNG.uniform(0, 6)) + 0.25 * np.sin(2 * np.pi * 2 * ff * t)
    out = lp(out, 1800)
    return out / len(freqs) * vel * env_adsr(len(t), 0.8, 1.2)


# ─── sfx ────────────────────────────────────────────────────────
def buzz(d=0.5):
    t = t_(d)
    gate = ((t % 0.25) < 0.17).astype(float)
    x = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.5 + np.sin(2 * np.pi * 330 * t) * 0.3
    return lp(x * lp(gate, 60), 900) * 0.35


def ping():
    out = np.zeros(int(1.6 * SR))
    for at, m in [(0, 88), (0.11, 95)]:
        t = t_(1.4)
        s = (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * 4.5)
        i = int(at * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out * 0.22


def shock():
    t = t_(1.6)
    thump = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 25)) * t) * np.exp(-t * 5) * 0.9
    stab = sum(keys(hz(m), 0.5, 0.45, 0.9)[:len(t)] for m in (36, 42, 48, 54))
    hit = hp(RNG.standard_normal(len(t)), 2000) * np.exp(-t * 30) * 0.25
    return (thump + stab + hit) * 0.55


def whoosh(d=0.35, lo=400, hi=3000, vel=0.3):
    n = int(d * SR)
    x = RNG.standard_normal(n)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return bp(x, lo, hi) * e * vel


def paper(vel=0.25):
    n = int(0.28 * SR)
    x = RNG.standard_normal(n)
    am = np.abs(np.sin(np.linspace(0, 9 * np.pi, n))) * np.linspace(1, 0.2, n)
    return bp(x, 1800, 7000) * am * vel


def tick(m=84, vel=0.15):
    t = t_(0.12)
    return (np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 60) + bp(RNG.standard_normal(len(t)), 3000, 8000) * np.exp(-t * 120) * 0.3) * vel


def thunk(vel=0.5):
    t = t_(0.5)
    return (np.sin(2 * np.pi * (70 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 12) + lp(RNG.standard_normal(len(t)), 900) * np.exp(-t * 25) * 0.6) * vel


def creak(vel=0.18):
    t = t_(0.55)
    f = 520 - 140 * t + 25 * np.sin(2 * np.pi * 11 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.3 + np.sin(ph)
    return bp(x, 400, 2400) * np.sin(np.linspace(0, np.pi, len(t))) * vel


def fan_tone(d, vel=0.06):
    n = int(d * SR)
    x = np.cumsum(RNG.standard_normal(n)); x = hp(x - np.mean(x), 30); x /= np.max(np.abs(x)) + 1e-9
    x = lp(x, 500)
    t = np.arange(n) / SR
    mod = 1 + 0.25 * np.sin(2 * np.pi * 4.3 * t)
    hum = 0.15 * np.sin(2 * np.pi * 100 * t)
    return (x * mod + hum) * vel


def crickets(d, vel=0.02):
    n = int(d * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f0, rate, ph in [(4400, 2.1, 0), (4700, 1.7, 1.3)]:
        g = (np.sin(2 * np.pi * rate * t + ph) > 0.55).astype(float) * (np.sin(2 * np.pi * 32 * t) > 0)
        out += np.sin(2 * np.pi * f0 * t) * lp(g, 200)
    return out * vel


# ─── mixer ──────────────────────────────────────────────────────
class Mix:
    def __init__(self, dur):
        self.n = int(dur * SR)
        self.bus = {k: np.zeros((2, self.n)) for k in ('vo', 'sfx', 'mus', 'amb')}

    def add(self, bus, at, x, gain=1.0, pan=0.0):
        x = np.asarray(x, float)
        if x.ndim == 1:
            l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            x = np.vstack([x * l * 1.414, x * r * 1.414])
        i = int(at * SR)
        if i >= self.n:
            return
        m = min(x.shape[1], self.n - i)
        self.bus[bus][:, i:i + m] += x[:, :m] * gain

    def voice(self, at, path, gain=1.0):
        a, sr = sf.read(path)
        if a.ndim > 1:
            a = a.mean(1)
        if sr != SR:
            a = signal.resample_poly(a, SR, sr)
        self.add('vo', at, a, gain)

    def render(self, reverb=0.18):
        vo = self.bus['vo']
        env = lp(np.abs(vo).max(0), 6)
        duck = 1 - 0.55 * np.clip(env * 6, 0, 1)
        mus = self.bus['mus'] * duck
        amb = self.bus['amb'] * (1 - 0.3 * np.clip(env * 6, 0, 1))
        dry = vo + self.bus['sfx'] + mus + amb
        # small room reverb on music + sfx
        ir_n = int(1.4 * SR)
        ir = RNG.standard_normal((2, ir_n)) * np.exp(-np.arange(ir_n) / SR * 4.5)
        ir = np.vstack([lp(ir[0], 6000), lp(ir[1], 6000)]) * 0.02
        send = mus * 0.9 + self.bus['sfx'] * 0.4 + vo * 0.12
        wet = np.vstack([signal.fftconvolve(send[c], ir[c])[:self.n] for c in range(2)])
        out = dry + wet * reverb * 10
        peak = np.max(np.abs(out)) + 1e-9
        return np.tanh(out / peak * 1.1) * 0.89

    def write(self, path, **kw):
        sf.write(path, self.render(**kw).T, SR, subtype='PCM_24')


# ─── more sfx for the story series ─────────────────────────────
def pop(vel=0.25):
    t = t_(0.12)
    f = 900 + 700 * np.exp(-t * 60)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * vel


def stamp(vel=0.6):
    x = thunk(vel)
    x[: int(0.08 * SR)] += bp(RNG.standard_normal(int(0.08 * SR)), 300, 3000) * 0.4 * vel
    return x


def cash(vel=0.4):
    out = np.zeros(int(1.0 * SR))
    for i, m in enumerate([96, 100, 103, 108]):
        t = t_(0.6)
        s = (np.sin(2 * np.pi * hz(m) * t) + 0.4 * np.sin(2 * np.pi * hz(m) * 2.4 * t)) * np.exp(-t * 9)
        j = int(i * 0.05 * SR); out[j:j + len(s)] += s[: len(out) - j]
    return out * vel * 0.5


def pen(vel=0.3):
    n = int(0.35 * SR)
    x = bp(RNG.standard_normal(n), 2500, 8000)
    am = np.clip(np.sin(np.linspace(0, 3 * np.pi, n)), 0, 1)
    return x * am * vel


def steps(vel=0.4, n=4, gap=0.32):
    out = np.zeros(int((n * gap + 0.3) * SR))
    for i in range(n):
        t = t_(0.12)
        s = lp(RNG.standard_normal(len(t)), 700) * np.exp(-t * 40) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 30) * 0.5
        j = int(i * gap * SR); out[j:j + len(s)] += s * (0.8 + 0.2 * (i % 2))
    return out * vel


def tap(vel=0.3):
    t = t_(0.08)
    return (np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) + hp(RNG.standard_normal(len(t)), 4000) * np.exp(-t * 200) * 0.3) * vel


def chime(vel=0.4):
    out = np.zeros(int(2.4 * SR))
    for i, m in enumerate([84, 88, 91, 96]):
        t = t_(2.0)
        s = (np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 3 * t) * np.exp(-t * 6)) * np.exp(-t * 2.2)
        j = int(i * 0.09 * SR); out[j:j + len(s)] += s[: len(out) - j]
    return out * vel * 0.45


def flashback(vel=0.35):
    t = t_(1.4)
    f = 300 * 2 ** (t * 2.2)
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, len(t))) * 0.25
    harp = sum(keys(hz(m), 0.3, 0.3, 0.9)[: len(t)] * (1 if i * 0.07 * SR < len(t) else 0) for i, m in enumerate([72, 76, 79, 83, 86]))
    return (sw + whoosh(1.4, 600, 6000, 0.3)[: len(t)] + harp * 0.3) * vel


def ring(vel=0.3, n=2):
    out = np.zeros(int(n * 1.6 * SR))
    for k in range(n):
        t = t_(1.0)
        g = (np.sin(2 * np.pi * 20 * t) > 0).astype(float)
        s = (np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 1320 * t)) * g * np.exp(-t * 1.5)
        j = int(k * 1.6 * SR); out[j:j + len(s)] += s[: len(out) - j]
    return lp(out, 4000) * vel * 0.4


def door(vel=0.4):
    return np.concatenate([creak(0.12), thunk(vel)])


def power_off(vel=0.5):
    t = t_(1.2)
    f = 180 * np.exp(-t * 2.5) + 30
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2)
    return (x + np.concatenate([thunk(0.5), np.zeros(len(t) - int(0.5 * SR))])) * vel


def cheer(vel=0.3, d=2.0):
    n = int(d * SR)
    x = bp(RNG.standard_normal(n), 500, 3500)
    am = np.sin(np.linspace(0, np.pi, n)) ** 0.7 * (1 + 0.3 * np.sin(np.linspace(0, 40, n)))
    return x * am * vel


def heart(vel=0.5, n=4, bpm=90):
    gap = 60 / bpm
    out = np.zeros(int((n * gap + 0.4) * SR))
    for i in range(n):
        for d, a in [(0, 1), (0.16, 0.7)]:
            t = t_(0.2)
            s = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 25) * a
            j = int((i * gap + d) * SR); out[j:j + len(s)] += s
    return out * vel


def bike(vel=0.4, d=2.0):
    t = t_(d)
    f = 45 + 40 * np.clip(t / 0.8, 0, 1) + 6 * np.sin(2 * np.pi * 3 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.3
    return lp(x, 900) * env_adsr(len(t), 0.1, 0.6) * vel


def sadtrombone(vel=0.35):
    out = []
    for m, d in [(55, 0.35), (54, 0.35), (53, 0.35), (52, 1.1)]:
        t = t_(d)
        f = hz(m) * (1 + 0.012 * np.sin(2 * np.pi * (6 if d > 1 else 0) * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = sum(np.sin(k * ph) / k for k in range(1, 7))
        out.append(lp(s, 1600) * env_adsr(len(t), 0.03, 0.1))
    return np.concatenate(out) * vel * 0.5


def boing(vel=0.3):
    t = t_(0.6)
    f = 180 + 300 * np.exp(-t * 6) * (1 + 0.3 * np.sin(2 * np.pi * 18 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * vel


def clocktick(vel=0.25, n=6):
    out = np.zeros(int(n * 0.5 * SR + SR * 0.1))
    for i in range(n):
        s = tick(96 if i % 2 else 91, 1)
        j = int(i * 0.5 * SR); out[j:j + len(s)] += s
    return out * vel


def typing(vel=0.2, d=1.5):
    out = np.zeros(int(d * SR))
    k = 0.0
    while k < d - 0.1:
        s = tap(1)
        j = int(k * SR); out[j:j + len(s)] += s * (0.6 + 0.4 * RNG.random())
        k += 0.06 + RNG.random() * 0.1
    return out * vel


SFX = {
    'buzz': lambda: buzz(0.55), 'ping': ping, 'shock': shock, 'whoosh': lambda: whoosh(0.35, 500, 4000, 0.3), 'paper': lambda: paper(0.28),
    'tick': lambda: tick(88, 0.15), 'thunk': lambda: thunk(0.5), 'creak': lambda: creak(0.2), 'pop': pop, 'stamp': stamp, 'cash': cash,
    'pen': pen, 'steps': steps, 'tap': tap, 'tapsoft': lambda: tap(0.15), 'chime': chime, 'flashback': flashback, 'ring': ring,
    'door': door, 'power': power_off, 'cheer': cheer, 'heart': heart, 'bike': bike, 'sad': sadtrombone, 'boing': boing,
    'clock': clocktick, 'typing': typing, 'bigwhoosh': lambda: whoosh(0.7, 200, 3000, 0.4),
}


# ─── music ─────────────────────────────────────────────────────
def _chord(root, kind):
    iv = {'M': [0, 4, 7], 'm': [0, 3, 7], 'M7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], 's4': [0, 5, 7]}[kind]
    return [root + i for i in iv]


MOODS = {
    #           bpm  progression (root midi, kind)                    instruments
    'playful':  (104, [(53, 'M'), (50, 'm'), (46, 'M'), (48, 'M')], 'pluck,bass,shaker,glock'),
    'comedy':   (116, [(48, 'M'), (53, 'M'), (55, 'M'), (48, 'M')], 'oompah,wood'),
    'sad':      (66,  [(57, 'm'), (53, 'M'), (48, 'M'), (55, 'M')], 'piano,pad,lowbass'),
    'tender':   (72,  [(50, 'M'), (47, 'm'), (43, 'M'), (45, 'M')], 'piano,pad'),
    'hopeful':  (92,  [(43, 'M'), (50, 'M'), (52, 'm'), (48, 'M')], 'piano,pluck,kick,pad'),
    'tense':    (84,  [(50, 'm'), (50, 'm'), (46, 'M'), (45, 'M')], 'pulse,clock,pad'),
    'flashback': (70, [(52, 'M'), (49, 'm'), (45, 'M'), (47, 'M')], 'musicbox,pad'),
    'upbeat':   (112, [(48, 'M'), (55, 'M'), (57, 'm'), (53, 'M')], 'pluck,bass,clap,kick,keys'),
    'warm':     (84,  [(45, 'M'), (52, 'M'), (54, 'm'), (50, 'M')], 'piano,pad,pluck'),
}


def music(mood, dur, seed=0):
    n = int(dur * SR)
    out = np.zeros((2, n))
    if mood not in MOODS or dur < 0.3:
        return out
    bpm, prog, inst = MOODS[mood]
    inst = inst.split(',')
    beat = 60 / bpm
    bar = beat * 4
    rng = np.random.default_rng(seed)

    def put(x, at, g=1.0, pan=0.0):
        i = int(at * SR)
        if i >= n or i < 0:
            return
        m = min(len(x), n - i)
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        out[0, i:i + m] += x[:m] * g * l * 1.41
        out[1, i:i + m] += x[:m] * g * r * 1.41

    nb = int(np.ceil(dur / bar)) + 1
    for b in range(nb):
        t0 = b * bar
        root, kind = prog[b % len(prog)]
        ch = _chord(root, kind)
        if 'pad' in inst:
            put(pad([hz(c + 12) for c in ch], bar + 0.6, 0.12), t0, 1.0)
        if 'piano' in inst:
            arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12]
            for k in range(8):
                put(keys(hz(arp[k]), beat * 0.9, 0.18 if k else 0.24, 0.35), t0 + k * beat / 2, 1.0, -0.2 + 0.4 * (k % 2))
        if 'musicbox' in inst:
            arp = [ch[0] + 24, ch[1] + 24, ch[2] + 24, ch[1] + 36, ch[2] + 24, ch[0] + 36]
            for k in range(6):
                put(keys(hz(arp[k]), 0.3, 0.12, 0.95), t0 + k * bar / 6, 1.0, 0.3 * np.sin(k))
        if 'lowbass' in inst:
            put(keys(hz(ch[0] - 12), bar * 0.95, 0.22, 0.1), t0, 1.0)
        if 'bass' in inst:
            for k in range(4):
                put(pluck(hz(ch[0] - 12 + (7 if k == 2 else 0)), 0.5, 0.5), t0 + k * beat, 0.9)
        if 'pluck' in inst:
            for k in range(8):
                if rng.random() < 0.85:
                    put(pluck(hz(ch[k % 3] + 24), 0.3, 0.45), t0 + k * beat / 2, 0.8, -0.4 + 0.8 * rng.random())
        if 'glock' in inst and b % 2 == 1:
            for k, m in enumerate([ch[2] + 24, ch[1] + 24, ch[0] + 24]):
                put(keys(hz(m + 12), 0.25, 0.08, 1.0), t0 + 2 * beat + k * beat / 2, 1.0, 0.4)
        if 'oompah' in inst:
            for k in range(4):
                if k % 2 == 0:
                    put(pluck(hz(ch[0] - 12), 0.6, 0.4), t0 + k * beat, 1.0)
                else:
                    for c in ch:
                        put(pluck(hz(c + 12), 0.25, 0.25), t0 + k * beat, 0.7)
        if 'keys' in inst:
            for k in (0, 1.5, 2, 3.5):
                for c in ch:
                    put(keys(hz(c + 12), beat * 0.4, 0.06, 0.6), t0 + k * beat, 1.0)
        if 'pulse' in inst:
            for k in range(8):
                put(keys(hz(ch[0] - 12), beat * 0.35, 0.2, 0.2), t0 + k * beat / 2, 1.0)
        for k in range(4):
            tk = t0 + k * beat
            if 'kick' in inst and (k % 2 == 0 or 'clap' in inst):
                kt = t_(0.25); put(np.sin(2 * np.pi * (50 + 80 * np.exp(-kt * 30)) * kt) * np.exp(-kt * 14) * 0.35, tk, 1.0)
            if 'clap' in inst and k % 2 == 1:
                put(bp(RNG.standard_normal(int(0.15 * SR)), 900, 5000) * np.exp(-t_(0.15) * 30) * 0.18, tk, 1.0, 0.1)
            if 'shaker' in inst:
                for s in range(2):
                    put(hp(RNG.standard_normal(int(0.06 * SR)), 6000) * np.exp(-t_(0.06) * 60) * 0.05, tk + s * beat / 2, 1.0, 0.5)
            if 'wood' in inst and k % 2 == 1:
                put(tick(79, 0.25), tk, 1.0, -0.3)
            if 'clock' in inst:
                put(tick(96 if k % 2 else 91, 0.1), tk, 1.0, 0.4)
    f = min(int(0.6 * SR), n // 3)
    fade = np.ones(n); fade[:f] = np.linspace(0, 1, f); fade[-f:] = np.linspace(1, 0, f)
    return out * fade


def end_sting():
    n = int(3.4 * SR)
    out = np.zeros((2, n))
    for c in (60, 64, 67, 72):
        x = keys(hz(c), 1.6, 0.16, 0.5)[:n]
        out[:, :len(x)] += x
    x = pad([hz(c) for c in (48, 55, 64)], 3.2, 0.12)[:n]
    out[:, :len(x)] += x
    return out


# ─── ambience beds ─────────────────────────────────────────────
def ambience(kind, dur):
    n = int(dur * SR)
    if kind in ('none', None) or n <= 0:
        return np.zeros(n)
    t = np.arange(n) / SR
    if kind == 'room':
        return fan_tone(dur, 0.05)
    if kind == 'night':
        return fan_tone(dur, 0.04) + crickets(dur, 0.016)
    if kind == 'street':
        x = lp(RNG.standard_normal(n), 400) * 0.05
        for k in range(int(dur / 3)):
            at = int((k * 3 + RNG.random() * 2) * SR)
            hn = t_(0.25); h = np.sign(np.sin(2 * np.pi * 420 * hn)) * 0.02 * np.exp(-hn * 4)
            x[at:at + len(h)] += h[: max(0, n - at)]
        return x
    if kind == 'office':
        x = lp(RNG.standard_normal(n), 250) * 0.03
        return x + typing(0.05, dur)[:n] if dur > 0.2 else x
    if kind in ('shop', 'canteen'):
        x = bp(RNG.standard_normal(n), 250, 1800) * 0.03 * (1 + 0.4 * np.sin(2 * np.pi * 0.3 * t))
        return x
    if kind == 'beach':
        return lp(RNG.standard_normal(n), 900) * 0.07 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.12 * t)) ** 2
    if kind == 'hills':
        x = lp(RNG.standard_normal(n), 300) * 0.02
        for k in range(int(dur / 1.7)):
            at = int((k * 1.7 + RNG.random()) * SR); bt = t_(0.18)
            b = np.sin(2 * np.pi * (3200 + 800 * np.sin(2 * np.pi * 12 * bt)) * bt) * np.exp(-bt * 12) * 0.02
            x[at:at + len(b)] += b[: max(0, n - at)]
        return x
    if kind == 'hospital':
        x = lp(RNG.standard_normal(n), 300) * 0.025
        for k in range(int(dur)):
            at = int(k * SR); bt = t_(0.12)
            b = np.sin(2 * np.pi * 1000 * bt) * 0.025
            x[at:at + len(b)] += b[: max(0, n - at)]
        return x
    if kind == 'kitchen':
        return fan_tone(dur, 0.035) + lp(RNG.standard_normal(n), 2000) * 0.006
    return np.zeros(n)
