// B10 · WITH IT · Debts & Lending — "Bro, You're a Bank"  (😂)   links: Rohan's arc from A1 (the 20th, the call with Amma), Imran, Sai, Tanvi, Room 214
window.EP = {
  code: 'B10', slot: 29, slug: 'BroYoureABank', title: 'Bro, You\'re a Bank', tag: 'WITH IT · DEBTS', coverTitle: '"Bro, you\'re a bank"', coverAt: 52,
  shots: [
    {
      set: 'hostel', opt: { month: 'APRIL' }, amb: 'night', music: 'playful',
      chips: [{ text: 'EP 29 · BRO, YOU\'RE A BANK', bg: '#F2C230', fg: '#1F1A17' }, 'BOYS HOSTEL · ROOM 214', { text: 'APRIL 3', at: 'bottom', t0: 0.6 }],
      cam: { x: 570, y: 990, z: 1.26 },
      actors: {
        rohan: { x: 380, mode: 'sit', pose: 'phone', expr: 'calm', props: { both: 'phone' }, lookAt: 'down' },
        imran: { x: 770, mode: 'sit', pose: 'namaste', expr: 'sheepish' },
      },
      beats: [
        { say: ['imran', 'Rohan, five hundred for mess fees? I\'ll return it Friday.'], look: { imran: 'rohan' } },
        { say: ['rohan', 'Sure.'], expr: { rohan: 'smile' }, sfx: [['tap', 0.4], ['tap', 0.7]] },
        { dur: 1.8, fx: [{ type: 'note', text: 'Imran · lent ₹500 · mess fee', x: 540, y: 520, rot: -3, chars: 16, dur: 1.8 }] },
        { say: ['imran', 'You\'re... *writing it down?*'], expr: { imran: 'surprise' } },
        { say: ['rohan', 'Since the twentieth of October. Never again.'], expr: { rohan: 'determined' }, look: { rohan: 'imran' } },
      ],
    },
    {
      set: 'hostel', opt: { month: 'OCTOBER' }, flash: true, label: 'FLASHBACK · OCT 20', music: 'flashback', amb: 'none',
      cam: { x: 500, y: 960, z: 1.45 },
      actors: { rohan: { x: 400, mode: 'sit', pose: 'phoneEar', expr: 'cry', props: { r: 'phone' } } },
      beats: [{ say: ['rohan', 'Yes, Amma... everything is fine.', { speed: 0.92 }] }, { dur: 1.0 }],
    },
    {
      set: 'canteen', amb: 'canteen', music: 'comedy', tin: 'flash',
      chips: [{ text: 'THE SEMESTER', at: 'top' }],
      cam: { x: 560, y: 1000, z: 1.12 },
      actors: {
        sai: { x: 230, mode: 'sit', y: 1250, pose: 'namaste', expr: 'grin' },
        rohan: { x: 540, mode: 'sit', y: 1250, pose: 'phone', expr: 'calm', props: { both: 'phone' }, look: 'rohanT' },
        tanvi: { x: 850, mode: 'sit', y: 1250, pose: 'namaste', expr: 'grin' },
      },
      beats: [
        { say: ['sai', 'Bro, three hundred? Recharge.'], look: { sai: 'rohan' } },
        { say: ['tanvi', 'Four hundred? Xerox and chai.'], look: { tanvi: 'rohan' } },
        { dur: 2.6, sfx: [['tap', 0.3], ['tap', 0.9], ['tap', 1.5]], fx: [{ type: 'cards', items: [['Imran · mess fee', '₹500'], ['Sai · recharge', '₹300'], ['Tanvi · xerox + chai', '₹400'], ['Kiran · auto', '₹250']], stagger: 0.4, dur: 2.6, color: '#E67E22' }] },
        { say: ['rohan', 'Done. Done. Done.'], expr: { rohan: 'smug' } },
      ],
    },
    {
      set: 'hostel', opt: { month: 'MAY' }, amb: 'room', music: 'playful', tin: 'whoosh',
      chips: [{ text: 'MAY 28 · SEMESTER ENDS FRIDAY', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.0 },
      actors: {
        imran: { x: 160, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
        sai: { x: 400, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
        rohan: { x: 680, mode: 'stand', y: 1300, pose: 'phone', expr: 'calm', props: { both: 'phone' }, look: 'rohanT' },
        tanvi: { x: 960, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['rohan', 'Guys. Imran five hundred, Sai three hundred, Tanvi four hundred. Kiran owes two fifty.'] },
        { dur: 0.8, expr: { imran: 'surprise', sai: 'surprise', tanvi: 'surprise' } },
        { say: ['sai', 'Bro... you remember *everything?*'], expr: { sai: 'shock' }, look: { sai: 'rohan' } },
        { say: ['rohan', 'No. My app does.'], expr: { rohan: 'smug' } },
        { dur: 1.6, pose: { imran: 'give', sai: 'give', tanvi: 'giveL' }, props: { imran: { r: 'note500' }, sai: { r: 'cash' }, tanvi: { l: 'cash' } }, sfx: 'cash',
          fx: [{ type: 'money', from: [200, 1000], to: [680, 980], n: 4 }, { type: 'money', from: [960, 1000], to: [700, 980], n: 4, at: 0.3 }] },
        { say: ['imran', 'Bro, you\'re *literally* a bank.'], expr: { imran: 'laugh' }, pose: { imran: 'rest', sai: 'rest', tanvi: 'rest' }, props: { imran: {}, sai: {}, tanvi: {} },
          fx: [{ type: 'counter', text: 'SETTLED:  4 of 4', bg: '#EAF7EE', fg: '#2E8B57', until: 'shot', y: 1520 }] },
        { say: ['rohan', 'A bank with *zero* bad loans.'], expr: { rohan: 'grin', sai: 'laugh', tanvi: 'laugh', imran: 'laugh' }, pose: { rohan: 'cheer' }, props: { rohan: { l: 'phone' } }, sfx: [['cheer', 0.3, 0.4]] },
      ],
    },
    {
      set: 'hostel', opt: { month: 'MAY' }, amb: 'night', music: 'tender', tin: 'whoosh',
      chips: [{ text: 'THAT NIGHT', at: 'top' }],
      cam: { x: 520, y: 900, z: 1.4 },
      inset: { who: 'lakshmi', label: 'AMMA', bg: '#E3F1EC', x: 845, y: 400, r: 150, expr: 'tender', bubble: [370, 420] },
      actors: { rohan: { x: 400, mode: 'sit', pose: 'phoneEar', expr: 'calm', props: { r: 'phone' }, lookAt: 0.6, look: 'rohanT' } },
      beats: [
        { dur: 0.8, sfx: [['ring', 0, 0.7]] },
        { say: ['lakshmi', 'Kanna, did you eat? Is the money *enough?*', { phone: true }] },
        { say: ['rohan', 'More than enough, Amma. And this time... it\'s *true.*'], expr: { rohan: 'teary_smile' } },
        { say: ['lakshmi', 'I can hear it in your voice. *Proud* of you, kanna.', { phone: true }], inset: 'teary_smile', expr: { rohan: 'happy' } },
        { dur: 1.6, cam: { x: 520, y: 960, z: 1.3, dur: 1.4 } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Debts', kicker: 'Expense Tracker · Debts', caption: 'Lend freely. *Get it back.*',
        screens: [{ img: 'debts_rohan', dur: 3.2, box: [0.03, 0.53, 0.94, 0.33] }, { img: 'history', dur: 2.0 }],
        actor: { who: 'rohan', look: 'rohanT', expr: 'grin', pose: 'cheer' },
        say: [['rohan', 'From broke on the twentieth... to the bank of *Room 214.*']],
      },
    },
  ],
};
