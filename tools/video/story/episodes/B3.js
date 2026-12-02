// B3 · WITH IT · Billings — "One List, One Bill"  (🙂 → 💧)   links: same shop & list as A3, Suresh's three trips, Ammamma
window.EP = {
  code: 'B3', slot: 8, slug: 'OneListOneBill', title: 'One List, One Bill', tag: 'WITH IT · BILLINGS', coverTitle: 'One list. One trip.', coverAt: 22,
  shots: [
    {
      set: 'home', opt: { month: 'DECEMBER' }, amb: 'room', music: 'warm',
      chips: [{ text: 'EP 08 · ONE LIST, ONE BILL', bg: '#F2C230', fg: '#1F1A17' }, 'THE RAO HOUSE · NO. 14', { text: 'NEXT SUNDAY · 9:00 AM', at: 'bottom', t0: 0.6 }],
      cam: { x: 580, y: 1000, z: 1.22 },
      actors: {
        lakshmi: { x: 330, mode: 'sit', y: 1220, pose: 'count', expr: 'calm' },
        kavya: { x: 700, mode: 'sit', y: 1220, pose: 'phone', expr: 'smile', props: { both: 'phone' }, lookAt: 'down' },
        suresh: { x: 1300, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['kavya', 'Amma, this time we make the list on the app. Before we leave.'], look: { kavya: 'lakshmi' } },
        { say: ['lakshmi', 'Toor dal, oil, rice twenty-five kilos, sugar, tea powder, soap.'], expr: { lakshmi: 'smile' }, sfx: [['typing', 0.3, 0.6]] },
        { dur: 2.6, look: { kavya: 'down' }, sfx: [['typing', 0, 0.6]],
          fx: [{ type: 'list', title: 'November groceries', items: [['Rice 25 kg', '₹1,450'], ['Toor dal 2 kg', '₹320'], ['Sunflower oil 5 L', '₹780'], ['Sugar 2 kg', '₹96'], ['Soap & detergent', '₹340'], ['Tea powder', '₹210']], y: 300, scale: 0.85, dur: 2.6 }] },
        { say: ['kavya', 'And one more. *Secret* item.'], expr: { kavya: 'smug' }, look: { kavya: 'cam' } },
        { dur: 1.2, move: { suresh: { x: 1000, walk: true, dur: 1.2 } }, cam: { x: 680, y: 1000, z: 1.15 } },
        { say: ['suresh', 'Should I go? I remember everything now.'], expr: { suresh: 'smug' }, pose: { suresh: 'hips' } },
        { say: ['lakshmi', 'You stay. *Please.*'], expr: { lakshmi: 'laugh', kavya: 'laugh' }, pose: { lakshmi: 'namaste' }, sfx: 'boing' },
      ],
    },
    {
      set: 'shop', amb: 'shop', music: 'playful', tin: 'whoosh',
      chips: [{ text: 'SRI RAMESH KIRANA · ONE TRIP', at: 'top', t0: 0.2 }],
      cam: { x: 560, y: 1000, z: 1.2 },
      actors: {
        ramesh: { x: 860, mode: 'stand', y: 1100, pose: 'hips', expr: 'grin', behind: true },
        lakshmi: { x: 250, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
        kavya: { x: 520, mode: 'stand', y: 1300, pose: 'phone', expr: 'calm', props: { both: 'phone' }, lookAt: 'down' },
      },
      beats: [
        { say: ['ramesh', 'Lakshmi garu! Where is Suresh garu today?'], pose: { ramesh: 'namaste' } },
        { say: ['lakshmi', 'Resting. For everyone\'s sake.'], expr: { lakshmi: 'smug', ramesh: 'laugh' } },
        { dur: 3.0, sfx: [['pen', 0.6], ['pen', 0.95], ['pen', 1.3], ['pen', 1.65], ['pen', 2.0], ['pen', 2.35]],
          fx: [{ type: 'list', title: 'November groceries', items: [['Rice 25 kg', '₹1,450', 'tick'], ['Toor dal 2 kg', '₹320', 'tick'], ['Sunflower oil 5 L', '₹780', 'tick'], ['Sugar 2 kg', '₹96', 'tick'], ['Soap & detergent', '₹340', 'tick'], ['Tea powder', '₹210', 'tick']], y: 290, scale: 0.85, tickFrom: 0.5, tickGap: 0.35, dur: 3.0 }] },
        { say: ['ramesh', 'Biscuits are on offer! Take five?'], pose: { ramesh: 'give' }, expr: { ramesh: 'grin' } },
        { say: ['kavya', 'Not on the list, anna!'], expr: { kavya: 'grin', ramesh: 'sheepish' }, pose: { kavya: 'wave' }, props: { kavya: { l: 'phone' } } },
        { say: ['kavya', 'All six done, Amma. We planned *thirty-four hundred*... we\'re at thirty-one ninety-six.', { show: 'All six done. Planned *₹3,400*... we\'re at ₹3,196.' }], expr: { kavya: 'happy' }, pose: { kavya: 'phone' }, props: { kavya: { both: 'phone' } },
          fx: [{ type: 'counter', text: 'LIST SO FAR:  ₹3,196', bg: '#EAF7EE', fg: '#2E8B57', dur: 5.5, y: 300 }] },
        { say: ['lakshmi', 'Then the secret item... is *Ammamma\'s sweets.*'], expr: { lakshmi: 'tender' }, look: { lakshmi: 'kavya' } },
        { say: ['ramesh', 'Kaju katli, fresh today. One eighty.'], pose: { ramesh: 'give' }, expr: { ramesh: 'smile' }, sfx: 'cash',
          fx: [{ type: 'counter', text: 'ONE TRIP · ONE BILL:  ₹3,376', bg: '#EAF7EE', fg: '#2E8B57', until: 'shot', y: 300, at: 0.6 }] },
      ],
    },
    {
      set: 'home', opt: { month: 'MAY' }, flash: true, label: 'FLASHBACK · 1968', music: 'flashback', amb: 'none',
      cam: { x: 560, y: 1000, z: 1.3 },
      actors: {
        girl: { look: 'kid', x: 420, mode: 'stand', y: 1300, pose: 'hold', expr: 'happy', props: { both: 'sweets' }, spec: { hairStyle: 'long', back: 'braid', braid: true, top: '#E57A5A', print: '', scale: 0.7 }, voice: 'kid' },
        oldfather: { look: 'landlord', x: 760, mode: 'stand', y: 1300, pose: 'rest', expr: 'tender', voice: 'raghav' },
      },
      beats: [
        { say: ['oldfather', 'Every Sunday, one box. For my little Saroja.'], look: { oldfather: 'girl' }, pose: { oldfather: 'give' } },
        { dur: 1.8, expr: { girl: 'laugh' }, pose: { girl: 'cheer2' }, props: { girl: {} } },
      ],
    },
    {
      set: 'home', opt: { month: 'DECEMBER' }, amb: 'room', music: 'tender', tin: 'flash',
      cam: { x: 600, y: 1000, z: 1.2 },
      actors: {
        sarojini: { x: 330, mode: 'sit', y: 1220, pose: 'rest', expr: 'neutral' },
        kavya: { x: 700, mode: 'stand', y: 1300, pose: 'hold', expr: 'smile', props: { both: 'sweets' } },
        lakshmi: { x: 1000, mode: 'stand', y: 1300, pose: 'rest', expr: 'tender' },
        suresh: { x: 1340, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { say: ['kavya', 'Ammamma. Kaju katli. From the list.'], look: { kavya: 'sarojini' } },
        { dur: 1.4, expr: { sarojini: 'surprise' }, cam: { on: 'sarojini', z: 1.55, dur: 1.2 } },
        { say: ['sarojini', 'My father bought me these every Sunday... You remembered.'], expr: { sarojini: 'teary_smile' } },
        { dur: 1.6, expr: { sarojini: 'happy', kavya: 'teary_smile' }, pose: { sarojini: 'hug' }, cam: { x: 700, y: 1000, z: 1.12, dur: 1.4 } },
        { say: ['suresh', 'One trip? *Only* one trip?!'], expr: { suresh: 'shock' }, move: { suresh: { x: 1180, dur: 0.6 } }, sfx: 'boing' },
        { say: ['lakshmi', 'One list. One bill. One trip.'], expr: { lakshmi: 'smug', sarojini: 'laugh', kavya: 'laugh' }, look: { lakshmi: 'suresh' } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Billings', kicker: 'Expense Tracker · Billings', caption: 'Plan the list. *Close one bill.*',
        screens: [{ img: 'billing_edit', dur: 2.8, box: [0.03, 0.33, 0.94, 0.38] }, { img: 'billing_close', dur: 2.6, box: [0.04, 0.53, 0.92, 0.1] }, { img: 'billing_list', dur: 2.0 }],
        actor: { who: 'kavya', expr: 'grin', pose: 'cheer' },
        say: [['kavya', 'Seven items. One entry. *Done.*']],
      },
    },
  ],
};
