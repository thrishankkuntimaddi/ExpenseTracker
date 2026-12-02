"""Character voices for the "10 Stories. 10 Lives." Shorts: Kokoro-82M (offline, Apache-2.0) + a light studio chain.

    <work>/venv/bin/python tools/video/voices.py --cast        # render the casting sheet (every candidate voice)
    <work>/venv/bin/python tools/video/voices.py "Line." arjun  # one line for one character

Voices can be blends: 'af_heart:60,af_bella:40'. Lines may hold pauses as ' / ' (short) and ' // ' (long),
which are rendered as separate phrases joined by real silence so delivery doesn't sound read-out.
"""
from __future__ import annotations

import hashlib
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

WORK = Path.home() / 'Documents/Content Videos/_work'
VO = WORK / 'expense_vo'
KOKORO_DIR = Path(os.environ.get('KOKORO_DIR', WORK / 'kokoro'))
SR = 24000

# character -> (voice blend, lang, speed). User-picked base voices, each blended ~40% with a Kokoro Hindi voice
# so the English carries an Indian timbre and rhythm (intelligibility checked with Whisper: no loss).
CAST: dict[str, tuple[str, str, float]] = {
    'rohan':   ('am_puck:36,am_michael:24,hm_omega:40', 'en-us', 1.04),
    'kavya':   ('af_heart:60,hf_alpha:40', 'en-us', 0.98),
    'arjun':   ('am_michael:60,hm_psi:40', 'en-us', 1.0),
    'lakshmi': ('af_heart:42,af_sarah:18,hf_alpha:40', 'en-us', 0.96),
    'suresh':  ('am_onyx:60,hm_omega:40', 'en-us', 0.95),
    'vikram':  ('am_liam:60,hm_psi:40', 'en-us', 1.02),
    'priya':   ('af_nova:60,hf_beta:40', 'en-us', 1.0),
    'sai':     ('am_eric:60,hm_omega:40', 'en-us', 1.06),
    'raghav':  ('bm_daniel:60,hm_psi:40', 'en-gb', 0.9),
    # cast by Claude (not yet heard by the user)
    'sarojini': ('bf_isabella:50,hf_beta:50', 'en-gb', 0.92),
    'prasad':  ('bm_george:60,hm_psi:40', 'en-gb', 0.95),
    'meena':   ('af_kore:60,hf_alpha:40', 'en-us', 0.98),
    'ramesh':  ('am_fenrir:55,hm_omega:45', 'en-us', 1.0),
    'sharma':  ('bm_lewis:60,hm_psi:40', 'en-gb', 0.97),
    'imran':   ('am_adam:60,hm_omega:40', 'en-us', 1.04),
    'tanvi':   ('af_sky:60,hf_beta:40', 'en-us', 1.04),
    'vmother': ('af_nicole:45,hf_beta:55', 'en-us', 0.92),
    'kid':     ('af_sky:50,hf_beta:50', 'en-us', 1.08),   # little Rohan (pitched up in post)
    'lineman': ('am_fenrir:50,hm_psi:50', 'en-us', 1.0),
    'banker':  ('bf_emma:55,hf_alpha:45', 'en-gb', 1.0),
}

# words Kokoro would read the English way -> spellings that land the Indian pronunciation
RESPELL = {'Amma': 'Umma', 'Appa': 'Uppa', 'anna': 'unna', 'Anna': 'Unna', 'kanna': 'kunna', 'Kanna': 'Kunna', 'Akka': 'Ukka',
           'akka': 'ukka', 'Thatha': 'Thaatha', 'pakka': 'pukka', 'Pakka': 'Pukka', 'Ammamma': 'Ummumma', 'Nanna': 'Nunna',
           'ma\'am': 'mam', 'Ma\'am': 'Mam', 'chai': 'chaai', 'Chai': 'Chaai', 'dal': 'daal', 'paisa': 'paisaa', 'Paisa': 'Paisaa',
           'rupees': 'rupees', 'biryani': 'biriyaani', 'Biryani': 'Biriyaani', 'Gokarna': 'Gokurnaa', 'Coorg': 'Koorg', 'SIP': 'S I P',
           'EMI': 'E M I', 'FD': 'F D', 'HOD': 'H O D', 'B.Tech': 'B Tech', 'Siri': 'Siri'}

