// B4 · WITH IT · Bills — "The Quiet Sunday"  (🙂)   links: Rohan's mess fee (A1), the SIP for Rohan's fees (B8), Grandpa's power cut (A4)
window.EP = {
  code: 'B4', slot: 11, slug: 'TheQuietSunday', title: 'The Quiet Sunday', tag: 'WITH IT · BILLS', coverTitle: 'His first Sunday nap in years', coverAt: 52,
  shots: [
    {
      set: 'home', opt: { month: 'OCTOBER', night: true }, flash: true, label: 'FLASHBACK · LAST YEAR · 3:00 AM', music: 'flashback', amb: 'none',
      cam: { x: 560, y: 1000, z: 1.3 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, pose: 'count', expr: 'worried' },
        lakshmi: { x: 780, mode: 'stand', y: 1300, pose: 'rest', expr: 'tired' },
      },
      beats: [
        { think: ['suresh', 'Rent on the fifth... mess fee on the seventh... SIP on the tenth... electricity... when was electricity?'], expr: { suresh: 'worried' }, sfx: [['clock', 0.2, 0.7]] },
        { say: ['lakshmi', 'Three in the morning. Again?'], look: { lakshmi: 'suresh' } },
        { say: ['suresh', 'If I forget one date, the whole month falls apart.'], expr: { suresh: 'tired' }, look: { suresh: 'lakshmi' } },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'warm', tin: 'flash',
      chips: [{ text: 'EP 11 · THE QUIET SUNDAY', bg: '#F2C230', fg: '#1F1A17' }, 'THIS YEAR · SUNDAY · 8:00 AM'],
      cam: { x: 560, y: 1000, z: 1.3 },
      actors: {
        suresh: { x: 400, mode: 'sit', y: 1220, pose: 'phone', expr: 'calm', props: { both: 'phone' }, lookAt: 'down' },
        lakshmi: { x: 800, mode: 'stand', y: 1300, pose: 'hold', expr: 'smile', props: { both: 'cup' } },
      },
      beats: [
        { say: ['suresh', 'Sunday check. What\'s left to pay this month?'], expr: { suresh: 'calm' } },
        { dur: 3.4, sfx: [['tap', 0.6], ['tap', 1.4], ['tap', 2.2]],
          fx: [{ type: 'list', title: 'Bills · November', items: [['Rent · 5th', '₹12,000', 'tick'], ['Rohan\'s mess fee · 7th', '₹2,000', 'tick'], ['SIP for Rohan · 10th', '₹2,000', 'tick'], ['Electricity · 12th', '₹1,840', 'tick']], y: 360, scale: 0.9, tickFrom: 0.7, tickGap: 0.6, dur: 3.4 }] },
        { say: ['suresh', 'Rohan\'s mess fee. Done before he even asks.'], expr: { suresh: 'smile' } },
        { say: ['lakshmi', 'Remember last month? Five packets of biscuits, three trips...'], expr: { lakshmi: 'smug' }, look: { lakshmi: 'suresh' } },
        { say: ['suresh', 'Different department, Lakshmi.'], expr: { suresh: 'embarrassed', lakshmi: 'laugh' } },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'playful', tin: 'cut',
      cam: { x: 640, y: 1000, z: 1.15 },
      actors: {
        suresh: { x: 400, mode: 'sit', y: 1220, pose: 'rest', expr: 'calm' },
        raghav: { x: 1300, mode: 'stand', y: 1300, pose: 'hold', expr: 'worried', props: { both: 'diary' } },
      },
      beats: [
        { dur: 1.4, move: { raghav: { x: 860, walk: true, dur: 1.4 } } },
        { say: ['raghav', 'Suresh! The electricity bill! Is it—'], expr: { raghav: 'worried' }, look: { raghav: 'suresh' } },
        { say: ['suresh', 'Paid, Nanna. On the twelfth. No more power cuts in the last over.'], expr: { suresh: 'smile' }, look: { suresh: 'raghav' } },
        { dur: 1.6, expr: { raghav: 'relieved' }, pose: { raghav: 'namaste' }, props: { raghav: {} }, sfx: 'chime' },
      ],
    },
    {
      set: 'home', opt: { month: 'NOVEMBER' }, amb: 'room', music: 'tender', tin: 'whoosh',
      chips: [{ text: 'SUNDAY · 2:00 PM', at: 'top' }],
      cam: { x: 600, y: 1000, z: 1.1 },
      actors: {
        suresh: { x: 380, mode: 'sit', y: 1220, lean: 5, tilt: 16, pose: 'belly', expr: 'asleep' },
        lakshmi: { x: 820, mode: 'stand', y: 1300, pose: 'rest', expr: 'tender' },
        landlord: { x: 1400, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
      },
      beats: [
        { dur: 2.4, sfx: [['clock', 0, 0.4]], fx: [{ type: 'text', text: 'zzz...', x: 330, y: 560, size: 70, rot: -8, dur: 2.4 }] },
        { say: ['lakshmi', 'His first Sunday nap in *years.*'], look: { lakshmi: 'cam' } },
        { dur: 1.4, move: { landlord: { x: 1130, walk: true, dur: 1.4 } }, sfx: 'door', cam: { x: 720, y: 1000, z: 1.08 } },
        { say: ['landlord', 'Suresh garu? The rent...'], look: { landlord: 'lakshmi' } },
        { say: ['lakshmi', 'Paid on the fifth, sir. Check your phone.'], expr: { lakshmi: 'smile' }, look: { lakshmi: 'landlord' }, pose: { lakshmi: 'pointL' } },
        { dur: 1.4, expr: { landlord: 'surprise' }, pose: { landlord: 'phoneOne' }, props: { landlord: { r: 'phone' } }, sfx: 'ping' },
        { say: ['landlord', 'Oh! So it is. Then... let him sleep.'], expr: { landlord: 'smile' } },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Bills', kicker: 'Expense Tracker · Bills', caption: 'Rent, fees, SIPs, bills. *Seen in time.*',
        screens: [{ img: 'bills', dur: 2.8, box: [0.03, 0.4, 0.94, 0.25] }, { img: 'budget', dur: 2.2 }],
        actor: { who: 'suresh', expr: 'happy', pose: 'cheer' },
        say: [['suresh', 'Nothing in my head. *Everything* on the list.']],
      },
    },
  ],
};
