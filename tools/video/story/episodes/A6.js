// A6 · WITHOUT IT · Trips — "Gokarna Gang"  (😂)   links: Rohan & Imran's hostel room (A1), Sai & Tanvi, Rohan's growth (B10)
window.EP = {
  code: 'A6', slot: 16, slug: 'GokarnaGang', title: 'Gokarna Gang', tag: 'WITHOUT IT · TRIPS', coverTitle: 'Who paid for the fuel?!', coverAt: 22,
  shots: [
    {
      set: 'beach', amb: 'beach', music: 'playful',
      chips: [{ text: 'EP 16 · GOKARNA GANG', bg: '#F2C230', fg: '#1F1A17' }, 'GOKARNA BEACH', { text: 'DAY 3 · LAST SUNSET', at: 'bottom', t0: 0.6 }],
      cam: { x: 580, y: 1000, z: 0.98 },
      actors: {
        rohan: { x: 200, mode: 'stand', y: 1300, pose: 'cheer', expr: 'laugh', look: 'rohanT' },
        sai: { x: 450, mode: 'stand', y: 1300, pose: 'cheer2', expr: 'laugh' },
        imran: { x: 700, mode: 'stand', y: 1300, pose: 'wave', expr: 'grin' },
        tanvi: { x: 950, mode: 'stand', y: 1300, pose: 'rest', expr: 'happy' },
      },
      beats: [
        { say: ['rohan', 'Best. Trip. EVER!'], sfx: [['cheer', 0.3, 0.5]] },
        { say: ['tanvi', 'Wait... is anyone tracking the money?'], expr: { tanvi: 'confused' }, pose: { rohan: 'rest', sai: 'rest', imran: 'rest' } },
        { say: ['sai', 'Relax! We\'ll settle it back home.'], expr: { sai: 'smug' }, pose: { sai: 'shrug' } },
        { say: ['imran', 'Easy. I remember *everything.*'], expr: { imran: 'smug' }, pose: { imran: 'cross' } },
        { say: ['rohan', 'Famous last words.'], expr: { rohan: 'grin', tanvi: 'laugh' }, look: { rohan: 'cam' }, sfx: 'boing' },
        { dur: 3.2, expr: { rohan: 'grin', sai: 'grin', imran: 'grin', tanvi: 'smile' }, pose: { rohan: 'cheer', sai: 'cheer2', imran: 'cheer', tanvi: 'wave' },
          fx: [{ type: 'cards', items: [['Fuel · ???', '₹2,400'], ['Shack stay · ???', '₹4,800'], ['Fish thali · ???', '₹1,600'], ['Bus · ???', '₹1,440'], ['Snacks · ???', '₹380']], stagger: 0.35, dur: 3.2, color: '#8A5A2B' }] },
      ],
    },
    {
      set: 'paper', opt: { color: '#DCEFE9', dots: '#C4E2D8' }, amb: 'none', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'BACK HOME · THE GROUP CHAT', at: 'top' }],
      beats: [
        { dur: 9.4, fx: [{ type: 'whatsapp', title: 'Gokarna Gang 🌴', subtitle: 'Rohan, Sai, Imran, Tanvi', gap: 1.0, y: 980, scale: 1.08, msgs: [
          ['Sai', 'Guys I paid fuel. 2,400.'],
          ['Rohan', 'I paid the stay!! 4,800!!', true],
          ['Tanvi', 'Who paid for the fish thali??'],
          ['Imran', 'Me? Or was it Sai? 🤔'],
          ['Sai', 'Bro I paid parking TWICE'],
          ['Tanvi', 'Rohan you owe me for snacks'],
          ['Rohan', 'Since WHEN??', true],
          ['Imran', 'I remember everything and none of you are right'],
          ['~', 'Imran left the group'],
        ] }] },
      ],
    },
    {
      set: 'hostel', opt: { month: 'JANUARY' }, amb: 'night', music: 'stop', tin: 'whoosh',
      chips: [{ text: 'ONE WEEK LATER · NOBODY IS TALKING', at: 'top' }],
      cam: { x: 570, y: 990, z: 1.28 },
      actors: {
        rohan: { x: 380, mode: 'sit', pose: 'cross', expr: 'angry', lookAt: -1, look: 'rohanT' },
        imran: { x: 770, mode: 'sit', pose: 'cross', expr: 'angry', lookAt: 1 },
      },
      beats: [
        { dur: 1.6, sfx: [['clock', 0, 0.5]] },
        { say: ['rohan', 'Bro... are we still not talking about the bus money?'], look: { rohan: 'imran' }, expr: { rohan: 'sheepish' } },
        { say: ['imran', 'Fourteen forty. I paid *fourteen forty.*'], look: { imran: 'rohan' }, expr: { imran: 'stern' } },
        { say: ['rohan', 'I paid the whole stay! That\'s way more!'], expr: { rohan: 'frustrated' }, pose: { rohan: 'throwUp' } },
        { say: ['imran', 'Prove it.'], expr: { imran: 'smug' }, music: 'sad' },
        { dur: 1.8, pose: { rohan: 'phone' }, props: { rohan: { both: 'phone' } }, expr: { rohan: 'worried' }, look: { rohan: 'down' } },
        { think: ['rohan', 'Nothing. Not one entry.'], expr: { rohan: 'sad' } },
      ],
    },
    {
      set: 'canteen', amb: 'canteen', music: 'playful', tin: 'whoosh',
      chips: [{ text: 'NEXT DAY · CANTEEN', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.25 },
      actors: {
        rohan: { x: 400, mode: 'sit', y: 1250, pose: 'limp', expr: 'tired', look: 'rohanT' },
        kavya: { x: 800, mode: 'stand', y: 1300, pose: 'hips', expr: 'smug' },
      },
      beats: [
        { say: ['kavya', 'Let me guess. You didn\'t put the trip in *Trips.*'], look: { kavya: 'rohan' } },
        { say: ['rohan', 'What trip-thing?'], expr: { rohan: 'confused' }, look: { rohan: 'kavya' } },
        { say: ['kavya', 'Exactly.'], expr: { kavya: 'smug' }, look: { kavya: 'cam' }, sfx: 'sad' },
      ],
    },
    {
      set: 'beach', flash: true, label: 'REPLAY · GOKARNA', amb: 'none', music: 'flashback',
      cam: { x: 450, y: 980, z: 1.4 },
      actors: { sai: { x: 450, mode: 'stand', y: 1300, pose: 'shrug', expr: 'smug' } },
      beats: [{ say: ['sai', 'Relax! We\'ll settle it back home.', { speed: 0.9 }] }],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'flash',
      beats: [{ dur: 3.8, fx: [{ type: 'big', text: '₹11,400 spent. *0* written down.', sub: '4 friends · 1 group chat · 0 answers', size: 62 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Trips', kicker: 'Expense Tracker · Trips & splits', caption: 'Next trip? *Settle in seconds.*',
        screens: [{ img: 'gtrip_people', dur: 2.6, box: [0.03, 0.33, 0.94, 0.38] }, { img: 'gtrip_whopays', dur: 2.8, box: [0.03, 0.36, 0.94, 0.2] }],
        actor: { who: 'rohan', look: 'rohanT', expr: 'sheepish', pose: 'scratch' },
        say: [['rohan', 'Next trip, the app does the math. *Not* our memory.']],
      },
    },
  ],
};
