// B2 · WITH IT · Money In — "Amma Earns Too"  (💧)   links: Kavya's exam fee, Grandpa, Meena ma'am, the Rao home
window.EP = {
  code: 'B2', slot: 5, slug: 'AmmaEarnsToo', title: 'Amma Earns Too', tag: 'WITH IT · MONEY IN', coverTitle: 'Amma earns too', coverAt: 46,
  shots: [
    {
      set: 'home', opt: { month: 'JUNE' }, amb: 'room', music: 'warm',
      chips: [{ text: 'EP 05 · AMMA EARNS TOO', bg: '#F2C230', fg: '#1F1A17' }, 'THE RAO HOUSE · NO. 14', { text: 'JUNE · 6:30 PM · TUITION TIME', at: 'bottom', t0: 0.6 }],
      cam: { x: 560, y: 1000, z: 1.24 },
      actors: {
        lakshmi: { x: 330, mode: 'sit', y: 1220, pose: 'hold', expr: 'smile', props: { both: 'book' } },
        kid1: { look: 'kid', x: 620, mode: 'sit', y: 1250, pose: 'write', expr: 'neutral', props: { r: 'pen' }, spec: { top: '#7BB661', print: 'A' }, voice: 'kid' },
        kid2: { look: 'kid', x: 820, mode: 'sit', y: 1250, pose: 'write', expr: 'thinking', props: { r: 'pen' }, spec: { top: '#8DB3D6', print: 'B', hairStyle: 'long', back: 'braid', braid: true } , voice: 'kid' },
        meena: { x: 1300, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
      },
      beats: [
        { say: ['lakshmi', 'Seven nines? Come on, you know this.'], look: { lakshmi: 'kid1' } },
        { say: ['kid1', 'Sixty-three!'], expr: { kid1: 'grin' }, pose: { kid1: 'cheer' }, props: { kid1: {} } },
        { dur: 1.2, move: { meena: { x: 960, walk: true, dur: 1.2 } }, sfx: 'door', cam: { x: 640, y: 1000, z: 1.16 } },
        { say: ['meena', 'Lakshmi! Two more children from my school want your tuition.'], look: { meena: 'lakshmi', lakshmi: 'meena' }, pose: { meena: 'give' } },
        { say: ['lakshmi', 'Two more? Meena, that\'s wonderful!'], expr: { lakshmi: 'happy' }, pose: { lakshmi: 'namaste' }, props: { lakshmi: {} } },
        { say: ['meena', 'Do you even keep track of what you earn from all this?'], expr: { meena: 'confused' }, pose: { meena: 'rest' } },
        { say: ['lakshmi', 'Every rupee. Tuition, the blouse stitching... all of it.'], expr: { lakshmi: 'proud' }, pose: { lakshmi: 'phoneOne' }, props: { lakshmi: { r: 'phone' } } },
        { say: ['lakshmi', 'Once, someone told me money matters weren\'t *for me.*'], expr: { lakshmi: 'tender' }, look: { lakshmi: 'down' }, music: 'stop', cam: { on: 'lakshmi', z: 1.6, dur: 1.4 } },
      ],
    },
    {
      set: 'home', opt: { month: 'MAY' }, flash: true, label: 'FLASHBACK · 1999', music: 'flashback', amb: 'none',
      cam: { x: 560, y: 1000, z: 1.3 },
      actors: {
        raghav: { x: 360, mode: 'sit', y: 1220, pose: 'rest', expr: 'stern', spec: { hairStyle: 'side', hair: '#3A3330', moustache: '#3A3330', brow: '#3A3330', elder: false } },
        lakshmi: { x: 780, mode: 'stand', y: 1300, pose: 'hold', expr: 'smile', props: { both: 'diary' } },
      },
      beats: [
        { say: ['lakshmi', 'Mama, I wrote down the house expenses this month—'], look: { lakshmi: 'raghav' } },
        { say: ['raghav', 'Money matters are not for you, amma. Leave it to the men.'], expr: { raghav: 'stern' }, pose: { raghav: 'cross' } },
        { dur: 2.0, expr: { lakshmi: 'sad' }, look: { lakshmi: 'down' }, pose: { lakshmi: 'rest' }, props: { lakshmi: {} }, cam: { on: 'lakshmi', z: 1.6, dur: 1.6 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#FFF4DE', dots: '#F2DDB4' }, music: 'hopeful', amb: 'none', tin: 'flash',
      beats: [
        { dur: 4.4, fx: [
          { type: 'text', text: 'Twenty-five years later...', y: 330, size: 62, dur: 4.4 },
          { type: 'cards', items: [['Tuition · Jun', '₹4,000'], ['Blouse stitching', '₹1,800'], ['Tuition · Jul', '₹4,500'], ['Saree falls', '₹900'], ['Tuition · Aug', '₹5,000'], ['Tuition · Sep', '₹5,500']], color: '#2E8B57', stagger: 0.35, dur: 4.4,
            pos: [[290, 620, -6], [790, 600, 6], [260, 860, 4], [810, 840, -5], [300, 1100, -3], [780, 1090, 7]] },
        ] },
        { dur: 2.6, fx: [{ type: 'progress', label: 'Lakshmi\'s money in', from: 0, to: 0.86, fill: 2.0, fmt: (v) => '₹' + (Math.round(v * 36000 / 100) * 100).toLocaleString('en-IN'), color: '#2E8B57', y: 900, sub: 'June – November · all written down', dur: 2.6 }] },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'tender', tin: 'whoosh',
      chips: [{ text: 'NOVEMBER · TWO DAYS TO THE DEADLINE', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        lakshmi: { x: 340, mode: 'sit', y: 1220, pose: 'rest', expr: 'calm' },
        kavya: { x: 760, mode: 'stand', y: 1300, pose: 'hold', expr: 'worried', props: { both: 'letter' } },
        raghav: { x: 1350, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['kavya', 'Amma... the exam fee is due Friday. *Eighteen thousand.* Appa is already stretched.'], look: { kavya: 'lakshmi' } },
        { say: ['lakshmi', 'It\'s ready.'], expr: { lakshmi: 'tender' }, pose: { lakshmi: 'give' }, props: { lakshmi: { r: 'phone' } } },
        { dur: 0.9, expr: { kavya: 'surprise' } },
        { say: ['kavya', 'Ready? From where?'], expr: { kavya: 'confused' } },
        { say: ['lakshmi', 'My tuition money. Six months of it. I knew exactly how much was there.'], expr: { lakshmi: 'proud' }, fx: [{ type: 'counter', text: 'LAKSHMI\'S MONEY IN:  ₹31,200', bg: '#EAF7EE', fg: '#2E8B57', until: 'shot' }] },
        { dur: 1.6, expr: { kavya: 'teary_smile' }, pose: { kavya: 'hug' }, props: { kavya: {} }, move: { kavya: { x: 560, dur: 0.9 } } },
        { dur: 1.2, move: { raghav: { x: 960, walk: true, dur: 1.2 } }, cam: { x: 660, y: 1000, z: 1.14 } },
        { say: ['raghav', 'Lakshmi... all these years. You are the real C F O of this house.', { show: 'Lakshmi... you are the real *CFO* of this house.' }], expr: { raghav: 'tender' }, look: { raghav: 'lakshmi' } },
        { dur: 2.0, expr: { lakshmi: 'teary_smile', kavya: 'laugh', raghav: 'laugh' }, look: { lakshmi: 'raghav' } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Money in', kicker: 'Expense Tracker · Money in', caption: 'Every rupee you earn *counts.*',
        screens: [{ img: 'income', dur: 2.6, zoom: 1.05 }, { img: 'home', dur: 2.2 }, { img: 'savings', dur: 2.2 }],
        actor: { who: 'lakshmi', expr: 'proud', pose: 'cheer' },
        say: [['lakshmi', 'My money. Written down. *Mine* to plan.']],
      },
    },
  ],
};
