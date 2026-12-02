// A10 · WITHOUT IT · Debts & Lending — "Next Week, Promise"  (🙂 → 😂)   links: Arjun's ₹12,000 (A2/A5), Vikram paid her back (B7)
window.EP = {
  code: 'A10', slot: 28, slug: 'NextWeekPromise', title: 'Next Week, Promise', tag: 'WITHOUT IT · DEBTS', coverTitle: '"Next week, promise"', coverAt: 12,
  shots: [
    {
      set: 'office', amb: 'office', music: 'playful',
      chips: [{ text: 'EP 28 · NEXT WEEK, PROMISE', bg: '#F2C230', fg: '#1F1A17' }, 'PAISA LABS', { text: 'PRIYA, THE OFFICE BANK', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 1.1 },
      actors: {
        priya: { x: 300, mode: 'stand', y: 1300, pose: 'give', expr: 'smile', props: { r: 'cash' } },
        kiran: { look: 'sai', x: 700, mode: 'stand', y: 1300, pose: 'namaste', expr: 'grin', spec: { top: '#5B6FB8', print: '', lanyard: '#4F46E5' }, voice: 'imran' },
        swathi: { look: 'tanvi', x: 1050, mode: 'stand', y: 1300, pose: 'namaste', expr: 'grin', spec: { top: '#E8A04A', lanyard: '#4F46E5' }, voice: 'tanvi' },
      },
      beats: [
        { say: ['kiran', 'Priya, three thousand? Bike repair. *Next week, promise!*'], look: { kiran: 'priya' } },
        { say: ['priya', 'Of course, Kiran.'], sfx: 'cash', look: { priya: 'kiran' } },
        { say: ['swathi', 'Priya, four thousand? Phone screen. *Next week, promise!*'], look: { swathi: 'priya' } },
        { say: ['priya', 'Sure, Swathi.'], sfx: 'cash', look: { priya: 'swathi' } },
        { dur: 2.4, fx: [{ type: 'cards', items: [['Arjun', '₹12,000'], ['Cousin Ravi', '₹5,000'], ['Swathi', '₹4,000'], ['Kiran', '₹3,000'], ['Deepak', '₹2,500']], stagger: 0.3, dur: 2.4, color: '#E67E22' }] },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'warm', tin: 'whoosh',
      chips: [{ text: 'MONDAY', at: 'top' }],
      cam: { x: 460, y: 980, z: 1.4 },
      actors: { priya: { x: 420, mode: 'stand', y: 1300, pose: 'hold', expr: 'happy', props: { both: 'letter' } } },
      beats: [
        { say: ['priya', 'Admission letter! Data science course. Fee: *twenty-five thousand,* due Friday.'], expr: { priya: 'laugh' } },
        { think: ['priya', 'I\'ve lent more than that. I\'ll just collect it.'], expr: { priya: 'smug' } },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'TUESDAY · COLLECTION DAY', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.1 },
      actors: {
        priya: { x: 300, mode: 'stand', y: 1300, pose: 'hips', expr: 'determined' },
        kiran: { look: 'sai', x: 700, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral', spec: { top: '#5B6FB8', print: '', lanyard: '#4F46E5' }, voice: 'imran' },
        arjun: { x: 1060, mode: 'stand', y: 1300, pose: 'phone', expr: 'neutral', props: { both: 'phone' } },
      },
      beats: [
        { say: ['kiran', 'Three thousand? I thought I paid you back... didn\'t I?'], expr: { kiran: 'confused' }, look: { kiran: 'priya' } },
        { say: ['arjun', 'Priya! Was it ten? Or twelve? Ten, right?'], expr: { arjun: 'sheepish' }, look: { arjun: 'priya' } },
        { say: ['priya', 'I... don\'t even *remember* who has what.'], expr: { priya: 'frustrated' }, pose: { priya: 'facepalm' }, music: 'sad',
          fx: [{ type: 'counter', text: 'OWED TO PRIYA: ₹27,700  ·  COLLECTED: ₹0', until: 'shot', y: 300, size: 30 }] },
      ],
    },
    {
      set: 'office', flash: true, label: 'REPLAY · EVERY "NEXT WEEK"', amb: 'none', music: 'flashback',
      cam: { x: 600, y: 1000, z: 1.1 },
      actors: {
        kiran: { look: 'sai', x: 400, mode: 'stand', y: 1300, pose: 'namaste', expr: 'grin', spec: { top: '#5B6FB8', print: '', lanyard: '#4F46E5' }, voice: 'imran' },
        arjun: { x: 800, mode: 'stand', y: 1300, pose: 'namaste', expr: 'sheepish' },
      },
      beats: [
        { say: ['kiran', 'Next week, promise!', { speed: 0.92 }] },
        { say: ['arjun', 'Next month! Pakka promise!', { speed: 0.92 }] },
      ],
    },
    {
      set: 'office', amb: 'office', music: 'sad', tin: 'flash',
      chips: [{ text: 'FRIDAY', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.2 },
      actors: {
        priya: { x: 380, mode: 'stand', y: 1300, pose: 'limp', expr: 'sad' },
        vikram: { x: 1300, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { dur: 1.2, move: { vikram: { x: 800, walk: true, dur: 1.2 } } },
        { say: ['vikram', 'Priya... no list? No record of who owes you?'], look: { vikram: 'priya' } },
        { say: ['priya', 'No list. I trusted everyone.'], expr: { priya: 'cry' } },
        { say: ['vikram', 'Trust is good. But without a list... nobody owes you anything. Not on paper.'], expr: { vikram: 'tender' } },
        { dur: 1.6, expr: { priya: 'sad' }, look: { priya: 'down' }, cam: { on: 'priya', z: 1.5, dur: 1.4 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.6, fx: [{ type: 'big', text: '₹27,700 lent. *₹0* back.', sub: 'Kindness without a record turns into "how much was it?"', size: 62 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Debts', kicker: 'Expense Tracker · Debts', caption: 'Who owes you. *Exactly.*',
        screens: [{ img: 'debts_priya', dur: 3.2, box: [0.03, 0.42, 0.94, 0.4] }, { img: 'home', dur: 2.0 }],
        actor: { who: 'priya', expr: 'determined', pose: 'cheer' },
        say: [['priya', 'Lending is kindness. Writing it down is *respect.*']],
      },
    },
  ],
};
