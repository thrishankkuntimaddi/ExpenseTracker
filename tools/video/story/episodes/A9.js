// A9 · WITHOUT IT · Savings — "The Rice Tin Bank"  (💧 + 😂)   links: Lakshmi's money (B2), Grandma, Grandpa's health, Ramesh anna lends (A3/B3)
window.EP = {
  code: 'A9', slot: 25, slug: 'TheRiceTinBank', title: 'The Rice Tin Bank', tag: 'WITHOUT IT · SAVINGS', coverTitle: 'The rice tin bank', coverAt: 30,
  shots: [
    {
      set: 'kitchen', amb: 'kitchen', music: 'playful',
      chips: [{ text: 'EP 25 · THE RICE TIN BANK', bg: '#F2C230', fg: '#1F1A17' }, 'THE RAO KITCHEN', { text: 'THREE YEARS OF "SAFE" PLACES', at: 'bottom', t0: 0.6 }],
      cam: { x: 560, y: 1000, z: 1.22 },
      actors: {
        lakshmi: { x: 360, mode: 'stand', y: 1300, pose: 'hold', expr: 'smug', props: { both: 'cash' } },
        sarojini: { x: 800, mode: 'stand', y: 1300, pose: 'cross', expr: 'smug' },
      },
      beats: [
        { say: ['sarojini', 'Rice tin, saree fold, old purse, Diwali box... Lakshmi, you are a *walking bank.*'] },
        { say: ['lakshmi', 'The safest bank in the world, Atthamma.'], expr: { lakshmi: 'proud' } },
        { say: ['sarojini', 'And how much is in this bank?'], expr: { sarojini: 'confused' } },
        { say: ['lakshmi', 'Enough. I think.'], expr: { lakshmi: 'sheepish' }, sfx: 'boing',
          fx: [{ type: 'cards', items: [['Rice tin', '₹ ?'], ['Blue saree fold', '₹ ?'], ['Old purse', '₹ ?'], ['Diwali box', '₹ ?'], ['Under the calendar', '₹ ?']], stagger: 0.3, dur: 3.0, color: '#8A5A2B' }] },
        { dur: 1.6 },
      ],
    },
    {
      set: 'home', opt: { month: 'FEBRUARY', night: true }, amb: 'room', music: 'tense', tin: 'whoosh',
      chips: [{ text: 'FEB 9 · 10:15 PM', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.2 },
      actors: {
        raghav: { x: 360, mode: 'sit', y: 1220, pose: 'belly', expr: 'worried', lean: 6 },
        kavya: { x: 780, mode: 'stand', y: 1300, pose: 'phoneEar', expr: 'worried', props: { r: 'phone' } },
      },
      beats: [
        { dur: 1.2, expr: { raghav: 'cry' }, sfx: [['heart', 0, 1]], shake: 'hit' },
        { say: ['kavya', 'Thatha?! Amma! Thatha can\'t breathe!'], expr: { kavya: 'shock' }, pose: { kavya: 'throwUp' }, props: { kavya: {} } },
        { say: ['kavya', 'The hospital wants *twenty-five thousand* deposit. Right now!'], expr: { kavya: 'worried' }, pose: { kavya: 'phoneEar' }, props: { kavya: { r: 'phone' } } },
      ],
    },
    {
      set: 'kitchen', amb: 'kitchen', music: 'tense', tin: 'whoosh',
      cam: { x: 560, y: 1000, z: 1.22 },
      actors: {
        lakshmi: { x: 380, mode: 'stand', y: 1300, pose: 'hold', expr: 'worried', props: { both: 'cash' } },
        sarojini: { x: 820, mode: 'stand', y: 1300, pose: 'rest', expr: 'worried' },
      },
      beats: [
        { say: ['lakshmi', 'Rice tin... only two thousand?!'], expr: { lakshmi: 'shock' }, fx: [{ type: 'counter', text: 'FOUND:  ₹2,000 of ₹25,000', until: 'shot', y: 300 }] },
        { say: ['lakshmi', 'The blue saree! Where is the blue saree?'], pose: { lakshmi: 'throwUp' }, props: { lakshmi: {} } },
        { say: ['sarojini', 'You gave it to the dhobi. On *Tuesday.*'], expr: { sarojini: 'shock' }, sfx: 'sad' },
        { say: ['lakshmi', 'Old purse... empty. Diwali. I *spent* it at Diwali.'], expr: { lakshmi: 'cry' }, pose: { lakshmi: 'facepalm' }, music: 'sad', fx: [{ type: 'counter', text: 'FOUND:  ₹6,500 of ₹25,000', until: 'shot', y: 380 }] },
      ],
    },
    {
      set: 'kitchen', flash: true, label: 'FLASHBACK · EVERY MONTH', music: 'flashback', amb: 'none',
      cam: { x: 520, y: 1000, z: 1.35 },
      actors: { lakshmi: { x: 440, mode: 'stand', y: 1300, pose: 'hold', expr: 'smile', props: { both: 'cash' } } },
      beats: [{ think: ['lakshmi', 'Here. Safe. I\'ll *remember.*'] }, { dur: 1.2 }],
    },
    {
      set: 'hospital', amb: 'hospital', music: 'sad', tin: 'flash',
      chips: [{ text: 'GENERAL WARD · 1:30 AM', at: 'top' }, { text: 'THATHA IS STABLE', at: 'top2', bg: '#EAF7EE', fg: '#2E8B57' }],
      cam: { x: 560, y: 1000, z: 1.2 },
      actors: {
        lakshmi: { x: 320, mode: 'sit', y: 1180, pose: 'limp', expr: 'cry' },
        kavya: { x: 640, mode: 'sit', y: 1180, pose: 'rest', expr: 'sad' },
        suresh: { x: 1300, mode: 'stand', y: 1300, pose: 'rest', expr: 'tired' },
      },
      beats: [
        { dur: 1.2, move: { suresh: { x: 940, walk: true, dur: 1.2 } } },
        { say: ['suresh', 'Paid. I borrowed eighteen thousand from Ramesh anna.'], look: { suresh: 'lakshmi' } },
        { say: ['lakshmi', 'I *had* the money... I just didn\'t know where. Or how much.'], expr: { lakshmi: 'cry' } },
        { dur: 1.8, pose: { kavya: 'hug' }, expr: { kavya: 'teary_smile' }, cam: { x: 480, y: 1000, z: 1.3, dur: 1.6 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.8, fx: [{ type: 'big', text: 'Saved for years. *Lost* in an hour.', sub: 'Hidden money isn\'t savings you can use.', size: 62 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Savings', kicker: 'Expense Tracker · Savings', caption: 'Savings you can *see.* Not hide.',
        screens: [{ img: 'savings', dur: 3.0, box: [0.03, 0.12, 0.94, 0.28] }, { img: 'accounts', dur: 2.4 }],
        actor: { who: 'lakshmi', expr: 'determined', pose: 'cheer' },
        say: [['lakshmi', 'No more rice tin. Every rupee, *one* place.']],
      },
    },
  ],
};
