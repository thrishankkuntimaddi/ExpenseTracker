// A2 · WITHOUT IT · Money In — "The Bonus That Wasn't"  (😂 → 🙂)   links: Vikram owes Priya (A10/B7), Arjun's spending (A5)
window.EP = {
  code: 'A2', slot: 4, slug: 'TheBonusThatWasnt', title: 'The Bonus That Wasn\'t', tag: 'WITHOUT IT · MONEY IN', coverTitle: 'A ₹12,000 "bonus"', coverAt: 8.5,
  shots: [
    {
      set: 'office', amb: 'office', music: 'playful',
      chips: [{ text: 'EP 04 · THE BONUS THAT WASN\'T', bg: '#F2C230', fg: '#1F1A17' }, 'PAISA LABS', { text: 'NOV 2 · SALARY DAY', at: 'bottom', t0: 0.6 }],
      cam: { x: 560, y: 1000, z: 1.26 },
      actors: {
        arjun: { x: 420, mode: 'stand', y: 1290, pose: 'phone', expr: 'smile', props: { both: 'phone' }, lookAt: 'down' },
        vikram: { x: 1250, mode: 'stand', y: 1290, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { dur: 0.4, fx: [{ type: 'sms', title: 'BANK SMS · 10:02 AM', lines: ['Salary credited', '*+ ₹65,000.00*'], color: '#2E8B57', dur: 2.2 }] },
        { say: ['arjun', 'Salary day, baby!'], expr: { arjun: 'grin' }, pose: { arjun: 'phoneUp' }, at: 0.2 },
        { dur: 0.3, fx: [{ type: 'sms', title: 'BANK SMS · 10:41 AM', lines: ['UPI credit from VIKRAM R', '*+ ₹12,000.00*'], color: '#2E8B57', dur: 2.6 }] },
        { dur: 1.0, expr: { arjun: 'surprise' } },
        { say: ['arjun', 'Twelve thousand extra? *A bonus!*'], expr: { arjun: 'grin' }, pose: { arjun: 'cheer' }, props: { arjun: { l: 'phone' } } },
        { dur: 0.3, fx: [{ type: 'sms', title: 'BANK SMS · 11:15 AM', lines: ['Freelance payment', '*+ ₹8,000.00*'], color: '#2E8B57', dur: 2.0 }] },
        { say: ['arjun', 'And freelance too? Today is my day.'], expr: { arjun: 'laugh' }, pose: { arjun: 'cheer2' } },
        { dur: 1.3, move: { vikram: { x: 820, walk: true, dur: 1.3 } }, look: { arjun: 'vikram' }, pose: { arjun: 'phone' }, props: { arjun: { both: 'phone' } }, expr: { arjun: 'smile' } },
        { say: ['vikram', 'Arjun! I sent you twelve thousand. That\'s *Priya\'s* money. Give it to her today, okay?'], look: { vikram: 'arjun' }, pose: { vikram: 'point' } },
        { say: ['arjun', 'Yeah, yeah. Sure, sure.'], expr: { arjun: 'smile' }, look: { arjun: 'down' }, pose: { arjun: 'phone' } },
        { say: ['vikram', 'He\'s not listening, is he.'], expr: { vikram: 'disgust' }, pose: { vikram: 'cross' }, look: { vikram: 'cam' } },
      ],
    },
    {
      set: 'street', amb: 'street', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'THAT WEEK', at: 'top' }],
      cam: { x: 540, y: 1000, z: 1.25 },
      actors: { arjun: { x: 540, mode: 'stand', y: 1290, pose: 'bag', expr: 'grin', props: { r: 'bag' } } },
      beats: [
        { say: ['arjun', 'When life gives you a bonus...'], expr: { arjun: 'smug' } },
        { dur: 3.0, pose: { arjun: 'cheer2' }, props: { arjun: {} }, expr: { arjun: 'laugh' },
          fx: [{ type: 'cards', items: [['Headphones', '₹9,999'], ['Team treat', '₹4,200'], ['Sneakers', '₹6,499'], ['Weekend trip', '₹7,000'], ['Gaming deal', '₹2,999']], stagger: 0.3, dur: 3.2 }] },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'stop', tin: 'flash',
      chips: [{ text: 'NOV 9', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.26 },
      actors: {
        arjun: { x: 380, mode: 'stand', y: 1290, pose: 'rest', expr: 'smile' },
        priya: { x: 800, mode: 'stand', y: 1290, pose: 'hold', expr: 'smile', props: { both: 'laptop' } },
      },
      beats: [
        { say: ['priya', 'Arjun, Vikram said you\'d pass on my *twelve thousand?*'], look: { priya: 'arjun' } },
        { dur: 0.8, expr: { arjun: 'surprise' } },
        { dur: 0.6, expr: { arjun: 'shock' }, shake: 'hit', sfx: 'shock', cam: { on: 'arjun', z: 1.6, dur: 0.5 } },
      ],
    },
    {
      set: 'office', flash: true, label: 'FLASHBACK · NOV 2', amb: 'none', music: 'none',
      cam: { x: 600, y: 980, z: 1.45 },
      actors: {
        arjun: { x: 420, mode: 'stand', y: 1290, pose: 'phone', expr: 'smile', props: { both: 'phone' }, lookAt: 'down' },
        vikram: { x: 820, mode: 'stand', y: 1290, pose: 'point', expr: 'neutral', lookAt: 'arjun' },
      },
      beats: [
        { say: ['vikram', 'That\'s Priya\'s money. Give it to her *today.*', { speed: 0.95 }] },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'sad', tin: 'flash',
      cam: { x: 600, y: 1000, z: 1.3 },
      actors: {
        arjun: { x: 380, mode: 'stand', y: 1290, pose: 'phone', expr: 'worried', props: { both: 'phone' } },
        priya: { x: 800, mode: 'stand', y: 1290, pose: 'cross', expr: 'neutral' },
        vikram: { x: 1180, mode: 'stand', y: 1290, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { dur: 2.4, expr: { arjun: 'worried' }, fx: [{ type: 'sms', title: 'BALANCE CHECK', lines: ['A/c XX9013', 'Avl Bal: *₹3,140.00*'], dur: 2.2 }] },
        { say: ['arjun', 'That... wasn\'t a bonus. Was it.'], expr: { arjun: 'sheepish' }, look: { arjun: 'down' } },
        { dur: 1.0, move: { vikram: { x: 1000, walk: true, dur: 1.0 } }, cam: { x: 680, y: 1000, z: 1.18 } },
        { say: ['vikram', 'You spent *Priya\'s* money?!'], expr: { vikram: 'angry' }, pose: { vikram: 'facepalm' } },
        { say: ['arjun', 'Priya... can I give it next month?'], expr: { arjun: 'embarrassed' }, pose: { arjun: 'namaste' }, props: { arjun: {} }, look: { arjun: 'priya' } },
        { say: ['priya', 'Next month. *Sure.*'], expr: { priya: 'disgust' }, look: { priya: 'cam' } },
        { dur: 1.2, expr: { priya: 'sad' }, look: { priya: 'down' }, cam: { on: 'priya', z: 1.6, dur: 1.2 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.8, fx: [{ type: 'big', text: 'Money in isn\'t always *yours.*', sub: 'Salary, side income, someone\'s repayment — all mixed up.', size: 64 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Money in', kicker: 'Expense Tracker · Money in', caption: 'Know what came in. *And whose it is.*',
        screens: [{ img: 'income', dur: 2.6, zoom: 1.05 }, { img: 'accounts', dur: 2.3 }, { img: 'people', dur: 2.2 }],
        actor: { who: 'arjun', expr: 'sheepish', pose: 'scratch' },
        say: [['arjun', 'Salary. Freelance. *Priya\'s.* Separate.']],
      },
    },
  ],
};
