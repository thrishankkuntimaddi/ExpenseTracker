// A1 · WITHOUT IT · Expenses — "The 20th"  (😂 → 💧)
window.EP = {
  code: 'A1', slot: 1, slug: 'The20th', title: 'The 20th', tag: 'WITHOUT IT · EXPENSES', coverTitle: '₹340 on the 20th?!', coverAt: 9.2,
  shots: [
    {
      set: 'hostel', opt: { month: 'OCTOBER' }, amb: 'night', music: 'playful',
      chips: [{ text: 'EP 01 · THE 20TH', bg: '#F2C230', fg: '#1F1A17' }, 'BOYS HOSTEL · ROOM 214', { text: 'OCT 20 · 9:40 PM', at: 'bottom', t0: 0.6 }],
      cam: { x: 570, y: 990, z: 1.26 },
      actors: {
        rohan: { x: 380, mode: 'sit', pose: 'phone', expr: 'calm', props: { both: 'phone' }, lookAt: 'down' },
        imran: { x: 770, mode: 'sit', pose: 'hold', expr: 'neutral', props: { both: 'book' }, lookAt: 'down' },
      },
      beats: [
        { dur: 2.2, expr: { rohan: 'smile' } },
        { say: ['imran', 'Bro, mess fees are due tomorrow. *Two thousand.*'], look: { imran: 'rohan', rohan: 'auto' }, expr: { imran: 'neutral' } },
        { say: ['rohan', 'Relax. I have money.'], expr: { rohan: 'smug' }, pose: { rohan: 'phone' } },
        { dur: 0.5, look: { rohan: 'down' }, expr: { rohan: 'neutral' }, music: 'stop',
          fx: [{ type: 'sms', title: 'BANK SMS · now', lines: ['A/c XX4821 debited ₹180.00', 'Avl Bal: *₹340.00*'], dur: 3.4 }] },
        { dur: 1.0, expr: { rohan: 'surprise' }, cam: { on: 'rohan', z: 1.7, dur: 0.6 } },
        { dur: 0.6, expr: { rohan: 'shock' }, shake: 'hit', sfx: 'shock', props: { rohan: { both: 'phone', shake: 1 } }, pose: { rohan: 'phoneUp' },
          fx: [{ type: 'counter', text: 'BALANCE  ₹340', until: 'shot', at: 0.3 }] },
        { say: ['rohan', 'Three hundred and forty?!', { show: '*₹340?!*' }], props: { rohan: { both: 'phone' } } },
        { say: ['imran', 'Wait. Wasn\'t it six thousand on the first?'], expr: { imran: 'confused', rohan: 'worried' }, look: { imran: 'rohan' }, cam: { x: 570, y: 990, z: 1.3 } },
        { say: ['rohan', 'It\'s only the *20th!* I didn\'t even buy anything!'], expr: { rohan: 'frustrated' }, pose: { rohan: 'throwUp' }, props: { rohan: { r: 'phone' } } },
        { say: ['imran', 'Nothing? Think, bro.'], expr: { imran: 'smug', rohan: 'thinking' }, pose: { rohan: 'chin' } },
      ],
    },
    {
      set: 'canteen', flash: true, label: 'FLASHBACK · OCT 1 – 19', music: 'comedy', amb: 'canteen',
      cam: { x: 540, y: 1000, z: 1.22 },
      actors: {
        sai: { x: 230, mode: 'sit', y: 1250, pose: 'rest', expr: 'smile' },
        rohan: { x: 540, mode: 'sit', y: 1250, pose: 'cheer', expr: 'grin', props: { r: 'cup' } },
        tanvi: { x: 850, mode: 'sit', y: 1250, pose: 'rest', expr: 'smile' },
      },
      beats: [
        { say: ['rohan', 'Chai is on me, guys!'], sfx: 'cash', expr: { sai: 'laugh', tanvi: 'happy' } },
        { say: ['sai', 'Rohan, you\'re a *legend!*'], pose: { sai: 'cheer2' }, expr: { sai: 'laugh' } },
        { say: ['rohan', 'Twenty rupees here, fifty there... what\'s the big deal?'], expr: { rohan: 'smug' }, pose: { rohan: 'shrug' }, props: { rohan: {} } },
        { dur: 2.6, expr: { rohan: 'grin', sai: 'grin', tanvi: 'laugh' },
          fx: [{ type: 'cards', items: [['Chai × 14', '₹280'], ['Biryani', '₹249'], ['Movie', '₹180'], ['Recharge', '₹299'], ['Momos', '₹120'], ['Auto × 3', '₹150'], ['Maggi × 6', '₹84'], ['Sai\'s b\'day', '₹1,100']], stagger: 0.17, dur: 3.3 }] },
        { dur: 1.1, fx: [{ type: 'stamp', text: '+ 31 MORE', y: 1380, dur: 1.2 }] },
      ],
    },
    {
      set: 'hostel', opt: { month: 'OCTOBER' }, amb: 'night', music: 'stop', tin: 'flash',
      cam: { x: 570, y: 990, z: 1.3 },
      actors: {
        rohan: { x: 380, mode: 'sit', pose: 'limp', expr: 'sheepish', props: { r: 'phone' } },
        imran: { x: 770, mode: 'sit', pose: 'hold', expr: 'stern', props: { both: 'book' } },
      },
      beats: [
        { say: ['imran', 'Small spends, bro. They *add up.* Did you write any of it down?'], fx: [{ type: 'counter', text: 'BALANCE  ₹340', until: 'shot' }] },
        { say: ['rohan', 'Who writes down *chai?*'], expr: { rohan: 'sheepish', imran: 'disgust' }, pose: { rohan: 'scratch' } },
        { dur: 0.4, music: 'sad' },
        { say: ['rohan', 'Eleven more days...'], expr: { rohan: 'tired' }, pose: { rohan: 'limp' }, cam: { x: 470, y: 900, z: 1.45, dur: 1.2 },
          fx: [{ type: 'calendar', month: 'OCTOBER', start: 3, circle: 20, cross: [...Array(19)].map((_, i) => i + 1), crossAt: 0.05, crossGap: 0.02, hl: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31], hlAt: 0.6, hlGap: 0.09, y: 760, scale: 0.78, dur: 3.2 }] },
        { dur: 1.4, sfx: [['ring', 0.1, 0.8]], expr: { rohan: 'worried' }, look: { rohan: 'down' } },
      ],
    },
    {
      set: 'hostel', opt: { month: 'OCTOBER' }, amb: 'night', music: 'sad', tin: 'cut',
      cam: { x: 520, y: 900, z: 1.4 },
      inset: { who: 'lakshmi', label: 'AMMA', bg: '#E3F1EC', x: 845, y: 400, r: 150, expr: 'tender', bubble: [370, 420] },
      actors: {
        rohan: { x: 380, mode: 'sit', pose: 'phoneEar', expr: 'worried', props: { r: 'phone' }, lookAt: 0.6 },
        imran: { x: 770, mode: 'sit', pose: 'hold', expr: 'neutral', props: { both: 'book' }, lookAt: 'rohan' },
      },
      beats: [
        { say: ['lakshmi', 'Kanna, did you eat? Is the money *enough?*', { phone: true }] },
        { dur: 1.3, expr: { rohan: 'sad' } },
        { say: ['rohan', 'Yes, Amma... everything is *fine.*'], expr: { rohan: 'teary_smile' } },
        { say: ['lakshmi', 'Appa is saving every rupee for your fees. Study well, okay?', { phone: true }], inset: 'smile', expr: { rohan: 'cry' }, cam: { on: 'rohan', z: 1.6, dy: 250, dur: 2.5 } },
        { say: ['rohan', 'Okay, Amma.'], expr: { rohan: 'cry' } },
        { dur: 2.0, pose: { imran: 'giveL', rohan: 'limp' }, props: { imran: {}, rohan: { r: 'phone' } }, expr: { imran: 'tender', rohan: 'sad' }, cam: { x: 570, y: 960, z: 1.3, dur: 1.6 },
          fx: [{ type: 'counter', text: 'DAYS TILL MONEY FROM HOME:  11', until: 'shot', y: 1480 }] },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [
        { dur: 3.0, fx: [{ type: 'big', text: 'Where did *₹5,660* go?', sub: 'He never wrote down a single rupee.', y: 960, bg: '#1F1A17' }] },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Expenses', kicker: 'Expense Tracker · Expenses', caption: 'Every ₹20. *Written down.*',
        screens: [{ img: 'add', dur: 2.2, tap: [0.5, 0.47, 0.9] }, { img: 'history', dur: 2.4, zoom: 1.08 }, { img: 'stats', dur: 2.2 }],
        actor: { who: 'rohan', expr: 'grin', pose: 'cheer' },
        say: [['rohan', 'Next month? Every chai goes in.']],
      },
    },
  ],
};
