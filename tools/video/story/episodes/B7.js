// B7 · WITH IT · Responsibilities — "Clearing the List"  (🙂 → 💧)   links: Vikram & Arjun's flat, Priya never gets paid back (A10), the bike (A8)
window.EP = {
  code: 'B7', slot: 20, slug: 'ClearingTheList', title: 'Clearing the List', tag: 'WITH IT · RESPONSIBILITIES', coverTitle: '₹63,000 owed. ₹0 left.', coverAt: 55,
  shots: [
    {
      set: 'flat', opt: { night: true }, amb: 'night', music: 'warm',
      chips: [{ text: 'EP 20 · CLEARING THE LIST', bg: '#F2C230', fg: '#1F1A17' }, 'VIKRAM & ARJUN\'S FLAT', { text: 'JANUARY 1 · 11:00 PM', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 1.24 },
      actors: {
        vikram: { x: 380, mode: 'sit', y: 1250, pose: 'phone', expr: 'determined', props: { both: 'phone' }, lookAt: 'down' },
        arjun: { x: 820, mode: 'sit', y: 1250, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['vikram', 'New year. One rule. Everything I owe goes on *one list.*'] },
        { dur: 3.4, sfx: [['typing', 0.2, 0.6]],
          fx: [{ type: 'list', title: 'What I owe', items: [['Amma\'s hospital loan · Mohan mama', '₹40,000'], ['Divya\'s college fee', '₹15,000'], ['My own debt · Priya', '₹8,000']], y: 360, scale: 0.92, dur: 3.4 }] },
        { say: ['arjun', 'That\'s... sixty-three thousand, bro.'], expr: { arjun: 'shock' }, look: { arjun: 'vikram' } },
        { say: ['vikram', 'That\'s why it\'s written down. You can\'t clear what you can\'t *see.*'], expr: { vikram: 'determined' }, look: { vikram: 'arjun' } },
        { say: ['arjun', 'And the bike?'], expr: { arjun: 'confused' } },
        { say: ['vikram', 'The bike can wait. Amma can\'t.'], expr: { vikram: 'tender' }, music: 'tender' },
      ],
    },
    {
      set: 'paper', opt: { color: '#FFF4DE', dots: '#F2DDB4' }, amb: 'none', music: 'hopeful', tin: 'whoosh',
      beats: [
        { dur: 4.8, fx: [
          { type: 'text', text: 'Month by month...', y: 330, size: 64, dur: 4.8 },
          { type: 'cards', items: [['Jan · Mohan mama', '₹8,000 ✓'], ['Feb · Divya\'s fee', '₹7,500 ✓'], ['Mar · Mohan mama', '₹8,000 ✓'], ['Apr · Priya', '₹6,000 ✓'], ['May · Divya\'s fee', '₹7,500 ✓'], ['Jun · Mohan mama', '₹12,000 ✓']], color: '#2E8B57', stagger: 0.45, dur: 4.8,
            pos: [[290, 620, -6], [790, 600, 6], [260, 860, 4], [810, 840, -5], [300, 1100, -3], [780, 1090, 7]] },
        ] },
        { dur: 4.4, fx: [{ type: 'progress', label: 'Cleared', from: 0, to: 1, fill: 3.0, fmt: (v) => '₹' + (Math.round(v * 63000 / 100) * 100).toLocaleString('en-IN') + ' / ₹63,000', color: '#2E8B57', y: 900, sub: 'Responsibilities · cleared one by one', dur: 4.4 }] },
      ],
    },
    {
      set: 'flat', opt: {}, amb: 'room', music: 'tender', tin: 'flash',
      chips: [{ text: 'JULY 3', at: 'top' }],
      cam: { x: 520, y: 900, z: 1.4 },
      inset: { who: 'vmother', label: 'AMMA', bg: '#F7E6B5', x: 845, y: 400, r: 150, expr: 'tender', bubble: [370, 420] },
      actors: { vikram: { x: 420, mode: 'sit', y: 1250, pose: 'phoneEar', expr: 'neutral', props: { r: 'phone' }, lookAt: 0.6 } },
      beats: [
        { say: ['vmother', 'Kanna, Mohan mama says you paid the last installment. You didn\'t have to rush...', { phone: true }] },
        { say: ['vikram', 'I wanted to, Amma. You shouldn\'t owe anyone because of me.'], expr: { vikram: 'teary_smile' } },
        { say: ['vmother', 'My son. My *proud* son.', { phone: true }], inset: 'teary_smile', expr: { vikram: 'cry' }, cam: { on: 'vikram', z: 1.65, dy: 140, dur: 2 } },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'playful', tin: 'whoosh',
      chips: [{ text: 'PAISA LABS', at: 'top' }],
      cam: { x: 640, y: 1000, z: 1.16 },
      actors: {
        vikram: { x: 380, mode: 'stand', y: 1300, pose: 'give', expr: 'smile', props: { r: 'cash' } },
        priya: { x: 760, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
        arjun: { x: 1120, mode: 'stand', y: 1300, pose: 'phone', expr: 'neutral', props: { both: 'phone' }, lookAt: 'down' },
      },
      beats: [
        { say: ['vikram', 'Priya. The last two thousand. We\'re *clear.*'], look: { vikram: 'priya' }, sfx: 'cash' },
        { dur: 1.0, expr: { priya: 'surprise' } },
        { say: ['priya', 'You\'re the first person who ever paid me back... without me asking.'], expr: { priya: 'teary_smile' } },
        { dur: 1.0, look: { priya: 'arjun' }, expr: { priya: 'smug' } },
        { say: ['priya', 'Some people could *learn.*'], look: { priya: 'arjun' } },
        { dur: 1.4, expr: { arjun: 'embarrassed' }, pose: { arjun: 'facepalm' }, props: { arjun: {} }, move: { arjun: { x: 1500, walk: true, dur: 1.4 } }, sfx: 'boing' },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Responsibilities', kicker: 'Expense Tracker · Responsibilities', caption: 'List it. Clear it. *Feel light.*',
        screens: [{ img: 'resp_vikram_list', dur: 3.2, box: [0.03, 0.42, 0.94, 0.38] }, { img: 'people', dur: 2.4 }],
        actor: { who: 'vikram', expr: 'proud', pose: 'cheer' },
        say: [['vikram', 'Sixty-three thousand. *Zero* left.']],
      },
    },
  ],
};
