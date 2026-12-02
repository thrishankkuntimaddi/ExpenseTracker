// A4 · WITHOUT IT · Bills — "Power Cut"  (😂 + 💧)   links: Grandpa's diary (B9), Kavya's exam (B2), the electricity bill Suresh pays in B4
window.EP = {
  code: 'A4', slot: 10, slug: 'PowerCut', title: 'Power Cut', tag: 'WITHOUT IT · BILLS', coverTitle: 'Power cut. Last over.', coverAt: 17.5,
  shots: [
    {
      set: 'home', opt: { month: 'NOVEMBER', night: true }, amb: 'room', music: 'tense',
      chips: [{ text: 'EP 10 · POWER CUT', bg: '#F2C230', fg: '#1F1A17' }, 'IND vs AUS · LAST OVER · 6 TO WIN', { text: 'NOV 12 · 9:55 PM', at: 'bottom', t0: 0.6 }],
      cam: { x: 700, y: 1000, z: 1.05 },
      actors: {
        raghav: { x: 300, mode: 'sit', y: 1220, pose: 'rest', expr: 'determined', lookAt: 1 },
        suresh: { x: 620, mode: 'sit', y: 1220, pose: 'rest', expr: 'smile', lookAt: 1 },
        kavya: { x: 960, mode: 'stand', y: 1300, pose: 'hold', expr: 'tired', props: { both: 'book' }, lookAt: 'down' },
      },
      beats: [
        { say: ['raghav', 'Six runs. One over. Come on... come on!'], pose: { raghav: 'cheer' }, sfx: [['cheer', 0, 0.5]] },
        { say: ['suresh', 'Nanna, did you pay the electricity bill? It was due last week.'], look: { suresh: 'raghav' }, expr: { suresh: 'neutral' } },
        { say: ['raghav', 'Of course! I wrote it in my *diary.*'], expr: { raghav: 'smug' }, pose: { raghav: 'rest' }, look: { raghav: 'suresh' } },
        { say: ['kavya', 'Thatha, my exam is at nine tomorrow. One more chapter, then sleep.'], look: { kavya: 'raghav' } },
        { say: ['raghav', 'Last ball! Four needed!'], expr: { raghav: 'shock' }, pose: { raghav: 'cheer2' }, look: { raghav: 1, suresh: 1 }, sfx: [['heart', 0.2, 0.9]], cam: { x: 600, y: 990, z: 1.25, dur: 1.6 } },
        { dur: 1.2, expr: { raghav: 'surprise', suresh: 'surprise' } },
        { dur: 1.6, expr: { raghav: 'shock', suresh: 'shock', kavya: 'shock' }, shake: 'big', sfx: 'power', music: 'stop',
          fx: [{ type: 'dark', amt: 0.82, glowAt: 1.2, gx: 620, gy: 760, gr: 520, until: 'shot' }, { type: 'counter', text: 'POWER DISCONNECTED', bg: '#1F1A17', fg: '#F7D23E', stroke: '#F7D23E', y: 300, until: 'shot', at: 0.2 }] },
        { say: ['raghav', 'Who... switched off the world?'], expr: { raghav: 'confused' } },
        { dur: 0.3, fx: [{ type: 'sms', title: 'ELECTRICITY BOARD · 9:58 PM', color: '#C2352B', icon: '⚡', lines: ['Supply disconnected — bill unpaid', 'Due *₹1,840* + reconnection ₹300'], dur: 3.4, y: 560 }], pose: { suresh: 'phoneOne' }, props: { suresh: { r: 'phone' } } },
        { say: ['suresh', 'Nanna... it\'s not paid.'], expr: { suresh: 'tired' }, look: { suresh: 'raghav' }, at: 2.2 },
        { say: ['kavya', 'My exam...'], expr: { kavya: 'cry' }, look: { kavya: 'down' }, music: 'sad' },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, flash: true, label: 'FLASHBACK · NOV 3', music: 'flashback', amb: 'none',
      cam: { x: 520, y: 1000, z: 1.4 },
      actors: { raghav: { x: 420, mode: 'sit', y: 1220, pose: 'write', expr: 'proud', props: { r: 'pen', l: 'diary' }, lookAt: 'down' } },
      beats: [
        { think: ['raghav', 'Electricity. Pay on *Friday.* Noted.'], sfx: [['pen', 0.2]] },
        { dur: 2.2, pose: { raghav: 'hold' }, props: { raghav: { both: 'letter' } }, expr: { raghav: 'calm' },
          fx: [{ type: 'note', text: 'Electricity — pay Friday!', x: 760, y: 700, rot: 6, dur: 1.2 }, { type: 'stamp', text: 'UNDER THE NEWSPAPERS', at: 1.1, y: 760, color: '#7A5A3A', dur: 1.1 }] },
        { think: ['raghav', 'I\'ll remember.', { speed: 0.95 }], expr: { raghav: 'smug' } },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'sad', tin: 'flash',
      chips: [{ text: 'NEXT MORNING · 7:00 AM', at: 'top' }],
      cam: { x: 640, y: 1000, z: 1.15 },
      actors: {
        raghav: { x: 300, mode: 'stand', y: 1300, pose: 'hold', expr: 'sheepish', props: { both: 'cash' } },
        lineman: { x: 700, mode: 'stand', y: 1300, pose: 'hand', expr: 'neutral' },
        kavya: { x: 1060, mode: 'stand', y: 1300, pose: 'hold', expr: 'tired', props: { both: 'book' } },
      },
      beats: [
        { say: ['lineman', 'Saar, eighteen forty. Plus three hundred reconnection.'], look: { lineman: 'raghav' } },
        { dur: 1.6, fx: [{ type: 'money', from: [360, 1000], to: [720, 960], n: 6 }], pose: { raghav: 'give' }, props: { raghav: { r: 'cash' } }, expr: { raghav: 'embarrassed' } },
        { say: ['kavya', 'I studied by phone torch till two, Thatha.'], expr: { kavya: 'sad' }, look: { kavya: 'raghav' } },
        { say: ['raghav', 'Sorry, ma. My diary failed me... no. *I* failed you.'], expr: { raghav: 'cry' }, look: { raghav: 'kavya' }, pose: { raghav: 'rest' }, props: { raghav: {} }, cam: { on: 'raghav', z: 1.55, dur: 1.6 } },
        { dur: 1.8, expr: { kavya: 'tender' }, move: { kavya: { x: 520, walk: true, dur: 1.6 } }, pose: { kavya: 'hug' }, props: { kavya: {} }, cam: { x: 520, y: 1000, z: 1.25, dur: 1.6 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.6, fx: [{ type: 'big', text: 'One missed *due date.*', sub: '₹300 fine · a lost match · a sleepless exam night', size: 70 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Bills', kicker: 'Expense Tracker · Bills', caption: 'Every due date, *in one place.*',
        screens: [{ img: 'bills', dur: 2.8, box: [0.03, 0.4, 0.94, 0.25] }, { img: 'home', dur: 2.2 }],
        actor: { who: 'raghav', expr: 'sheepish', pose: 'scratch' },
        say: [['raghav', 'Diaries get lost. Let the app *remember.*']],
      },
    },
  ],
};
