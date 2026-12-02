"""Audio for the EP01 style test (17.4 s). Timings mirror scenes/ep01_test.html."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import sound as S  # noqa: E402

WORK = Path.home() / 'Documents/Content Videos/_work/expense_test'
DUR = 17.4
L1, L2, L3 = 3.9, 8.85, 12.95
T_SHOCK, T_RC, T_FLOP = 3.3, 10.55, 14.75

m = S.Mix(DUR)
# ambience: ceiling fan + crickets through the window
m.add('amb', 0, S.fan_tone(DUR), 1.0)
m.add('amb', 0, S.crickets(DUR), 1.0, pan=0.6)

# score — playful pizzicato before the SMS (F major, 100 bpm) ...
beat = 0.6
for i, n in enumerate([65, 69, 72, 69, 67, 70, 74, 70]):
    if i * beat * 0.5 + 0.3 < 2.35:
        m.add('mus', 0.3 + i * beat * 0.5, S.pluck(S.hz(n), 0.5), 0.9, pan=-0.3 + 0.1 * (i % 3))
for i, n in enumerate([41, 41, 43, 43]):
    if 0.3 + i * beat < 2.35:
        m.add('mus', 0.3 + i * beat, S.pluck(S.hz(n), 0.6, 1.0), 0.8)
# ... silence at the shock, then a sad, gentle bed (A minor -> F -> C -> G)
for k, (at, ch) in enumerate([(4.3, [57, 60, 64]), (7.0, [53, 57, 60]), (9.6, [48, 55, 64]), (12.6, [55, 59, 62]), (15.0, [57, 60, 64])]):
    m.add('mus', at, S.pad([S.hz(n) for n in ch], 3.2, 0.16), 1.0)
    m.add('mus', at, S.keys(S.hz(ch[0] - 12), 2.4, 0.22, 0.2), 1.0)
for i, n in enumerate([76, 74, 72, 69]):  # little descending motif under "eleven"
    m.add('mus', 15.1 + i * 0.42, S.keys(S.hz(n), 0.4, 0.14, 0.6), 1.0, pan=0.2)

# sfx
m.add('sfx', 2.4, S.buzz(0.55), 1.0)
m.add('sfx', 2.47, S.ping(), 1.0)
m.add('sfx', 2.45, S.whoosh(0.3, 800, 4000, 0.12), 1.0)
m.add('sfx', T_SHOCK - 0.12, S.whoosh(0.16, 1500, 9000, 0.25), 1.0)
m.add('sfx', T_SHOCK, S.shock(), 1.0)
m.add('sfx', 3.55, S.tick(91, 0.2), 1.0)   # balance chip
m.add('sfx', 8.85, S.whoosh(0.3, 300, 2500, 0.2), 1.0)  # arms thrown up
for i in range(7):
    m.add('sfx', T_RC + i * 0.2 + 0.05, S.paper(0.28), 1.0, pan=[-0.6, 0.6, -0.7, 0.7, -0.5, 0.5, 0][i])
m.add('sfx', 12.0, S.thunk(0.55), 1.0)
m.add('sfx', 12.5, S.whoosh(0.5, 300, 3000, 0.16), 1.0)
for i in range(11):
    m.add('sfx', L3 + 0.05 + i * 0.075, S.tick(84 + (i % 3), 0.09), 1.0, pan=-0.3)
m.add('sfx', T_FLOP + 0.05, S.whoosh(0.45, 200, 1800, 0.18), 1.0)
m.add('sfx', T_FLOP + 0.5, S.thunk(0.45), 1.0)
m.add('sfx', T_FLOP + 0.55, S.creak(0.2), 1.0)
m.add('sfx', T_FLOP + 1.05, S.creak(0.1), 1.0)

# dialogue
m.voice(L1, WORK / 'l1.wav', 1.0)
m.voice(L2, WORK / 'l2.wav', 1.0)
m.voice(L3, WORK / 'l3.wav', 0.95)

m.write(WORK / 'mix_raw.wav')
print('ok')
