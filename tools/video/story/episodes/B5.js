// B5 · WITH IT · Budget — "92%"  (💧)   links: Kavya interns at Paisa Labs with Priya, Tanvi, Appa's spectacles, Suresh "manages" (B1)
window.EP = {
  code: 'B5', slot: 14, slug: 'NinetyTwoPercent', title: '92%', tag: 'WITH IT · BUDGET', coverTitle: '92%. Not today.', coverAt: 24,
  shots: [
    {
      set: 'office', amb: 'office', music: 'warm',
      chips: [{ text: 'EP 14 · 92%', bg: '#F2C230', fg: '#1F1A17' }, 'PAISA LABS · INTERN DESK', { text: 'DEC 1 · FIRST STIPEND', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        priya: { x: 400, mode: 'stand', y: 1300, pose: 'give', expr: 'smile', props: { r: 'letter' } },
        kavya: { x: 800, mode: 'stand', y: 1300, pose: 'rest', expr: 'happy' },
      },
      beats: [
        { say: ['priya', 'Your first stipend, Kavya. Fifteen thousand.'], look: { priya: 'kavya' } },
        { say: ['kavya', 'Thank you, ma\'am! My first salary!'], expr: { kavya: 'laugh' }, pose: { kavya: 'cheer2' } },
        { say: ['priya', 'Plan it before it plans *you.* Trust me. I lend too much.'], expr: { priya: 'smug' }, pose: { priya: 'rest' }, props: { priya: {} } },
        { say: ['kavya', 'Already planned, ma\'am.'], expr: { kavya: 'proud' }, pose: { kavya: 'phone' }, props: { kavya: { both: 'phone' } } },
        { dur: 3.2, sfx: [['typing', 0.2, 0.6]],
          fx: [{ type: 'list', title: 'December · ₹15,000', items: [['Bus pass', '₹1,200'], ['Food', '₹3,000'], ['Shopping', '₹2,000'], ['To Amma for home', '₹3,000'], ['Savings', '₹4,000'], ['Secret: for Appa', '₹1,800']], y: 330, scale: 0.85, dur: 3.2 }] },
        { say: ['priya', 'A secret line? I like this intern.'], expr: { priya: 'laugh' } },
      ],
    },
    {
      set: 'street', amb: 'street', music: 'playful', tin: 'whoosh',
      chips: [{ text: 'DEC 18 · BIG SALE', at: 'top' }],
      cam: { x: 560, y: 1000, z: 1.22 },
      actors: {
        tanvi: { x: 360, mode: 'stand', y: 1300, pose: 'holdUp', expr: 'grin', props: { both: 'bag' } },
        kavya: { x: 760, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
      },
      beats: [
        { say: ['tanvi', 'Kavya! Fifty percent off! This kurta is *perfect* for you!'], fx: [{ type: 'stamp', text: 'SALE 50% OFF', x: 540, y: 520, rot: -6, dur: 3.0, color: '#E85A8A' }] },
        { dur: 0.8, pose: { kavya: 'phone' }, props: { kavya: { both: 'phone' } }, expr: { kavya: 'thinking' } },
        { dur: 2.4, fx: [{ type: 'progress', label: 'Shopping budget', from: 0.6, to: 0.92, fill: 1.6, fmt: (v) => Math.round(v * 100) + '%', color: '#E8A04A', y: 560, sub: '₹1,840 of ₹2,000 used', dur: 2.4 }], sfx: 'tick' },
        { say: ['kavya', 'Ninety-two percent. *Not today.*'], expr: { kavya: 'determined' } },
        { say: ['tanvi', 'You and your *app!*'], expr: { tanvi: 'frustrated' }, pose: { tanvi: 'throwUp' }, props: { tanvi: {} }, sfx: 'boing' },
        { say: ['kavya', 'There\'s something I want more.'], expr: { kavya: 'tender' }, music: 'stop', cam: { on: 'kavya', z: 1.55, dur: 1.2 } },
      ],
    },
    {
      set: 'home', opt: { month: 'JULY', night: true }, flash: true, label: 'FLASHBACK · EVERY EVENING', music: 'flashback', amb: 'none',
      cam: { x: 520, y: 1000, z: 1.35 },
      actors: { suresh: { x: 420, mode: 'sit', y: 1220, pose: 'hold', expr: 'tired', props: { both: 'letter' }, spec: { glasses: '#3A3A3A' } } },
      beats: [
        { dur: 1.6, expr: { suresh: 'confused' }, headTilt: {}, fx: [{ type: 'note', text: 'Taped with cello tape. Again.', x: 800, y: 600, rot: 5, dur: 3.6 }] },
        { say: ['suresh', 'These are fine, ma. I can still see the numbers.'], expr: { suresh: 'tender' }, look: { suresh: 0.8 } },
      ],
    },
    {
      set: 'home', opt: { month: 'DECEMBER', night: true }, amb: 'room', music: 'tender', tin: 'flash',
      chips: [{ text: 'DEC 31', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.2 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, pose: 'rest', expr: 'neutral' },
        kavya: { x: 760, mode: 'stand', y: 1300, pose: 'give', expr: 'smile', props: { r: 'spectacles' } },
        lakshmi: { x: 1100, mode: 'stand', y: 1300, pose: 'rest', expr: 'tender' },
      },
      beats: [
        { say: ['kavya', 'Appa. New spectacles. No more cello tape.'], look: { kavya: 'suresh' } },
        { dur: 1.2, expr: { suresh: 'surprise' } },
        { say: ['suresh', 'Kavya... this is too much. Your first stipend...'], expr: { suresh: 'teary_smile' } },
        { say: ['kavya', 'It was in the budget, Appa. *Planned since day one.*'], expr: { kavya: 'tender' } },
      ],
    },
    {
      set: 'home', opt: { month: 'DECEMBER', night: true }, amb: 'room', music: 'tender', tin: 'cut',
      cam: { x: 560, y: 1000, z: 1.3 },
      actors: {
        suresh: { x: 400, mode: 'sit', y: 1220, pose: 'rest', expr: 'teary_smile', spec: { glasses: '#2A2220' } },
        kavya: { x: 760, mode: 'stand', y: 1300, pose: 'hug', expr: 'teary_smile' },
      },
      beats: [
        { say: ['suresh', 'I can see everything now. Even how much my daughter grew up.'], expr: { suresh: 'cry' } },
        { dur: 2.2, expr: { suresh: 'happy', kavya: 'happy' }, cam: { x: 580, y: 1000, z: 1.18, dur: 2 } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Budget', kicker: 'Expense Tracker · Budget', caption: 'Plan it. *Then* spend it.',
        screens: [{ img: 'budget', dur: 2.8, zoom: 1.05, box: [0.03, 0.42, 0.94, 0.3] }, { img: 'stats', dur: 2.2 }],
        actor: { who: 'kavya', expr: 'grin', pose: 'cheer' },
        say: [['kavya', 'Ninety-two percent was my *stop sign.*']],
      },
    },
  ],
};