# studio chain: rumble cut, a touch of warmth, presence, gentle de-ess, leveller, small room, loudness
CHAIN = ('highpass=f=75,equalizer=f=180:t=q:w=1.0:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,'
         'equalizer=f=7200:t=q:w=2:g=-3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,'
         'aecho=0.85:0.6:23|37:0.07|0.05,loudnorm=I=-16:TP=-1.5:LRA=9')

_TTS = None


def _tts():
    global _TTS
    if _TTS is None:
        from kokoro_onnx import Kokoro
        _TTS = Kokoro(str(KOKORO_DIR / 'kokoro-v1.0.onnx'), str(KOKORO_DIR / 'voices-v1.0.bin'))
    return _TTS


def _style(voice: str):
    if ':' not in voice:
        return voice
    tts = _tts()
    parts = [p.split(':') for p in voice.split(',')]
    tot = sum(float(w) for _, w in parts)
    return sum(tts.get_voice_style(v) * (float(w) / tot) for v, w in parts)


def _speakable(text: str) -> str:
    for k, v in RESPELL.items():
        text = re.sub(rf'\b{re.escape(k)}\b', v, text)
    text = re.sub(r'₹\s?([\d,]+)k\b', lambda m: f"{m.group(1)} thousand rupees", text)
    text = re.sub(r'₹\s?([\d,]+)', lambda m: f"{m.group(1).replace(',', '')} rupees", text)
    return text.replace('…', '...')


def render(text: str, voice: str, speed: float = 1.0, lang: str = 'en-us', out: Path | None = None) -> Path:
    key = hashlib.sha1(f'{voice}|{lang}|{speed}|{text}|{CHAIN}'.encode()).hexdigest()[:12]
    out = out or VO / f'{key}.wav'
    if out.exists():
        return out
    out.parent.mkdir(parents=True, exist_ok=True)
    tts, style = _tts(), _style(voice)
    chunks = []
    for i, (phrase, gap) in enumerate(_phrases(text)):
        a, _ = tts.create(_speakable(phrase), voice=style, speed=speed, lang=lang)
        a = _trim(a)
        chunks += [a, np.zeros(int(SR * gap), np.float32)]
    dry = out.with_suffix('.dry.wav')
    sf.write(dry, np.concatenate([np.zeros(int(SR * 0.08), np.float32), *chunks]), SR)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(dry), '-af', CHAIN, '-ar', '48000', str(out)], check=True)
    dry.unlink()
    return out


def _phrases(text: str):
    parts = re.split(r'\s(//?)\s', text)
    out = []
    for i in range(0, len(parts), 2):
        sep = parts[i + 1] if i + 1 < len(parts) else ''
        out.append((parts[i], {'/': 0.28, '//': 0.6}.get(sep, 0.12)))
    return out


def _trim(a: np.ndarray, thr: float = 0.008) -> np.ndarray:
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx):
        return a
    return a[max(0, idx[0] - 480): idx[-1] + 1200]


def say(text: str, who: str, speed_mul: float = 1.0) -> Path:
    v, lang, speed = CAST[who]
    p = render(text, v, speed * speed_mul, lang)
    if who == 'kid':
        kp = p.with_name(p.stem + '_kid.wav')
        if not kp.exists():
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(p), '-af', 'asetrate=48000*1.22,aresample=48000,atempo=0.86', str(kp)], check=True)
        return kp
    return p


