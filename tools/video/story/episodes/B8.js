// B8 · WITH IT · Goals — "Rockets"  (💧💧)   links: Amma's line in A1 ("Appa is saving every rupee for your fees"), the SIP for Rohan (B4), Kavya's loan (A7)
window.EP = {
  code: 'B8', slot: 23, slug: 'Rockets', title: 'Rockets', tag: 'WITH IT · GOALS', coverTitle: '"Appa, I\'ll build rockets"', coverAt: 6,
  shots: [
    {
      set: 'home', opt: { month: 'JUNE' }, flash: true, label: 'FLASHBACK · 2014', music: 'flashback', amb: 'none',
      cam: { x: 560, y: 1040, z: 1.22 },
      actors: {
        kid: { look: 'kid', x: 380, mode: 'stand', y: 1300, pose: 'holdUp', expr: 'laugh', voice: 'kid' },
        suresh: { x: 780, mode: 'sit', y: 1220, pose: 'rest', expr: 'tender', spec: { belly: 0.2 } },
      },
      beats: [
        { say: ['kid', 'Appa! I\'ll build *rockets* one day! Real ones!'], fx: [{ type: 'emoji', e: '🚀', x: 380, y: 520, size: 120, dur: 3.0 }], sfx: [['whoosh', 0.3, 0.5]] },
        { say: ['suresh', 'Then Appa will build the fees.'], look: { suresh: 'kid' }, expr: { suresh: 'proud' } },
        { dur: 1.6, expr: { kid: 'happy' }, pose: { kid: 'cheer2' } },
      ],
    },
    {
      set: 'home', opt: { month: 'JULY', night: true }, amb: 'room', music: 'tender', tin: 'flash',
      chips: [{ text: 'EP 23 · ROCKETS', bg: '#F2C230', fg: '#1F1A17' }, '2021 · 11:40 PM'],
      cam: { x: 560, y: 1000, z: 1.3 },
      actors: { suresh: { x: 420, mode: 'sit', y: 1220, pose: 'phone', expr: 'determined', props: { both: 'phone' }, lookAt: 'down' } },
      beats: [
        { think: ['suresh', 'Engineering fees. Two lakh forty thousand. Five years to go.'] },
        { dur: 3.0, fx: [{ type: 'list', title: 'New goal', items: [['Rohan\'s engineering fees', '₹2,40,000'], ['Every month', '₹4,000'], ['Kept in', 'SIP · for Rohan']], y: 380, scale: 0.92, dur: 3.0 }], sfx: [['typing', 0.2, 0.6]] },
        { say: ['suresh', 'Four thousand a month. Every month. No matter what.'], expr: { suresh: 'determined' } },
      ],
    },
    {
      set: 'paper', opt: { color: '#FFF4DE', dots: '#F2DDB4' }, amb: 'none', music: 'hopeful', tin: 'whoosh',
      beats: [
        { dur: 5.0, fx: [
          { type: 'text', text: 'Five years of small "no"s', y: 300, size: 60, dur: 5.0 },
          { type: 'cards', items: [['New shirt? Next year', '+₹800'], ['Walked, no auto', '+₹60'], ['Old phone, 1 more year', '+₹9,000'], ['No Diwali bonus spend', '+₹6,000'], ['Mended the chappal', '+₹350'], ['Tea at home', '+₹400']], color: '#2E8B57', stagger: 0.55, dur: 5.0,
            pos: [[290, 620, -6], [790, 600, 6], [260, 860, 4], [810, 840, -5], [300, 1100, -3], [780, 1090, 7]] },
        ] },
        { dur: 3.0, fx: [{ type: 'progress', label: 'Rohan\'s engineering fees', from: 0.05, to: 0.98, fill: 2.6, fmt: (v) => Math.round(v * 100) + '%', color: '#2E8B57', y: 900, sub: '₹2,36,000 of ₹2,40,000 · 59 months', dur: 3.0 }] },
      ],
    },
    {
      set: 'home', opt: { month: 'JANUARY' }, amb: 'room', music: 'sad', tin: 'whoosh',
      chips: [{ text: '2023 · ROHAN, 16', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.2 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, pose: 'rest', expr: 'neutral' },
        rohan: { x: 780, mode: 'stand', y: 1300, pose: 'hips', expr: 'frustrated', look: 'rohanT', sc: 0.9 },
      },
      beats: [
        { say: ['rohan', 'Appa, everyone in class has the new phone. *Everyone!*'], look: { rohan: 'suresh' } },
        { say: ['suresh', 'Not this month, kanna.'], expr: { suresh: 'tender' } },
        { say: ['rohan', 'It\'s *always* not this month!'], expr: { rohan: 'angry' }, pose: { rohan: 'throwUp' }, sfx: 'door', move: { rohan: { x: 1400, walk: true, dur: 1.1 } } },
        { dur: 2.4, pose: { suresh: 'phone' }, props: { suresh: { both: 'phone' } }, expr: { suresh: 'sad' }, look: { suresh: 'down' },
          fx: [{ type: 'progress', label: 'Rohan\'s engineering fees', from: 0.45, to: 0.47, fill: 1.2, fmt: (v) => Math.round(v * 100) + '%', color: '#2E8B57', y: 520, sub: 'Not this month. For this goal.', dur: 2.4 }] },
      ],
    },
    {
      set: 'home', opt: { month: 'AUGUST' }, amb: 'room', music: 'tender', tin: 'flash',
      chips: [{ text: 'AUGUST 2026 · ADMISSION DAY', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.15 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, pose: 'rest', expr: 'calm' },
        rohan: { x: 760, mode: 'stand', y: 1300, pose: 'hold', expr: 'worried', props: { both: 'letter' } },
        lakshmi: { x: 1080, mode: 'stand', y: 1300, pose: 'rest', expr: 'tender' },
      },
      beats: [
        { say: ['rohan', 'Appa... the college fee is two lakh forty. Should I take a loan? Like Akka did?'], look: { rohan: 'suresh' } },
        { say: ['suresh', 'It\'s ready, kanna. It\'s been ready.'], expr: { suresh: 'tender' }, pose: { suresh: 'phoneOne' }, props: { suresh: { r: 'phone' } } },
        { dur: 1.2, expr: { rohan: 'surprise' }, cam: { on: 'rohan', z: 1.5, dur: 1.0 } },
        { say: ['rohan', 'Since when?'], expr: { rohan: 'confused' } },
        { say: ['suresh', 'Since you told me you\'d build rockets.'], expr: { suresh: 'teary_smile' }, cam: { on: 'suresh', z: 1.5, dur: 1.2 } },
        { dur: 1.8, expr: { rohan: 'cry' }, pose: { rohan: 'hug' }, props: { rohan: {} }, move: { rohan: { x: 560, dur: 0.8 } }, cam: { x: 560, y: 1000, z: 1.25, dur: 1.4 } },
        { say: ['suresh', 'Go. Build your rockets.'], expr: { suresh: 'cry', lakshmi: 'teary_smile' } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Goals', kicker: 'Expense Tracker · Goals', caption: 'Big dreams. *Small monthly steps.*',
        screens: [{ img: 'goals_rohan', dur: 3.2, box: [0.03, 0.62, 0.94, 0.25] }, { img: 'savings', dur: 2.2 }],
        actor: { who: 'suresh', expr: 'proud', pose: 'cheer' },
        say: [['suresh', 'Fifty-nine months. One dream. *Done.*']],
      },
    },
  ],
};
