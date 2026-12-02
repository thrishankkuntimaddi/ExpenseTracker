// A8 · WITHOUT IT · Goals — "Next Month, Pakka"  (😂 → 💧)   links: Vikram before B7, Arjun's growth after A5, the bike in the flat poster
window.EP = {
  code: 'A8', slot: 22, slug: 'NextMonthPakka', title: 'Next Month, Pakka', tag: 'WITHOUT IT · GOALS', coverTitle: 'Next month, pakka.', coverAt: 8,
  shots: [
    {
      set: 'showroom', amb: 'street', music: 'playful',
      chips: [{ text: 'EP 22 · NEXT MONTH, PAKKA', bg: '#F2C230', fg: '#1F1A17' }, 'VEGA MOTORS · LAST JANUARY', { text: 'THE DREAM: ₹1,25,000', at: 'bottom', t0: 0.6 }],
      cam: { x: 560, y: 1000, z: 1.05 },
      actors: {
        vikram: { x: 300, mode: 'stand', y: 1300, pose: 'rest', expr: 'happy', lookAt: 1 },
        arjun: { x: 1000, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['vikram', 'That\'s the one. Red. One twenty-five. *Mine* by December.'], expr: { vikram: 'grin' }, pose: { vikram: 'point' } },
        { say: ['arjun', 'How much will you save every month?'], look: { arjun: 'vikram' } },
        { say: ['vikram', 'Whatever is *left.*'], expr: { vikram: 'smug' }, look: { vikram: 'arjun' }, pose: { vikram: 'hips' } },
        { say: ['arjun', 'And how much is usually left?'], expr: { arjun: 'smug' } },
        { say: ['vikram', '...Whatever is left!'], expr: { vikram: 'sheepish' }, pose: { vikram: 'scratch' }, sfx: 'boing' },
      ],
    },
    {
      set: 'paper', opt: { color: '#FFF4DE', dots: '#F2DDB4' }, amb: 'none', music: 'comedy', tin: 'whoosh',
      beats: [
        { dur: 5.4, fx: [
          { type: 'text', text: '12 months of "next month"', y: 300, size: 58, dur: 5.4 },
          { type: 'cards', items: [['Jan · saved', '₹0'], ['Feb · new phone', '₹0'], ['Mar · saved', '₹500'], ['Apr · wedding', '₹0'], ['May · trip', '₹0'], ['Jun · "next month"', '₹0'], ['Jul · sale', '₹0'], ['Aug · saved', '₹0']], stagger: 0.5, dur: 5.4, color: '#C2352B' },
        ] },
        { think: ['vikram', 'Next month. *Pakka.*'], fx: [{ type: 'progress', label: 'Bike fund', from: 0, to: 0.004, fill: 1.0, fmt: () => '₹500 / ₹1,25,000', color: '#C2352B', y: 1500, sub: 'One year', dur: 3.0 }] },
      ],
    },
    {
      set: 'flat', opt: { night: true }, amb: 'night', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'JUNE', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.24 },
      actors: {
        vikram: { x: 380, mode: 'sit', y: 1250, pose: 'phone', expr: 'grin', props: { both: 'phone' }, lookAt: 'down' },
        arjun: { x: 820, mode: 'sit', y: 1250, pose: 'cross', expr: 'smug' },
      },
      beats: [
        { say: ['arjun', 'How\'s the bike fund?'], look: { arjun: 'vikram' } },
        { say: ['vikram', 'Next month, *pakka!*'], expr: { vikram: 'smug' }, look: { vikram: 'arjun' } },
        { say: ['arjun', 'You said that in March. And April. And May.'], expr: { arjun: 'disgust' } },
        { say: ['vikram', 'And I meant it every time!'], expr: { vikram: 'sheepish' }, pose: { vikram: 'shrug' }, props: { vikram: {} }, sfx: 'boing' },
      ],
    },
    {
      set: 'showroom', amb: 'street', music: 'stop', tin: 'flash',
      chips: [{ text: 'ONE YEAR LATER', at: 'top' }],
      cam: { x: 560, y: 1000, z: 1.05 },
      actors: {
        vikram: { x: 300, mode: 'stand', y: 1300, pose: 'rest', expr: 'tired', lookAt: 1 },
        arjun: { x: 1350, mode: 'stand', y: 1300, pose: 'hold', expr: 'grin', props: { both: 'helmet' } },
      },
      beats: [
        { dur: 1.4, sfx: [['bike', 0, 0.8]], move: { arjun: { x: 900, walk: true, dur: 1.4 } } },
        { say: ['arjun', 'Vikram! Picked up mine today. *Same* model. Red.'], look: { arjun: 'vikram', vikram: 'arjun' }, pose: { arjun: 'hold' } },
        { dur: 0.9, expr: { vikram: 'shock' }, shake: 'hit', sfx: 'shock' },
        { say: ['vikram', 'How?! We earn the *same* salary!'], expr: { vikram: 'frustrated' }, pose: { vikram: 'throwUp' } },
        { say: ['arjun', 'I made it a goal. Eleven thousand every month. Eleven months. Done.'], expr: { arjun: 'proud' }, pose: { arjun: 'hold' } },
        { dur: 0.6, music: 'sad', look: { vikram: 'down' }, expr: { vikram: 'sad' }, pose: { vikram: 'limp' } },
      ],
    },
    {
      set: 'showroom', flash: true, label: 'REPLAY · LAST JANUARY', amb: 'none', music: 'none',
      cam: { x: 320, y: 980, z: 1.45 },
      actors: { vikram: { x: 300, mode: 'stand', y: 1300, pose: 'hips', expr: 'smug' } },
      beats: [{ say: ['vikram', 'Whatever is *left.*', { speed: 0.9 }] }],
    },
    {
      set: 'showroom', amb: 'street', music: 'sad', tin: 'flash',
      cam: { x: 420, y: 960, z: 1.35 },
      actors: { vikram: { x: 380, mode: 'stand', y: 1300, pose: 'limp', expr: 'sad', lookAt: 1 } },
      beats: [
        { say: ['vikram', 'Whatever was left... was never *anything.*'], expr: { vikram: 'cry' } },
        { dur: 1.8, cam: { x: 560, y: 1000, z: 1.05, dur: 1.8 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.8, fx: [{ type: 'big', text: '₹1,25,000 dream. *₹500* saved.', sub: '"Whatever is left" is never a plan.', size: 62 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Goals', kicker: 'Expense Tracker · Goals', caption: 'Name the dream. *Fund it monthly.*',
        screens: [{ img: 'goals_bike', dur: 3.2, box: [0.03, 0.62, 0.94, 0.25] }, { img: 'savings', dur: 2.2 }],
        actor: { who: 'vikram', expr: 'determined', pose: 'cheer' },
        say: [['vikram', 'Bike goal. Eleven thousand a month. *Starting now.*']],
      },
    },
  ],
};
