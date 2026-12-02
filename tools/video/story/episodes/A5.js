// A5 · WITHOUT IT · Budget — "Salary Day Hero"  (😂)   links: Arjun after A2, Arjun borrows from Vikram (B7), the flat (A8)
window.EP = {
  code: 'A5', slot: 13, slug: 'SalaryDayHero', title: 'Salary Day Hero', tag: 'WITHOUT IT · BUDGET', coverTitle: '₹65,000 gone by the 26th', coverAt: 25,
  shots: [
    {
      set: 'office', amb: 'office', music: 'playful',
      chips: [{ text: 'EP 13 · SALARY DAY HERO', bg: '#F2C230', fg: '#1F1A17' }, 'PAISA LABS', { text: 'DEC 1 · SALARY DAY', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        arjun: { x: 400, mode: 'stand', y: 1300, pose: 'phone', expr: 'grin', props: { both: 'phone' } },
        vikram: { x: 800, mode: 'stand', y: 1300, pose: 'cross', expr: 'neutral' },
      },
      beats: [
        { dur: 0.3, fx: [{ type: 'sms', title: 'BANK SMS · 10:00 AM', lines: ['Salary credited', '*+ ₹65,000.00*'], color: '#2E8B57', dur: 2.0 }] },
        { say: ['arjun', 'Sixty-five thousand. This month, I am a *king.*'], wait: 1.9, pose: { arjun: 'cheer2' }, props: { arjun: {} }, expr: { arjun: 'laugh' } },
        { say: ['vikram', 'Make a budget, bro. Remember last month?'], look: { vikram: 'arjun' }, expr: { vikram: 'stern' } },
        { say: ['arjun', 'Budgets are for people with *small* salaries.'], expr: { arjun: 'smug' }, pose: { arjun: 'hips' } },
        { dur: 1.3, expr: { vikram: 'disgust' }, look: { vikram: 'cam' }, sfx: 'boing' },
      ],
    },
    {
      set: 'street', amb: 'street', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'DEC 2 – DEC 25', at: 'top' }],
      cam: { x: 540, y: 1000, z: 1.24 },
      actors: { arjun: { x: 540, mode: 'stand', y: 1300, pose: 'cheer', expr: 'grin', props: { l: 'bag' } } },
      beats: [
        { dur: 5.2, sfx: [['cash', 0.4, 0.6], ['cash', 1.2, 0.6], ['cash', 2.0, 0.6], ['cash', 2.8, 0.6], ['cash', 3.6, 0.6]],
          fx: [
            { type: 'cards', items: [['Phone EMI', '₹6,200'], ['Team party', '₹5,800'], ['Big sale!!', '₹8,999'], ['Food apps × 22', '₹7,400'], ['Cabs', '₹3,200'], ['Gadget "deal"', '₹4,999'], ['Weekend out', '₹9,000']], stagger: 0.55, dur: 5.2 },
            { type: 'progress', label: 'Left this month', from: 1, to: 0.14, fill: 4.6, fmt: (v) => '₹' + (Math.round(v * 65000 / 100) * 100).toLocaleString('en-IN'), color: '#C2352B', y: 1560, sub: 'Every swipe felt small', dur: 5.2 },
          ] },
        { say: ['arjun', 'Treat yourself, Arjun. You *deserve* it.'], expr: { arjun: 'smug' }, pose: { arjun: 'bag' }, props: { arjun: { r: 'bag' } } },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'DEC 15', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.24 },
      actors: {
        arjun: { x: 400, mode: 'stand', y: 1300, pose: 'phone', expr: 'grin', props: { both: 'phone' }, lookAt: 'down' },
        priya: { x: 800, mode: 'stand', y: 1300, pose: 'cross', expr: 'neutral' },
      },
      beats: [
        { say: ['priya', 'Arjun. My twelve thousand? You said *next month.*'], look: { priya: 'arjun' } },
        { dur: 0.8, expr: { arjun: 'surprise' }, look: { arjun: 'priya' } },
        { say: ['arjun', 'Next month! Pakka promise!'], expr: { arjun: 'sheepish' }, pose: { arjun: 'namaste' }, props: { arjun: {} } },
        { say: ['priya', 'That\'s what *everyone* says.'], expr: { priya: 'sad' }, look: { priya: 'cam' } },
        { dur: 1.0, move: { arjun: { x: -200, walk: true, dur: 1.0 } }, sfx: 'whoosh' },
      ],
    },
    {
      set: 'flat', opt: { night: true }, amb: 'night', music: 'stop', tin: 'flash',
      chips: [{ text: 'DEC 26 · 10:30 PM', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.25 },
      actors: {
        arjun: { x: 380, mode: 'sit', y: 1250, pose: 'phone', expr: 'worried', props: { both: 'phone' } },
        vikram: { x: 820, mode: 'sit', y: 1250, pose: 'hold', expr: 'neutral', props: { both: 'laptop' } },
      },
      beats: [
        { dur: 0.3, fx: [{ type: 'sms', title: 'BALANCE', lines: ['A/c XX9013', 'Avl Bal: *₹412.00*'], dur: 2.2, y: 420 }] },
        { say: ['arjun', 'Vikram... can you lend me five thousand? Just till the first.'], wait: 2.3, expr: { arjun: 'sheepish' }, pose: { arjun: 'namaste' }, props: { arjun: {} }, look: { arjun: 'vikram' } },
        { say: ['vikram', 'The *king* needs a loan?'], expr: { vikram: 'smug' }, look: { vikram: 'arjun' } },
      ],
    },
    {
      set: 'office', flash: true, label: 'REPLAY · DEC 1', amb: 'none', music: 'none',
      cam: { x: 420, y: 980, z: 1.5 },
      actors: { arjun: { x: 400, mode: 'stand', y: 1300, pose: 'hips', expr: 'smug' } },
      beats: [{ say: ['arjun', 'Budgets are for people with *small* salaries.', { speed: 0.92 }] }],
    },
    {
      set: 'flat', opt: { night: true }, amb: 'night', music: 'sad', tin: 'flash',
      cam: { x: 600, y: 1000, z: 1.25 },
      actors: {
        arjun: { x: 380, mode: 'sit', y: 1250, pose: 'facepalm', expr: 'embarrassed' },
        vikram: { x: 820, mode: 'sit', y: 1250, pose: 'hold', expr: 'smug', props: { both: 'laptop' } },
      },
      beats: [
        { say: ['arjun', 'Okay. Small salary people were right.'], expr: { arjun: 'tired' } },
        { dur: 1.6, pose: { vikram: 'giveL' }, props: { vikram: { l: 'cash' } }, expr: { vikram: 'smile' }, fx: [{ type: 'money', from: [760, 1000], to: [420, 1000], n: 5, fly: 0.8 }] },
        { say: ['vikram', 'Five thousand. And yes, I\'m *writing it down.*'], expr: { vikram: 'smug' }, pose: { vikram: 'type' }, props: { vikram: { both: 'laptop' } } },
        { dur: 1.2, expr: { arjun: 'sheepish' }, look: { arjun: 'cam' } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.6, fx: [{ type: 'big', text: '₹65,000 in. *₹412* by the 26th.', sub: 'If you don\'t plan your money, it plans you.', size: 60 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Budget', kicker: 'Expense Tracker · Budget', caption: 'Give every rupee *a job.*',
        screens: [{ img: 'budget', dur: 2.8, zoom: 1.05, box: [0.03, 0.12, 0.94, 0.3] }, { img: 'home', dur: 2.2, box: [0.04, 0.11, 0.92, 0.25] }],
        actor: { who: 'arjun', expr: 'sheepish', pose: 'scratch' },
        say: [['arjun', 'Next salary? *Budget first.* King later.']],
      },
    },
  ],
};
