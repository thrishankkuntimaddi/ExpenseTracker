// A3 · WITHOUT IT · Billings — "Just Get the Groceries"  (😂)   links: Ramesh anna's shop (B3), Ammamma's sweets (B3), Suresh "manages" (B1)
window.EP = {
  code: 'A3', slot: 7, slug: 'JustGetTheGroceries', title: 'Just Get the Groceries', tag: 'WITHOUT IT · BILLINGS', coverTitle: '3 trips. 5 biscuit packets.', coverAt: 30,
  shots: [
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'playful',
      chips: [{ text: 'EP 07 · JUST GET THE GROCERIES', bg: '#F2C230', fg: '#1F1A17' }, 'THE RAO HOUSE · NO. 14', { text: 'SUNDAY · 9:00 AM', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 1.2 },
      actors: {
        suresh: { x: 330, mode: 'sit', y: 1220, pose: 'hold', expr: 'calm', props: { both: 'letter' }, lookAt: 'down' },
        lakshmi: { x: 720, mode: 'stand', y: 1300, pose: 'count', expr: 'neutral' },
        sarojini: { x: 1060, mode: 'sit', y: 1220, pose: 'rest', expr: 'smug' },
      },
      beats: [
        { say: ['lakshmi', 'Toor dal, oil, rice, sugar, tea powder, soap... and Amma\'s sweets. Got it?'], look: { lakshmi: 'suresh' } },
        { say: ['suresh', 'Got it, got it.'], expr: { suresh: 'calm' }, look: { suresh: 'down' } },
        { say: ['sarojini', 'He got nothing.'], expr: { sarojini: 'smug' }, look: { sarojini: 'cam' }, cam: { x: 820, y: 1000, z: 1.3 } },
        { say: ['lakshmi', 'Should I write it down?'], expr: { lakshmi: 'confused' }, cam: { x: 600, y: 1000, z: 1.2 } },
        { say: ['suresh', 'Lakshmi. I manage *accounts* for a living. I can remember seven things.'], expr: { suresh: 'smug' }, pose: { suresh: 'rest' }, props: { suresh: {} }, look: { suresh: 'lakshmi' } },
        { dur: 1.2, expr: { lakshmi: 'disgust', sarojini: 'laugh' } },
      ],
    },
    {
      set: 'shop', amb: 'shop', music: 'comedy', tin: 'whoosh',
      chips: [{ text: 'SRI RAMESH KIRANA · TRIP 1', at: 'top', t0: 0.2 }],
      cam: { x: 560, y: 1000, z: 1.22 },
      actors: {
        ramesh: { x: 780, mode: 'stand', y: 1100, pose: 'hips', expr: 'grin', behind: true },
        suresh: { x: 330, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
      },
      beats: [
        { say: ['ramesh', 'Suresh garu! Namaskaram! What do you need?'], pose: { ramesh: 'namaste' } },
        { say: ['suresh', 'Rice... and... uh...'], expr: { suresh: 'thinking' }, pose: { suresh: 'chin' } },
        { think: ['suresh', 'Dal? Daal? Something *yellow?*'], expr: { suresh: 'confused' } },
        { say: ['ramesh', 'Biscuits are on offer today! Take five!'], pose: { ramesh: 'give' }, expr: { ramesh: 'grin' } },
        { say: ['suresh', 'Five? Sure!'], expr: { suresh: 'grin' }, pose: { suresh: 'cheer' }, sfx: 'cash' },
        { dur: 2.6, pose: { suresh: 'bag' }, props: { suresh: { r: 'bag' } }, expr: { suresh: 'proud' },
          fx: [{ type: 'bill', title: 'SRI RAMESH KIRANA', items: [['Rice 25 kg', '₹1,450'], ['Biscuits × 5', '₹250'], ['Namkeen', '₹120'], ['Chocolates', '₹200']], total: '₹2,020', x: 540, y: 300, dur: 2.6 }] },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'stop', tin: 'whoosh',
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        suresh: { x: 380, mode: 'stand', y: 1300, pose: 'bag', expr: 'proud', props: { r: 'bag' } },
        lakshmi: { x: 760, mode: 'stand', y: 1300, pose: 'hips', expr: 'neutral' },
        sarojini: { x: 1080, mode: 'sit', y: 1220, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['lakshmi', 'Where is the dal? The oil? And why... *five* packets of biscuits?'], expr: { lakshmi: 'angry' }, pose: { lakshmi: 'point' } },
        { dur: 0.9, expr: { suresh: 'sheepish' }, pose: { suresh: 'scratch' }, props: { suresh: {} } },
        { say: ['sarojini', 'Accounts, he said.'], expr: { sarojini: 'laugh' }, look: { sarojini: 'cam' }, sfx: 'sad' },
        { say: ['lakshmi', 'Go. Again.'], expr: { lakshmi: 'stern' }, pose: { lakshmi: 'pointL' }, cam: { on: 'lakshmi', z: 1.55, dur: 0.5 }, shake: 'hit' },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, flash: true, label: 'REPLAY · 9:00 AM', music: 'flashback', amb: 'none',
      cam: { x: 540, y: 1000, z: 1.3 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, pose: 'hold', expr: 'calm', props: { both: 'letter' }, lookAt: 'down' },
        lakshmi: { x: 760, mode: 'stand', y: 1300, pose: 'count', expr: 'neutral', lookAt: 'suresh' },
      },
      beats: [
        { dur: 1.4, fx: [{ type: 'text', text: 'What she said:', y: 340, size: 56, dur: 1.4 }] },
        { dur: 2.8, fx: [{ type: 'list', title: 'In Lakshmi\'s head', items: [['Toor dal'], ['Sunflower oil'], ['Rice 25 kg'], ['Sugar'], ['Tea powder'], ['Soap'], ['Ammamma\'s sweets']], y: 380, scale: 0.9, dur: 2.8 }] },
        { say: ['suresh', 'Got it, got it.', { speed: 0.9 }], fx: [{ type: 'text', text: 'What he heard: *nothing.*', y: 1560, size: 58, dur: 2.2 }] },
      ],
    },
    {
      set: 'shop', amb: 'shop', music: 'comedy', tin: 'flash',
      chips: [{ text: 'TRIP 2 · TRIP 3', at: 'top', t0: 0.2 }],
      cam: { x: 560, y: 1000, z: 1.22 },
      actors: {
        ramesh: { x: 780, mode: 'stand', y: 1100, pose: 'cross', expr: 'smug', behind: true },
        suresh: { x: 330, mode: 'stand', y: 1300, pose: 'rest', expr: 'tired' },
      },
      beats: [
        { say: ['ramesh', 'Back so soon, garu?'], expr: { ramesh: 'smug' } },
        { say: ['suresh', 'Oil. And... something else. I\'ll come back.'], expr: { suresh: 'sheepish' }, pose: { suresh: 'scratch' } },
        { dur: 3.0, expr: { suresh: 'tired' }, pose: { suresh: 'facepalm' },
          fx: [{ type: 'list', title: 'What came home', items: [['Toor dal', '', 'cross'], ['Sunflower oil', '', 'tick'], ['Rice 25 kg', '', 'tick'], ['Sugar', '', 'cross'], ['Tea powder', '', 'tick'], ['Soap', '', 'cross'], ['Ammamma\'s sweets', '', 'cross']], y: 300, scale: 0.85, tickFrom: 0.5, tickGap: 0.28, dur: 3.0 },
            { type: 'counter', text: 'TRIPS TODAY:  3', at: 0.2, y: 1500, until: 'shot' }] },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER', night: true }, amb: 'room', music: 'sad', tin: 'whoosh',
      chips: [{ text: 'SUNDAY · 7:30 PM', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.22 },
      actors: {
        suresh: { x: 330, mode: 'sit', y: 1220, pose: 'limp', expr: 'tired' },
        lakshmi: { x: 720, mode: 'stand', y: 1300, pose: 'hold', expr: 'stern', props: { both: 'list' } },
        sarojini: { x: 1060, mode: 'sit', y: 1220, pose: 'rest', expr: 'smug' },
      },
      beats: [
        { say: ['lakshmi', 'Three trips. Four things still missing. And *eight hundred rupees* on things we never needed.'], look: { lakshmi: 'suresh' } },
        { say: ['suresh', 'Next time... maybe we write it down.'], expr: { suresh: 'embarrassed' }, look: { suresh: 'down' } },
        { say: ['sarojini', 'Maybe.'], expr: { sarojini: 'smug' }, look: { sarojini: 'cam' }, cam: { x: 820, y: 1000, z: 1.35 } },
      ],
    },
    {
      set: 'paper', opt: { color: '#1F1A17', dots: '#2E2723' }, amb: 'none', music: 'hopeful', tin: 'cut',
      beats: [{ dur: 3.6, fx: [{ type: 'big', text: 'A list in your head *isn\'t a list.*', sub: '3 trips · ₹804 extra · 4 things forgotten', size: 62 }] }],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Billings', kicker: 'Expense Tracker · Billings', caption: 'One list. *One bill.*',
        screens: [{ img: 'billing_edit', dur: 2.8, box: [0.03, 0.33, 0.94, 0.38] }, { img: 'billing_close', dur: 2.4, box: [0.04, 0.53, 0.92, 0.1] }, { img: 'billing_list', dur: 2.0 }],
        actor: { who: 'suresh', expr: 'sheepish', pose: 'scratch' },
        say: [['suresh', 'Fine. We make the list *first.*']],
      },
    },
  ],
};