def batch(lines_json: str, out_json: str):
    """[{id, who, text, speed?}] -> {id: {path, dur, env[60fps]}}"""
    import json
    items = json.load(open(lines_json))
    res = {}
    for it in items:
        p = say(it['text'], it['who'], it.get('speed', 1.0))
        a, sr = sf.read(p)
        a = a.mean(1) if a.ndim > 1 else a
        hop = sr // 60
        env = [float(np.sqrt(np.mean(a[i:i + hop] ** 2))) for i in range(0, len(a), hop)]
        m = max(env) or 1
        res[it['id']] = {'path': str(p), 'dur': len(a) / sr, 'env': [round(min(1, e / m * 1.25), 3) for e in env]}
    json.dump(res, open(out_json, 'w'))


# ─── casting sheet ─────────────────────────────────────────────────────────────
LINES = {
    '01_student_rohan': ("It's only the twentieth. // How do I have three hundred and forty rupees left? / I didn't even buy anything!",
                         [('am_puck', 'en-us', 1.04), ('am_echo', 'en-us', 1.02), ('am_puck:60,am_michael:40', 'en-us', 1.04)]),
    '02_btech_kavya': ("The offer letter came today. // So did the first loan reminder.",
                       [('af_heart', 'en-us', 0.98), ('af_bella', 'en-us', 0.98), ('bf_emma', 'en-gb', 0.98)]),
    '03_techie_arjun': ("Sixty-five thousand. / Credited on the first. // And on the twenty-sixth / I'm asking Rahul for a loan?",
                        [('am_michael', 'en-us', 1.0), ('am_fenrir', 'en-us', 1.0), ('am_liam', 'en-us', 1.02)]),
    '04_mother_lakshmi': ("Toor dal, oil, rice, / soap for the kids. // Thirty items, / one trip. / Let me write it properly this time.",
                          [('af_heart:70,af_sarah:30', 'en-us', 0.96), ('bf_emma', 'en-gb', 0.95), ('af_nicole', 'en-us', 0.98)]),
    '05_father_suresh': ("Rent on the fifth, / school fees on the tenth, / electricity... // when was electricity due?",
                         [('am_onyx', 'en-us', 0.95), ('bm_lewis', 'en-gb', 0.96), ('am_michael:50,am_onyx:50', 'en-us', 0.96)]),
    '06_young_vikram': ("I want that bike. / I really do. // But first, / I owe three people.",
                        [('am_adam', 'en-us', 1.02), ('am_echo', 'en-us', 1.02), ('am_liam', 'en-us', 1.04)]),
    '07_lender_priya': ("I'll return it next week, he said. // That was eight months ago.",
                        [('af_bella', 'en-us', 1.0), ('af_nova', 'en-us', 1.0), ('af_kore', 'en-us', 1.0)]),
    '08_trip_friends': ("Wait wait wait. // Who paid for the fuel?",
                        [('am_puck', 'en-us', 1.1), ('af_sky', 'en-us', 1.08), ('am_eric', 'en-us', 1.08)]),
    '09_grandpa_raghav': ("Forty years, / I kept everything in this diary. // Pension, / the F D, / every gift for the grandchildren.",
                          [('bm_george', 'en-gb', 0.88), ('bm_daniel', 'en-gb', 0.9), ('bm_fable', 'en-gb', 0.9)]),
    '10_family_report': ("We barely spend anything, / right? // ... Right?",
                         [('af_heart', 'en-us', 1.0), ('am_michael', 'en-us', 1.0), ('af_sarah', 'en-us', 1.0)]),
}


def cast_sheet(dest: Path):
    dest.mkdir(parents=True, exist_ok=True)
    for name, (line, cands) in LINES.items():
        for i, (v, lang, sp) in enumerate(cands, 1):
            tag = v.replace(':', '').replace(',', '+')
            p = render(line, v, sp, lang)
            target = dest / f'{name}_{chr(64 + i)}_{tag}.wav'
            target.write_bytes(p.read_bytes())
            print(target.name)


if __name__ == '__main__':
    if sys.argv[1:2] == ['--batch']:
        batch(sys.argv[2], sys.argv[3])
    elif sys.argv[1:2] == ['--cast']:
        cast_sheet(Path.home() / 'Documents/Content Videos/Expense Tracker/voice_casting')
    else:
        print(say(sys.argv[1], sys.argv[2]))
