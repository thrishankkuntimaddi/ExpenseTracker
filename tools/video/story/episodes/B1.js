// B1 · WITH IT · Expenses — "The Chai Count"  (😂 + 💧)   links: same canteen as A1, Rohan cameo, Appa (B8)
window.EP = {
  code: 'B1', slot: 2, slug: 'TheChaiCount', title: 'The Chai Count', tag: 'WITH IT · EXPENSES', coverTitle: 'She logs every ₹20 chai', coverAt: 6.0,
  shots: [
    {
      set: 'canteen', amb: 'canteen', music: 'playful',
      chips: [{ text: 'EP 02 · THE CHAI COUNT', bg: '#F2C230', fg: '#1F1A17' }, 'COLLEGE CANTEEN', { text: 'OCT 3 · 11:10 AM', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        kavya: { x: 380, mode: 'sit', y: 1250, pose: 'phone', expr: 'calm', props: { both: 'phone' }, lookAt: 'down' },
        tanvi: { x: 740, mode: 'sit', y: 1250, pose: 'rest', expr: 'smile', props: { r: 'cup' } },
        rohan: { x: 1060, mode: 'stand', y: 1290, pose: 'rest', expr: 'grin' },
      },
      beats: [
        { dur: 1.6, sfx: [['tap', 0.6], ['tap', 1.0]] },
        { say: ['tanvi', 'Kavya... did you just write down a *twenty rupee* chai?'], expr: { tanvi: 'laugh' }, look: { tanvi: 'kavya' } },
        { say: ['kavya', 'Every rupee, Tanvi. Twenty here, twenty there...'], expr: { kavya: 'smile' }, look: { kavya: 'tanvi' } },
        { say: ['tanvi', '...is just *twenty!* You\'re so stingy!'], expr: { tanvi: 'laugh', kavya: 'smug' }, pose: { tanvi: 'pointL' }, props: { tanvi: {} } },
        { say: ['rohan', 'Chai is on me, guys! For everyone!'], pose: { rohan: 'cheer' }, expr: { rohan: 'grin' }, look: { kavya: 'rohan', tanvi: 'rohan' }, cam: { x: 760, y: 980, z: 1.22 }, sfx: 'cash' },
        { say: ['kavya', 'And *that*... is my brother.'], expr: { kavya: 'smug', tanvi: 'laugh' }, look: { kavya: 'cam' }, cam: { x: 600, y: 1000, z: 1.3 } },
        { say: ['tanvi', 'Why do you even bother?'], expr: { tanvi: 'confused' }, pose: { tanvi: 'shrug' }, look: { kavya: 'tanvi' } },
        { say: ['kavya', 'Because I remember first year.'], expr: { kavya: 'tender' }, music: 'stop', cam: { on: 'kavya', z: 1.6, dur: 1.2 } },
      ],
    },
    {
      set: 'home', opt: { night: true, month: 'MARCH' }, flash: true, label: 'FLASHBACK · FIRST YEAR', music: 'flashback', amb: 'none',
      cam: { x: 560, y: 1000, z: 1.25 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, pose: 'count', expr: 'tired', props: { both: 'cash' }, lookAt: 'down' },
        kavya: { x: 780, mode: 'stand', y: 1290, pose: 'hold', expr: 'worried', look: 'kavya' },
      },
      beats: [
        { say: ['kavya', 'Appa... I need two thousand more. The money ran out. I don\'t know how.'], expr: { kavya: 'sheepish' }, pose: { kavya: 'rest' } },
        { dur: 1.2, look: { suresh: 'kavya' }, expr: { suresh: 'worried' } },
        { say: ['suresh', 'It\'s okay, ma. I\'ll *manage.*'], expr: { suresh: 'tender' }, pose: { suresh: 'give' }, props: { suresh: { r: 'cash' } }, cam: { on: 'suresh', z: 1.55, dur: 1.4 } },
        { dur: 1.4, expr: { kavya: 'cry', suresh: 'tired' }, cam: { on: 'kavya', z: 1.6, dur: 1.2 }, look: { suresh: 'down' } },
        { think: ['kavya', 'He *always* manages. Never again.'], expr: { kavya: 'determined' } },
      ],
    },
    {
      set: 'paper', opt: { color: '#FFF4DE', dots: '#F2DDB4' }, music: 'hopeful', amb: 'none', tin: 'flash',
      beats: [
        { dur: 4.6, fx: [
          { type: 'text', text: 'So she wrote down *everything.*', y: 330, size: 66, dur: 4.6 },
          { type: 'cards', items: [['Chai', '₹20 ✓'], ['Xerox', '₹40 ✓'], ['Bus pass', '₹300 ✓'], ['Lunch', '₹60 ✓'], ['Pen + notes', '₹85 ✓'], ['Recharge', '₹239 ✓'], ['Chai', '₹20 ✓']], color: '#2E8B57', stagger: 0.32, dur: 4.6,
            pos: [[290, 620, -6], [790, 600, 6], [260, 860, 4], [810, 840, -5], [300, 1100, -3], [780, 1090, 7], [540, 1320, -2]] },
        ] },
        { dur: 2.6, fx: [{ type: 'progress', label: 'Spent this month', from: 0.1, to: 0.8, fill: 2.2, fmt: (v) => '₹' + Math.round(v * 6000).toLocaleString('en-IN') + ' / ₹6,000', color: '#2E8B57', y: 900, sub: 'Every entry, the same day', dur: 2.6 }] },
      ],
    },
    {
      set: 'canteen', amb: 'canteen', music: 'playful', tin: 'whoosh',
      chips: [{ text: 'OCT 30 · END OF THE MONTH', at: 'top' }],
      cam: { x: 560, y: 1000, z: 1.25 },
      actors: {
        kavya: { x: 380, mode: 'sit', y: 1250, pose: 'rest', expr: 'calm' },
        tanvi: { x: 740, mode: 'sit', y: 1250, pose: 'facepalm', expr: 'tired' },
      },
      beats: [
        { say: ['tanvi', 'Ugh. I\'m broke till the first. Again.'], expr: { tanvi: 'sad' } },
        { say: ['kavya', 'I have *twelve hundred* left.'], expr: { kavya: 'smile' }, pose: { tanvi: 'rest' }, fx: [{ type: 'counter', text: 'LEFT ON OCT 30:  ₹1,200', bg: '#EAF7EE', fg: '#2E8B57', until: 'shot' }] },
        { say: ['tanvi', 'HOW?!'], expr: { tanvi: 'shock' }, shake: 'hit', sfx: 'boing', pose: { tanvi: 'throwUp' } },
        { say: ['kavya', 'I knew where every rupee went. So I knew what I could keep.'], expr: { kavya: 'proud' }, pose: { tanvi: 'rest' }, look: { tanvi: 'kavya' } },
        { say: ['kavya', 'Samosas are on me. The *planned* kind.'], expr: { kavya: 'grin', tanvi: 'laugh' }, pose: { kavya: 'give', tanvi: 'cheer2' }, sfx: 'cash' },
        { say: ['tanvi', 'Okay... maybe I\'ll start counting chai too.'], expr: { tanvi: 'sheepish', kavya: 'happy' }, pose: { tanvi: 'scratch', kavya: 'rest' } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Expenses', kicker: 'Expense Tracker · Expenses', caption: 'Know where it goes. *Keep what\'s left.*',
        screens: [{ img: 'add', dur: 2.1, tap: [0.5, 0.47, 0.9] }, { img: 'history', dur: 2.3, zoom: 1.06 }, { img: 'home', dur: 2.2 }],
        actor: { who: 'kavya', expr: 'grin', pose: 'cheer' },
        say: [['kavya', 'Twenty rupees at a time.']],
      },
    },
  ],
};
