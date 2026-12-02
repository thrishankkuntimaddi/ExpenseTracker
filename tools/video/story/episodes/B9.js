// B9 · WITH IT · Savings — "Grandpa Goes Digital"  (💧 + 😂)   links: the power cut (A4), Grandpa's diaries, Kavya's placements, Rohan teaches him
window.EP = {
  code: 'B9', slot: 26, slug: 'GrandpaGoesDigital', title: 'Grandpa Goes Digital', tag: 'WITH IT · SAVINGS', coverTitle: 'Thatha goes digital', coverAt: 8,
  shots: [
    {
      set: 'home', opt: { month: 'MARCH' }, amb: 'room', music: 'playful',
      chips: [{ text: 'EP 26 · GRANDPA GOES DIGITAL', bg: '#F2C230', fg: '#1F1A17' }, 'THE RAO HOUSE · NO. 14', { text: 'SUNDAY · LESSON ONE', at: 'bottom', t0: 0.6 }],
      cam: { x: 580, y: 1000, z: 1.24 },
      actors: {
        raghav: { x: 380, mode: 'sit', y: 1220, pose: 'phone', expr: 'confused', props: { both: 'phone' }, lookAt: 'down' },
        rohan: { x: 780, mode: 'stand', y: 1300, pose: 'point', expr: 'smile', look: 'rohanT' },
      },
      beats: [
        { say: ['rohan', 'Thatha, tap here. Savings. Your FD goes here, the post office RD here.'], look: { rohan: 'raghav' } },
        { say: ['raghav', 'This button is too small for my thumb, Rohan.'], expr: { raghav: 'frustrated' }, sfx: 'tap' },
        { say: ['rohan', 'Use the other side of the thumb, Thatha!'], expr: { rohan: 'laugh' } },
        { say: ['raghav', 'After that power cut... no more diaries. *Teach me properly.*'], expr: { raghav: 'determined' }, look: { raghav: 'rohan' } },
      ],
    },
    {
      set: 'home', opt: { month: 'MAY' }, flash: true, label: 'FORTY YEARS OF DIARIES', music: 'flashback', amb: 'none',
      cam: { x: 520, y: 1000, z: 1.3 },
      actors: { raghav: { x: 420, mode: 'sit', y: 1220, pose: 'write', expr: 'proud', props: { l: 'diary', r: 'pen' }, spec: { hairStyle: 'side', hair: '#3A3330', moustache: '#3A3330', brow: '#3A3330' } } },
      beats: [
        { dur: 3.6, sfx: [['pen', 0.3], ['pen', 1.4]], fx: [{ type: 'cards', items: [['Diary 1984', 'FD ₹5,000'], ['Diary 1993', 'RD opened'], ['Diary 2002', 'FD renewed'], ['Diary 2011', 'Pension starts'], ['Diary 2019', '???']], stagger: 0.5, dur: 3.6, color: '#8A5A2B' }] },
        { think: ['raghav', 'Somewhere in these forty diaries... is everything.'] },
      ],
    },
    {
      set: 'home', opt: { month: 'MARCH', night: true }, amb: 'room', music: 'tense', tin: 'flash',
      chips: [{ text: 'ONE WEEK LATER', at: 'top' }],
      cam: { x: 620, y: 1000, z: 1.18 },
      actors: {
        raghav: { x: 360, mode: 'sit', y: 1220, pose: 'rest', expr: 'calm' },
        kavya: { x: 1300, mode: 'stand', y: 1300, pose: 'hold', expr: 'cry', props: { both: 'laptop' } },
        rohan: { x: 1000, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral', look: 'rohanT' },
      },
      beats: [
        { dur: 1.2, move: { kavya: { x: 760, walk: true, dur: 1.2 } } },
        { say: ['kavya', 'Thatha... my laptop just died. Placement tests start Monday. A new one is fifty thousand.'], look: { kavya: 'raghav' } },
        { dur: 0.6, pose: { raghav: 'phone' }, props: { raghav: { both: 'phone' } }, look: { raghav: 'down' }, sfx: 'tap', music: 'tender' },
        { dur: 3.0, fx: [{ type: 'list', title: 'Thatha\'s savings', items: [['Fixed deposit', '₹2,10,000'], ['Post office RD', '₹48,000'], ['Cash at home', '₹12,000']], y: 330, scale: 0.92, dur: 3.0 }] },
        { say: ['raghav', 'I know *exactly* what I have. Your laptop is my gift, ma.'], expr: { raghav: 'proud' }, look: { raghav: 'kavya' } },
        { dur: 1.4, expr: { kavya: 'teary_smile' }, pose: { kavya: 'rest' }, props: { kavya: {} } },
        { say: ['rohan', 'Thatha... you\'re faster than *me* on the app now.'], expr: { rohan: 'surprise' } },
        { say: ['raghav', 'Forty years of diaries. Now, one tap.'], expr: { raghav: 'laugh', kavya: 'laugh', rohan: 'laugh' } },
      ],
    },
    {
      set: 'home', opt: { month: 'MARCH' }, amb: 'room', music: 'warm', tin: 'whoosh',
      chips: [{ text: 'TWO WEEKS LATER', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        raghav: { x: 380, mode: 'sit', y: 1220, pose: 'rest', expr: 'calm' },
        kavya: { x: 800, mode: 'stand', y: 1300, pose: 'holdUp', expr: 'laugh', props: { both: 'laptop' } },
      },
      beats: [
        { say: ['kavya', 'Thatha! Cleared every test! Your laptop is *lucky!*'], look: { kavya: 'raghav' } },
        { say: ['raghav', 'Lucky? No, ma. It was *planned.*'], expr: { raghav: 'smug' }, look: { raghav: 'cam' } },
        { dur: 1.4, expr: { kavya: 'happy', raghav: 'proud' } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Savings', kicker: 'Expense Tracker · Savings', caption: 'Know *exactly* what you have.',
        screens: [{ img: 'savings', dur: 3.0, box: [0.03, 0.12, 0.94, 0.28] }, { img: 'history', dur: 2.4 }],
        actor: { who: 'raghav', expr: 'proud', pose: 'cheer' },
        say: [['raghav', 'Seventy-one years old. *Fully* digital.']],
      },
    },
  ],
};
