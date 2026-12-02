// B6 · WITH IT · Trips — "Coorg Settles in 10 Seconds"  (😂 → 🙂)   links: Paisa Labs team, Arjun after A5, Vikram's old trip fight, chai (A1)
window.EP = {
  code: 'B6', slot: 17, slug: 'CoorgSettlesIn10Seconds', title: 'Coorg Settles in 10 Seconds', tag: 'WITH IT · TRIPS', coverTitle: 'Settled in 10 seconds', coverAt: 40,
  shots: [
    {
      set: 'hills', amb: 'hills', music: 'playful',
      chips: [{ text: 'EP 17 · COORG SETTLES IN 10 SECONDS', bg: '#F2C230', fg: '#1F1A17' }, 'COORG · PAISA LABS TEAM TRIP', { text: 'DAY 1', at: 'bottom', t0: 0.6 }],
      cam: { x: 600, y: 1000, z: 0.98 },
      actors: {
        sharma: { x: 180, mode: 'stand', y: 1300, pose: 'phone', expr: 'smile', props: { both: 'phone' } },
        arjun: { x: 450, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
        vikram: { x: 720, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
        priya: { x: 990, mode: 'stand', y: 1300, pose: 'rest', expr: 'smile' },
      },
      beats: [
        { say: ['sharma', 'Team. One rule this trip. Every rupee goes into *Trips.*'] },
        { say: ['vikram', 'Fuel. Thirty-two hundred. Added!'], pose: { vikram: 'phone' }, props: { vikram: { both: 'phone' } }, sfx: 'tap' },
        { say: ['priya', 'Food, twenty-one hundred. Added.'], pose: { priya: 'phone' }, props: { priya: { both: 'phone' } }, sfx: 'tap' },
        { say: ['arjun', 'Homestay, sixty-four hundred. Added. Look at me, being *responsible.*'], pose: { arjun: 'phone' }, props: { arjun: { both: 'phone' } }, expr: { arjun: 'proud' }, sfx: 'tap' },
        { say: ['vikram', 'Who are you and what did you do with Arjun?'], expr: { vikram: 'smug', priya: 'laugh' }, look: { vikram: 'arjun' } },
        { dur: 3.0, fx: [{ type: 'cards', items: [['Fuel · Vikram', '₹3,200 ✓'], ['Homestay · Arjun', '₹6,400 ✓'], ['Food · Priya', '₹2,100 ✓'], ['Estate tour · Sharma', '₹1,600 ✓'], ['Dinner · Arjun', '₹2,400 ✓'], ['Toll · Priya', '₹480 ✓'], ['Breakfast · Vikram', '₹900 ✓']], color: '#2E8B57', stagger: 0.3, dur: 3.0 }] },
      ],
    },
    {
      set: 'paper', opt: { color: '#F3E7D3' }, flash: true, label: 'FLASHBACK · VIKRAM\'S LAST TRIP', amb: 'none', music: 'flashback',
      beats: [
        { dur: 4.4, fx: [{ type: 'whatsapp', title: 'Goa 2025 😎', subtitle: 'Vikram, Ravi, Kiran, Deepak', gap: 0.85, y: 960, msgs: [
          ['Ravi', 'Who still owes for the villa??'], ['Kiran', 'Not me. I paid the scooters'], ['Vikram', 'Guys it\'s been 3 weeks…', true], ['Deepak', 'Can we just forget it'], ['~', 'Ravi left the group'],
        ] }] },
        { think: ['vikram', 'Three weeks of that. Never again.'] },
      ],
    },
    {
      set: 'hills', amb: 'hills', music: 'warm', tin: 'flash',
      chips: [{ text: 'DAY 2 · THE TEA STALL ON THE WAY BACK', at: 'top' }],
      cam: { x: 600, y: 1000, z: 0.98 },
      actors: {
        sharma: { x: 180, mode: 'sit', y: 1200, pose: 'rest', expr: 'smile', props: { r: 'cup' } },
        arjun: { x: 430, mode: 'sit', y: 1200, pose: 'rest', expr: 'smile', props: { r: 'cup' } },
        vikram: { x: 700, mode: 'stand', y: 1300, pose: 'rest', expr: 'neutral' },
        priya: { x: 970, mode: 'stand', y: 1300, pose: 'cross', expr: 'neutral' },
      },
      beats: [
        { say: ['priya', 'Okay. Settle-up time. This usually takes three weeks.'], look: { priya: 'sharma' } },
        { say: ['sharma', 'Ten seconds.'], expr: { sharma: 'smug' }, pose: { sharma: 'phoneOne' }, props: { sharma: { r: 'phone' } }, sfx: 'tap' },
        { dur: 3.6, sfx: [['chime', 3.0, 0.6]],
          fx: [{ type: 'list', title: 'Who pays whom', items: [['Sharma sir → Arjun', '₹2,670', 'tick'], ['Priya → Arjun', '₹1,690', 'tick'], ['Vikram → Arjun', '₹170', 'tick']], y: 340, scale: 0.92, tickFrom: 0.8, tickGap: 0.6, dur: 3.6 },
            { type: 'counter', text: 'SETTLED IN 10 SECONDS', bg: '#EAF7EE', fg: '#2E8B57', at: 2.8, until: 'shot', y: 1560 }] },
        { say: ['vikram', 'That\'s it? No fight? No group drama?'], expr: { vikram: 'surprise' }, pose: { vikram: 'shrug' } },
        { say: ['arjun', 'Vikram, you owe me one seventy. *Writing it down.*'], expr: { arjun: 'smug', vikram: 'laugh', priya: 'laugh' }, look: { arjun: 'vikram' } },
        { say: ['vikram', 'One seventy. Paid. *Clean.*'], pose: { vikram: 'phoneOne' }, props: { vikram: { r: 'phone' } }, expr: { vikram: 'proud' }, sfx: 'cash' },
        { say: ['priya', 'Best team trip ever. And nobody left the group.'], expr: { priya: 'laugh' } },
        { say: ['sharma', 'And the chai is on me. *Separately.*'], expr: { sharma: 'laugh' }, pose: { sharma: 'cheer' }, props: { sharma: { r: 'cup' } }, sfx: [['cheer', 0.4, 0.4]] },
      ],
    },
    {
      set: 'paper', music: 'upbeat', amb: 'none', tin: 'cut',
      app: {
        feature: 'Trips', kicker: 'Expense Tracker · Trips & splits', caption: 'Who paid. Who owes. *Done.*',
        screens: [{ img: 'trip_people', dur: 2.6, box: [0.03, 0.33, 0.94, 0.38] }, { img: 'trip_whopays', dur: 2.8, box: [0.03, 0.36, 0.94, 0.2] }],
        actor: { who: 'sharma', expr: 'grin', pose: 'cheer' },
        say: [['sharma', 'Ten seconds. *Every* trip.']],
      },
    },
  ],
};
