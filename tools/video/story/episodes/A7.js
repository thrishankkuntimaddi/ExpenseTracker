// A7 · WITHOUT IT · Responsibilities — "The Letter"  (💧)   links: Kavya's Paisa Labs offer (B5), Dr. Prasad, Appa as guarantor, Lakshmi
window.EP = {
  code: 'A7', slot: 19, slug: 'TheLetter', title: 'The Letter', tag: 'WITHOUT IT · RESPONSIBILITIES', coverTitle: 'The offer. And the letter.', coverAt: 48,
  shots: [
    {
      set: 'hod', amb: 'room', music: 'warm',
      chips: [{ text: 'EP 19 · THE LETTER', bg: '#F2C230', fg: '#1F1A17' }, 'HOD CABIN · CSE', { text: 'MARCH 14 · PLACEMENT DAY', at: 'bottom', t0: 0.6 }],
      cam: { x: 560, y: 980, z: 1.2 },
      actors: {
        prasad: { x: 330, mode: 'stand', y: 1180, pose: 'give', expr: 'smile', props: { r: 'letter' }, behind: true },
        kavya: { x: 800, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['prasad', 'Kavya. Paisa Labs has offered you a full-time role. Congratulations.'], look: { prasad: 'kavya' } },
        { say: ['kavya', 'Sir... really? Thank you, sir!'], expr: { kavya: 'laugh' }, pose: { kavya: 'namaste' } },
        { say: ['prasad', 'One more thing. The bank called the department. About your *education loan.*'], expr: { prasad: 'stern' }, pose: { prasad: 'rest' }, props: { prasad: {} }, music: 'stop' },
        { dur: 0.8, expr: { kavya: 'worried' }, look: { kavya: 'down' } },
        { say: ['kavya', 'It\'s fine, sir. I\'ll handle it after I join.'], expr: { kavya: 'sheepish' } },
        { say: ['prasad', 'Interest doesn\'t wait for joining dates, Kavya.'], expr: { prasad: 'tender' }, cam: { on: 'prasad', z: 1.5, dur: 1.2 }, music: 'sad' },
      ],
    },
    {
      set: 'office', flash: true, label: 'FLASHBACK · 3 YEARS AGO · THE BANK', music: 'flashback', amb: 'none',
      cam: { x: 600, y: 1000, z: 1.24 },
      actors: {
        suresh: { x: 400, mode: 'stand', y: 1300, pose: 'write', expr: 'proud', props: { r: 'pen' } },
        kavya: { x: 800, mode: 'stand', y: 1300, pose: 'rest', expr: 'happy' },
      },
      beats: [
        { say: ['suresh', 'The loan goes in my name. My daughter will be an *engineer.*'], fx: [{ type: 'note', text: 'Borrower: Suresh Rao', x: 760, y: 560, rot: -4, dur: 3.6 }], sfx: [['pen', 0.4]] },
        { say: ['kavya', 'It\'s in your name, Appa... but it\'s *mine* to clear. Promise.'], look: { kavya: 'suresh' }, pose: { kavya: 'namaste' } },
      ],
    },
    {
      set: 'home', opt: { month: 'MARCH', night: true }, amb: 'room', music: 'tense', tin: 'flash',
      chips: [{ text: 'THAT EVENING', at: 'top' }],
      cam: { x: 620, y: 1000, z: 1.18 },
      actors: {
        suresh: { x: 360, mode: 'sit', y: 1220, pose: 'hold', expr: 'neutral', props: { both: 'letter' }, lookAt: 'down' },
        lakshmi: { x: 760, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
        kavya: { x: 1300, mode: 'stand', y: 1300, pose: 'hold', expr: 'happy', props: { both: 'letter' } },
      },
      beats: [
        { dur: 0.3, fx: [{ type: 'bill', title: 'BANK NOTICE · EDUCATION LOAN', items: [['EMIs overdue', '4'], ['Penal interest', '₹18,400'], ['Borrower', 'Suresh Rao']], total: '₹62,800', x: 540, y: 260, rot: -2, dur: 3.6 }] },
        { dur: 3.0, expr: { suresh: 'shock' }, sfx: [['heart', 0.2, 0.9]], at: 0.6 },
        { dur: 1.3, move: { kavya: { x: 1050, walk: true, dur: 1.2 } } },
        { say: ['kavya', 'Appa! I got the job! Paisa Labs!'], look: { kavya: 'suresh' }, pose: { kavya: 'holdUp' } },
        { dur: 1.0, look: { suresh: 'kavya' }, expr: { suresh: 'sad', kavya: 'confused' } },
        { say: ['suresh', 'Four months, Kavya? Four EMIs. You never told me.'], expr: { suresh: 'cry' }, pose: { suresh: 'rest' }, props: { suresh: {} }, cam: { on: 'suresh', z: 1.5, dur: 1.4 } },
        { say: ['kavya', 'I thought... after placement, I\'d fix everything at once.'], expr: { kavya: 'cry' }, pose: { kavya: 'rest' }, props: { kavya: {} }, cam: { x: 700, y: 1000, z: 1.12, dur: 1.2 }, music: 'sad' },
        { say: ['lakshmi', 'Kanna. A loan you don\'t look at... doesn\'t stop growing.'], expr: { lakshmi: 'tender' }, look: { lakshmi: 'kavya' } },
        { dur: 2.0, expr: { suresh: 'teary_smile', kavya: 'cry' }, pose: { suresh: 'hug' } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.8, fx: [{ type: 'big', text: 'Ignored for 4 months. *₹18,400* extra.', sub: 'Responsibilities grow when nobody looks.', size: 56 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Responsibilities', kicker: 'Expense Tracker · Responsibilities', caption: 'What you owe. *In plain sight.*',
        screens: [{ img: 'resp_kavya_list', dur: 3.2, box: [0.03, 0.42, 0.94, 0.2] }, { img: 'home', dur: 2.2 }],
        actor: { who: 'kavya', expr: 'determined', pose: 'cheer' },
        say: [['kavya', 'From today, I look at it. *Every* month.']],
      },
    },
  ],
};
