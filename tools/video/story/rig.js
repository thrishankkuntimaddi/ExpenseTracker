// Person rig v2. Local coords: hips (0,0); shoulders y=-232; head centre y=-405 (r=112).
// mode 'sit' (legs bent toward camera), 'stand' (legs to +340), lying = root rot -90 (see player).
(function () {
  const { el, set, clamp, noise, INK, E } = L;

  const EXPR0 = { browY: 0, browIn: 0, quirk: 0, lid: 0.08, eyeS: 1, pup: 1, lookX: 0, lookY: 0, mw: 22, mo: 0, mc: 0.4,
    blush: 0, sweat: 0, spike: 0, lines: 0, happy: 0, tear: 0, teeth: 0, red: 0 };
  const XP = {
    neutral: {},
    calm: { lid: 0.2, mc: 0.5, mw: 20 },
    smile: { mc: 0.9, mw: 26, lid: 0.12, blush: 0.25 },
    grin: { mc: 1, mw: 36, mo: 0.45, teeth: 1, lid: 0.15, blush: 0.35 },
    laugh: { mc: 1, mw: 38, mo: 0.7, teeth: 1, happy: 1, blush: 0.5, browY: -8 },
    happy: { happy: 1, mc: 0.9, mw: 28, mo: 0.15, blush: 0.4, browY: -6 },
    proud: { happy: 0.85, mc: 0.8, mw: 26, browY: -4, blush: 0.2 },
    shock: { eyeS: 1.34, pup: 0.5, lid: 0, browY: -24, browIn: 4, mc: -0.3, mw: 30, mo: 0.95, spike: 1, lines: 1, sweat: 1 },
    surprise: { eyeS: 1.22, pup: 0.7, lid: 0, browY: -20, mc: 0, mw: 18, mo: 0.55 },
    worried: { browY: -12, browIn: 11, eyeS: 1.08, pup: 0.85, lid: 0, mc: -0.5, mw: 24, sweat: 0.8 },
    sad: { browY: -4, browIn: 14, lid: 0.4, lookY: 0.4, mc: -0.7, mw: 22 },
    cry: { browY: -6, browIn: 16, lid: 0.5, lookY: 0.3, mc: -0.8, mw: 28, mo: 0.25, tear: 1, blush: 0.4 },
    angry: { browY: 2, browIn: -14, eyeS: 1.04, lid: 0.12, mc: -0.55, mw: 30, mo: 0.1, red: 0.6 },
    frustrated: { browY: -2, browIn: -11, eyeS: 1.06, lid: 0.04, mc: -0.45, mw: 30, sweat: 0.6 },
    sheepish: { browY: -6, browIn: 13, lid: 0.3, lookX: -0.5, lookY: -0.1, mc: -0.25, mw: 16, blush: 0.9, sweat: 0.7 },
    thinking: { browY: -8, quirk: 10, lid: 0.15, lookX: 0.6, lookY: -0.8, mc: -0.1, mw: 14 },
    confused: { browY: -6, quirk: 14, browIn: 4, lid: 0.05, mc: -0.2, mw: 16, lookX: 0.3 },
    smug: { lid: 0.35, browY: -4, quirk: 8, mc: 0.6, mw: 24, lookX: 0.4 },
    tired: { browY: 2, browIn: 12, lid: 0.55, lookY: 0.5, mc: -0.5, mw: 20 },
    asleep: { browY: 4, browIn: 10, lid: 1, mc: -0.3, mw: 16 },
    relieved: { lid: 1, browY: -6, browIn: 8, mc: 0.7, mw: 24, blush: 0.2 },
    embarrassed: { browIn: 10, browY: -4, lid: 0.25, lookY: 0.6, mc: -0.15, mw: 14, blush: 1 },
    determined: { browY: -2, browIn: -8, lid: 0.1, mc: 0.2, mw: 22 },
    tender: { lid: 0.3, browIn: 8, browY: -4, mc: 0.75, mw: 22, blush: 0.25 },
    teary_smile: { lid: 0.35, browIn: 12, browY: -6, mc: 0.8, mw: 26, tear: 0.6, blush: 0.45 },
    stern: { browY: 4, browIn: -8, lid: 0.15, mc: -0.15, mw: 20 },
    disgust: { browIn: -6, quirk: -8, lid: 0.3, mc: -0.6, mw: 18, lookX: -0.5 },
  };
  const X = (p) => Object.assign({}, EXPR0, typeof p === 'string' ? XP[p] : p);

  // arm poses in upper-body coords: s shoulder, e elbow, h hand
  const SH = { l: [-108, -232], r: [108, -232] };
  const A = (le, lh, re, rh) => ({ l: { s: SH.l, e: le, h: lh }, r: { s: SH.r, e: re, h: rh } });
  const POSE = {
    rest: A([-148, -110], [-132, 6], [148, -110], [132, 6]),
    limp: A([-150, -110], [-130, 10], [150, -110], [130, 10]),
    phone: A([-150, -100], [-40, -136], [150, -100], [40, -136]),
    phoneUp: A([-150, -120], [-40, -186], [150, -120], [40, -186]),
    phoneEar: A([-150, -110], [-132, 6], [210, -200], [112, -400]),
    phoneOne: A([-150, -110], [-132, 6], [160, -100], [60, -150]),
    throwUp: A([-230, -330], [-250, -470], [230, -330], [250, -480]),
    scratch: A([-150, -90], [-60, -60], [230, -380], [100, -510]),
    wave: A([-150, -110], [-132, 6], [240, -300], [250, -450]),
    point: A([-150, -110], [-132, 6], [230, -200], [360, -230]),
    pointL: A([-230, -200], [-360, -230], [150, -110], [132, 6]),
    hips: A([-220, -120], [-130, -20], [220, -120], [130, -20]),
    cross: A([-160, -110], [70, -140], [160, -110], [-70, -150]),
    chin: A([-150, -100], [-30, -120], [170, -150], [40, -330]),
    facepalm: A([-150, -110], [-132, 6], [180, -260], [30, -420]),
    hold: A([-160, -100], [-70, -170], [160, -100], [70, -170]),
    holdUp: A([-170, -150], [-70, -260], [170, -150], [70, -260]),
    give: A([-150, -110], [-132, 6], [200, -150], [300, -180]),
    giveL: A([-200, -150], [-300, -180], [150, -110], [132, 6]),
    namaste: A([-150, -120], [-10, -230], [150, -120], [10, -230]),
    shrug: A([-200, -110], [-250, -200], [200, -110], [250, -200]),
    cheer: A([-150, -110], [-132, 6], [200, -330], [180, -500]),
    cheer2: A([-200, -330], [-180, -500], [200, -330], [180, -500]),
    wipe: A([-150, -110], [-132, 6], [170, -230], [50, -390]),
    type: A([-160, -60], [-70, -40], [160, -60], [70, -40]),
    count: A([-160, -100], [-60, -150], [160, -100], [60, -200]),
    hug: A([-230, -230], [-150, -150], [230, -230], [150, -150]),
    write: A([-160, -100], [-70, -110], [160, -80], [40, -90]),
    bag: A([-150, -110], [-132, 6], [140, -100], [150, 40]),
    hand: A([-150, -110], [-132, 6], [170, -110], [180, -60]),
    belly: A([-150, -90], [-40, -70], [150, -90], [40, -70]),
  };

  // point on / split of a quadratic (for sleeves)
  const qpt = (p0, c, p1, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
  function qsplit(p0, c, p1, t) {
    const a = [p0[0] + (c[0] - p0[0]) * t, p0[1] + (c[1] - p0[1]) * t];
    const end = qpt(p0, c, p1, t);
    return `M ${p0[0]},${p0[1]} Q ${a[0]},${a[1]} ${end[0]},${end[1]}`;
  }

  // ─── hair ───────────────────────────────────────────────────────
  const HAIR = {
    messy: (sp) => {
      const k = 1 + sp * 0.9;
      const tf = (x, y, h) => `L ${x},${y - h * k}`;
      return `M -116,6 C -128,-96 -60,-150 8,-146 C 84,-146 132,-92 118,4 C 110,-28 100,-52 84,-60 ${tf(72, -34, 22)} L 58,-66 ${tf(36, -44, 26)} L 16,-76 ${tf(-6, -50, 24)} L -28,-74 ${tf(-48, -42, 22)} L -70,-66 ${tf(-92, -30, 18)} Z`;
    },
    side: (sp) => `M -116,8 C -128,-92 -60,${-150 - sp * 14} 6,${-148 - sp * 16} C 84,-148 130,-96 118,6 C 112,-36 98,-62 70,-74 C 30,-90 -30,-86 -66,-62 C -90,-46 -104,-22 -116,8 Z`,
    spiky: (sp) => {
      const k = 1 + sp;
      let d = 'M -116,8 C -124,-60 -100,-110 -70,-126';
      [[-52, -170], [-30, -132], [-6, -182], [16, -138], [40, -180], [60, -132], [86, -160], [96, -116]].forEach(([x, y], i) => { d += ` L ${x},${i % 2 ? y : -130 + (y + 130) * k}`; });
      return d + ' C 120,-90 126,-40 118,8 C 108,-40 90,-62 60,-70 C 20,-80 -40,-80 -80,-56 C -100,-40 -110,-18 -116,8 Z';
    },
    curly: () => {
      let d = 'M -118,10';
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI + (i / 12) * Math.PI, r = 128;
        const x = Math.cos(a) * r, y = -16 + Math.sin(a) * r * 1.02;
        d += ` A 22,22 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}`;
      }
      return d + ' C 108,-30 80,-60 40,-66 C 0,-72 -60,-66 -90,-40 C -104,-26 -112,-10 -118,10 Z';
    },
    bald: () => 'M -117,14 C -123,-26 -114,-56 -96,-70 C -98,-44 -97,-14 -90,16 Z M 117,14 C 123,-26 114,-56 96,-70 C 98,-44 97,-14 90,16 Z',
    long: () => 'M -116,30 C -126,-96 -56,-150 0,-148 C 56,-150 126,-96 116,30 C 108,-26 86,-68 40,-86 C 18,-90 4,-80 0,-104 C -4,-80 -18,-90 -40,-86 C -86,-68 -108,-26 -116,30 Z',
    short: () => 'M -116,20 C -126,-96 -56,-150 0,-148 C 56,-150 126,-96 116,20 C 108,-40 70,-80 10,-86 C -30,-90 -80,-70 -104,-30 Z',
  };
  const BACK = {
    long: 'M -122,0 C -150,80 -140,170 -100,200 L 100,200 C 140,170 150,80 122,0 Z',
    braid: 'M -120,0 C -136,60 -120,110 -96,130 L 96,130 C 120,110 136,60 120,0 Z',
    bob: 'M -128,-10 C -150,40 -146,90 -110,104 L 110,104 C 146,90 150,40 128,-10 Z',
    bun: 'M -40,-150 A 48,44 0 1 1 40,-150 A 48,40 0 0 1 -40,-150 Z',
    pony: 'M 90,-110 C 170,-100 190,10 150,110 C 140,40 120,-20 84,-60 Z',
    none: '',
  };

  function person(parent, spec) {
    const id = spec.id + '_' + Math.floor(Math.random() * 1e6);
    const skin = spec.skin || '#C98B62', ink = INK;
    const top = spec.top || '#5B8DB8', topDark = spec.topDark || shade(top, -0.18);
    const bottom = spec.bottom || '#3D5878';
    const kind = spec.wear || 'shirt';   // hoodie|shirt|tshirt|kurta|saree|salwar|sweater|blazer
    const longWear = kind === 'saree' || kind === 'kurta' || kind === 'salwar';
    const root = el('g', {}, parent);
    const shadow = el('ellipse', { cx: 0, cy: 0, rx: 150, ry: 20, fill: '#2A2220', opacity: 0.12 }, root);
    const legs = el('g', {}, root);
    const upper = el('g', {}, root);

    // legs
    const legParts = [-1, 1].map((s) => {
      const g = el('g', {}, legs);
      const leg = el('path', { fill: bottom, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
      const knee = el('path', { fill: bottom, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
      const crease = el('path', { fill: 'none', stroke: ink, 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.5 }, g);
      const foot = el('g', {}, g);
      el('ellipse', { cx: 0, cy: 0, rx: 52, ry: 16, fill: spec.shoe || '#5A3B2C', stroke: ink, 'stroke-width': 5 }, foot);
      if (spec.footwear !== 'shoe') el('ellipse', { cx: 0, cy: -12, rx: 25, ry: 13, fill: skin, stroke: ink, 'stroke-width': 4.5 }, foot);
      el('path', { d: spec.footwear === 'shoe' ? 'M -46,-4 Q -30,-34 10,-30 Q 40,-26 48,-4 Z' : 'M -20,-6 Q 0,-26 20,-6', fill: spec.footwear === 'shoe' ? (spec.shoe || '#3A3330') : 'none', stroke: spec.footwear === 'shoe' ? ink : (spec.strap || '#2E5E8C'), 'stroke-width': spec.footwear === 'shoe' ? 5 : 10, 'stroke-linecap': 'round' }, foot);
      return { s, g, leg, knee, crease, foot };
    });
    const skirt = el('path', { fill: top, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round', display: longWear ? 'inline' : 'none' }, legs);
    const skirtDet = el('path', { fill: 'none', stroke: spec.border || (kind === 'saree' ? '#E8B43A' : ink), 'stroke-width': kind === 'saree' ? 12 : 3.5, opacity: kind === 'saree' ? 1 : 0.4, display: longWear ? 'inline' : 'none' }, legs);

    // upper body
    const headBack = el('g', {}, upper);
    el('path', { fill: spec.hair || '#2A1F1B', stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round', d: BACK[spec.back || 'none'] || '' }, headBack);
    const hood = el('path', { fill: topDark, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round', display: kind === 'hoodie' ? 'inline' : 'none',
      d: 'M -96,-262 Q -120,-330 -60,-352 L 60,-352 Q 120,-330 96,-262 Z' }, upper);
    const neck = el('path', { d: 'M -30,-300 L -30,-262 Q 0,-250 30,-262 L 30,-300 Z', fill: skin, stroke: ink, 'stroke-width': 5 }, upper);
    const torso = el('path', { fill: kind === 'saree' ? (spec.blouse || '#7C3A6E') : top, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, upper);
    const det = el('g', { fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, upper);
    const w = spec.width || 140, belly = spec.belly || 0;
    const bw = w + belly * 22;
    torso.setAttribute('d', `M ${-bw + 14},0 Q ${-bw + 4},-6 ${-bw},-40 L ${-w},-200 Q ${-w + 4},-262 -84,-272 Q 0,-252 84,-272 Q ${w - 4},-262 ${w},-200 L ${bw},-40 Q ${bw - 4},-6 ${bw - 14},0 Z`);
    if (spec.pattern === 'check') {
      const cp = el('clipPath', { id: id + 'tc' }, upper);
      el('path', { d: torso.getAttribute('d') }, cp);
      const pg = el('g', { 'clip-path': `url(#${id}tc)`, stroke: spec.patternColor || shade(top, -0.25), 'stroke-width': 7, opacity: 0.55 }, upper);
      for (let x = -160; x <= 160; x += 46) el('path', { d: `M ${x},-290 L ${x},10` }, pg);
      for (let y = -270; y <= 0; y += 46) el('path', { d: `M -170,${y} L 170,${y}` }, pg);
      upper.insertBefore(pg, det);
    }
    if (spec.pattern === 'stripe') {
      const cp = el('clipPath', { id: id + 'ts' }, upper);
      el('path', { d: torso.getAttribute('d') }, cp);
      const pg = el('g', { 'clip-path': `url(#${id}ts)`, stroke: spec.patternColor || shade(top, -0.2), 'stroke-width': 8, opacity: 0.5 }, upper);
      for (let x = -170; x <= 170; x += 30) el('path', { d: `M ${x},-290 L ${x},10` }, pg);
      upper.insertBefore(pg, det);
    }
    // garment details
    if (kind === 'hoodie') {
      el('path', { d: 'M -78,-70 Q 0,-58 78,-70 L 70,-20 Q 0,-8 -70,-20 Z', fill: topDark }, det);
      el('path', { d: 'M -22,-262 L -26,-190 M 22,-262 L 26,-190' }, det);
    } else if (kind === 'shirt' || kind === 'sweater' || kind === 'blazer') {
      el('path', { d: 'M -46,-268 L -4,-222 L -20,-282 Z M 46,-268 L 4,-222 L 20,-282 Z', fill: kind === 'shirt' ? shade(top, 0.12) : (spec.shirt || '#F2EFE6') }, det);
      el('path', { d: 'M 0,-224 L 0,-6' }, det);
      [-196, -150, -104, -58].forEach((y) => el('circle', { cx: 0, cy: y, r: 3.5, fill: ink }, det));
      if (kind === 'shirt') el('path', { d: 'M 40,-190 L 92,-190 L 92,-146 Q 66,-136 40,-146 Z' }, det);
      if (kind === 'sweater') {
        el('path', { d: `M -76,-262 L 0,-130 L 76,-262 L ${w - 14},-214 L ${bw - 6},-10 L ${-bw + 6},-10 L ${-w + 14},-214 Z`, fill: spec.vest || '#8A5A3A' }, det);
        el('path', { d: 'M -60,-240 L 0,-136 L 60,-240', stroke: shade(spec.vest || '#8A5A3A', -0.25), 'stroke-width': 6 }, det);
      }
      if (kind === 'blazer') {
        el('path', { d: `M -84,-270 L -10,-120 L -20,0 L ${-bw + 12},0 L ${-w + 2},-200 Q ${-w + 6},-262 -84,-270 Z`, fill: spec.coat || '#3B4A63' }, det);
        el('path', { d: `M 84,-270 L 10,-120 L 20,0 L ${bw - 12},0 L ${w - 2},-200 Q ${w - 6},-262 84,-270 Z`, fill: spec.coat || '#3B4A63' }, det);
        el('path', { d: 'M -84,-270 L -40,-190 L -60,-176 M 84,-270 L 40,-190 L 60,-176' }, det);
        if (spec.tie) el('path', { d: 'M -10,-224 L 10,-224 L 16,-120 L 0,-100 L -16,-120 Z', fill: spec.tie }, det);
      }
    } else if (kind === 'tshirt') {
      el('path', { d: 'M -50,-268 Q 0,-226 50,-268' }, det);
      if (spec.print) el('text', { x: 0, y: -150, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 34, fill: spec.printColor || '#FFF8EC', stroke: 'none', text: spec.print }, det);
    } else if (kind === 'kurta' || kind === 'salwar') {
      el('path', { d: 'M -26,-268 L 0,-236 L 26,-268 M 0,-236 L 0,-150' }, det);
      if (kind === 'kurta') [-220, -190, -160].forEach((y) => el('circle', { cx: 0, cy: y, r: 3.5, fill: ink }, det));
      if (spec.motif) for (let i = 0; i < 9; i++) el('circle', { cx: -90 + (i % 3) * 90, cy: -200 + Math.floor(i / 3) * 80, r: 7, fill: spec.motif, stroke: 'none' }, det);
    } else if (kind === 'saree') {
      // pallu: from left shoulder diagonally across to right hip, gold border
      el('path', { d: `M -96,-276 Q -40,-282 30,-250 L ${bw - 4},-60 L ${bw - 10},0 L 40,0 Q 0,-120 -110,-190 Z`, fill: top }, det);
      el('path', { d: `M -96,-276 Q -40,-282 30,-250 L ${bw - 4},-60`, stroke: spec.border || '#E8B43A', 'stroke-width': 12 }, det);
      el('path', { d: `M -70,-230 L ${bw - 30},-40 M -60,-196 L 70,-60`, stroke: shade(top, -0.2), 'stroke-width': 4, opacity: 0.6 }, det);
    }
    if (spec.dupatta) {
      el('path', { d: 'M -120,-246 Q 0,-170 120,-246 L 136,-200 Q 0,-110 -136,-200 Z', fill: spec.dupatta, stroke: ink, 'stroke-width': 5 }, det);
    }
    if (spec.mangal) el('path', { d: 'M -40,-262 Q 0,-190 40,-262', stroke: '#2A2220', 'stroke-width': 4, 'stroke-dasharray': '3 6' }, det), el('circle', { cx: 0, cy: -214, r: 7, fill: '#E8B43A', stroke: ink, 'stroke-width': 3 }, det);
    if (spec.lanyard) {
      el('path', { d: 'M -34,-262 L -14,-140 M 34,-262 L 14,-140', stroke: spec.lanyard, 'stroke-width': 6 }, det);
      el('rect', { x: -30, y: -144, width: 60, height: 78, rx: 8, fill: '#FFFFFF' }, det);
      el('rect', { x: -22, y: -130, width: 44, height: 14, rx: 3, fill: spec.lanyard, stroke: 'none' }, det);
    }
    if (spec.towel) el('path', { d: 'M 40,-278 Q 110,-290 136,-246 L 150,-120 L 112,-114 L 100,-226 Q 80,-250 40,-262 Z', fill: spec.towel, stroke: ink, 'stroke-width': 5 }, det);

    const head = el('g', {}, upper);
    const armG = el('g', {}, upper);
    const arms = [0, 1].map(() => ({
      o: el('path', { fill: 'none', stroke: ink, 'stroke-width': 58, 'stroke-linecap': 'round' }, armG),
      skin: el('path', { fill: 'none', stroke: skin, 'stroke-width': 46, 'stroke-linecap': 'round' }, armG),
      sl: el('path', { fill: 'none', stroke: kind === 'saree' ? (spec.blouse || '#7C3A6E') : top, 'stroke-width': 47, 'stroke-linecap': 'butt' }, armG),
      cuff: el('path', { fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, armG),
      bang: el('path', { fill: 'none', stroke: '#E8B43A', 'stroke-width': 7, 'stroke-linecap': 'round', display: spec.bangles ? 'inline' : 'none' }, armG),
    }));
    const propG = [el('g', {}, upper), el('g', {}, upper)];
    const hands = [0, 1].map(() => el('circle', { r: 26, fill: skin, stroke: ink, 'stroke-width': 5.5 }, upper));
    const sleeveT = { long: 0.93, short: 0.42, rolled: 0.6, none: 0 }[spec.sleeve || (kind === 'tshirt' ? 'short' : kind === 'saree' ? 'short' : 'long')];

    // head contents
    el('circle', { cx: -110, cy: 8, r: 22, fill: skin, stroke: ink, 'stroke-width': 5.5 }, head);
    el('circle', { cx: 110, cy: 8, r: 22, fill: skin, stroke: ink, 'stroke-width': 5.5 }, head);
    if (spec.earrings) [-1, 1].forEach((s) => el('circle', { cx: s * 112, cy: 34, r: 8, fill: '#E8B43A', stroke: ink, 'stroke-width': 3 }, head));
    el('circle', { cx: 0, cy: 0, r: 112, fill: skin, stroke: ink, 'stroke-width': 6.5 }, head);
    const redTint = el('circle', { cx: 0, cy: 10, r: 100, fill: '#E0473A', opacity: 0 }, head);
    const blush = [-1, 1].map((s) => el('ellipse', { cx: s * 66, cy: 40, rx: 20, ry: 11, fill: '#E7637A', opacity: 0 }, head));
    if (spec.elder) {
      el('path', { d: 'M -40,-74 Q 0,-82 40,-74 M -30,-90 Q 0,-96 30,-90', fill: 'none', stroke: ink, 'stroke-width': 3.5, opacity: 0.45, 'stroke-linecap': 'round' }, head);
      el('path', { d: 'M -64,30 Q -70,52 -58,70 M 64,30 Q 70,52 58,70', fill: 'none', stroke: ink, 'stroke-width': 3.5, opacity: 0.4, 'stroke-linecap': 'round' }, head);
    }
    const hairStyle = spec.hairStyle || 'messy';
    const hair = el('path', { fill: spec.hair || '#2A1F1B', stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, head);
    if (spec.shine) el('path', { d: 'M -70,-112 Q -20,-140 40,-126', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.28 }, head);
    if (spec.jhumka) [-1, 1].forEach((s2) => { el('path', { d: `M ${s2 * 112 - 12},40 Q ${s2 * 112},20 ${s2 * 112 + 12},40 Z`, fill: '#E8B43A', stroke: ink, 'stroke-width': 3 }, head); el('circle', { cx: s2 * 112, cy: 46, r: 5, fill: '#C2352B', stroke: ink, 'stroke-width': 2 }, head); });
    if (spec.flowers) for (let i = 0; i < 7; i++) el('circle', { cx: 96 + Math.cos(i * 0.9) * 10, cy: -60 + i * 16, r: 8, fill: '#FFFDF5', stroke: ink, 'stroke-width': 2.5 }, head);
    if (hairStyle === 'bald') el('ellipse', { cx: -30, cy: -80, rx: 26, ry: 12, fill: '#FFFFFF', opacity: 0.35, transform: 'rotate(-20 -30 -80)' }, head);
    if (spec.braid) {
      const br = el('g', {}, upper);
      for (let i = 0; i < 6; i++) el('ellipse', { cx: 92 - i * 2, cy: -330 + i * 30, rx: 22 - i, ry: 19, fill: spec.hair || '#2A1F1B', stroke: ink, 'stroke-width': 5 }, br);
      upper.insertBefore(br, armG);
    }
    const eyes = [-1, 1].map((s) => {
      const g = el('g', {}, head);
      const cp = el('clipPath', { id: `${id}-e${s}` }, g);
      const cl = el('ellipse', { cx: 0, cy: 0 }, cp);
      const inner = el('g', { 'clip-path': `url(#${id}-e${s})` }, g);
      const white = el('ellipse', { fill: '#FFFDF8' }, inner);
      const pupil = el('circle', { fill: '#1E1714' }, inner);
      const hi = el('circle', { fill: '#FFFFFF' }, inner);
      const lidR = el('rect', { fill: skin }, inner);
      const lidL = el('path', { fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      const out = el('ellipse', { fill: 'none', stroke: ink, 'stroke-width': 5 }, g);
      const happy = el('path', { d: 'M -18,6 Q 0,-16 18,6', fill: 'none', stroke: ink, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      const shut = el('path', { d: 'M -19,2 Q 0,13 19,2', fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      const tear = el('path', { fill: '#9FD6F3', stroke: ink, 'stroke-width': 3.5 }, g);
      const liner = el('path', { fill: 'none', stroke: ink, 'stroke-width': 7.5, 'stroke-linecap': 'round', display: spec.lashes ? 'inline' : 'none' }, g);
      const lash = el('path', { fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round', display: spec.lashes ? 'inline' : 'none' }, g);
      return { s, g, cl, inner, white, pupil, hi, lidR, lidL, out, happy, shut, tear, liner, lash };
    });
    if (spec.glasses) {
      [-1, 1].forEach((s) => el('rect', { x: s * 42 - 32, y: -24, width: 64, height: 54, rx: 20, fill: '#FFFFFF', 'fill-opacity': 0.12, stroke: spec.glasses, 'stroke-width': 6 }, head));
      el('path', { d: 'M -10,0 Q 0,-8 10,0 M -74,-2 L -108,-10 M 74,-2 L 108,-10', fill: 'none', stroke: spec.glasses, 'stroke-width': 6 }, head);
    }
    const brows = [0, 1].map(() => el('path', { fill: 'none', stroke: spec.brow || spec.hair || ink, 'stroke-width': spec.elder ? 11 : 10, 'stroke-linecap': 'round' }, head));
    el('path', { d: 'M -7,22 Q 0,34 9,25', fill: 'none', stroke: ink, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, head);
    if (spec.bindi) el('circle', { cx: 0, cy: -60, r: 8, fill: spec.bindi, stroke: ink, 'stroke-width': 2.5 }, head);
    if (spec.beard) el('path', { d: 'M -104,30 Q -96,110 0,116 Q 96,110 104,30 Q 70,96 0,96 Q -70,96 -104,30 Z', fill: spec.beard, opacity: 0.85, stroke: ink, 'stroke-width': 4 }, head);
    const mclip = el('clipPath', { id: `${id}-m` }, head);
    const mcp = el('path', {}, mclip);
    const mouthG = el('g', { transform: 'translate(0,62)' }, head);
    const mouth = el('path', { fill: '#5B1F24', stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, mouthG);
    const teeth = el('rect', { fill: '#FFFFFF', 'clip-path': `url(#${id}-m)` }, mouthG);
    const tongue = el('ellipse', { fill: '#D9616B', 'clip-path': `url(#${id}-m)` }, mouthG);
    const mouthLine = el('path', { fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, mouthG);
    const mouthOut = el('path', { fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, mouthG);
    const lipHi = false ? el('path', { fill: 'none', stroke: spec.lips, 'stroke-width': 5, 'stroke-linecap': 'round' }, mouthG) : null;
    if (spec.moustache) el('path', { d: 'M -44,40 Q -22,24 0,36 Q 22,24 44,40 Q 22,50 0,43 Q -22,50 -44,40 Z', fill: spec.moustache === true ? (spec.hair || '#2A1F1B') : spec.moustache, stroke: ink, 'stroke-width': 4 }, head);
    const sweat = el('path', { d: 'M 0,-26 Q 16,0 0,10 Q -16,0 0,-26 Z', fill: '#A9DCF5', stroke: ink, 'stroke-width': 4 }, head);
    const lines = el('path', { d: 'M 128,-96 L 158,-128 M 140,-54 L 182,-62 M 96,-130 L 106,-170 M -128,-96 L -158,-128 M -140,-54 L -182,-62', fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);

    const S = { x: 0, y: 0, sc: spec.scale || 1, rot: 0, lean: 0, headTilt: 0, headDY: 0, breathe: 1, mode: 'sit', walk: 0, walkAmt: 0, face: 0,
      arms: POSE.rest, expr: X({}), talk: 0, blink: 0, props: {}, t: 0 };

    function mouthPath(w, o, c) {
      const cy = -c * 14, up = -c * 4 - o * 8, lo = c * 22 + o * 74 + 2;
      return { d: `M ${-w},${cy} Q 0,${up} ${w},${cy} Q 0,${lo} ${-w},${cy} Z`, lo, cy, up };
    }

    function drawProp(g, name, hand, side) {
      g.innerHTML = '';
      if (!name) return;
      const [hx, hy] = hand;
      const P = (d, a) => el('path', Object.assign({ d, stroke: ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, a), g);
      g.setAttribute('transform', `translate(${hx},${hy})`);
      if (name === 'phone') { el('rect', { x: -40, y: -128, width: 80, height: 142, rx: 14, fill: '#26262C', stroke: ink, 'stroke-width': 5 }, g); el('rect', { x: -32, y: -118, width: 64, height: 120, rx: 8, fill: S.props.screen || '#8FD0FF' }, g); }
      else if (name === 'cash') { for (let i = 0; i < 3; i++) el('rect', { x: -60 + i * 6, y: -70 - i * 8, width: 110, height: 56, rx: 6, fill: '#9BCB8E', stroke: ink, 'stroke-width': 4.5, transform: `rotate(${-12 + i * 9})` }, g); el('circle', { cx: 0, cy: -48, r: 14, fill: 'none', stroke: '#4E7D45', 'stroke-width': 4 }, g); }
      else if (name === 'note500') { el('rect', { x: -66, y: -40, width: 132, height: 64, rx: 6, fill: '#B9B39C', stroke: ink, 'stroke-width': 4.5, transform: 'rotate(-10)' }, g); el('text', { x: 0, y: 2, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 30, fill: '#3B3A30', text: '₹500', transform: 'rotate(-10)' }, g); }
      else if (name === 'diary') { el('rect', { x: -70, y: -150, width: 140, height: 170, rx: 8, fill: '#8E3B2E', stroke: ink, 'stroke-width': 5 }, g); P('M -56,-150 L -56,20', { fill: 'none', stroke: '#E8B43A', 'stroke-width': 6 }); }
      else if (name === 'book') { el('rect', { x: -66, y: -150, width: 132, height: 164, rx: 6, fill: '#3D6FA8', stroke: ink, 'stroke-width': 5 }, g); }
      else if (name === 'letter') { el('rect', { x: -80, y: -150, width: 160, height: 190, rx: 4, fill: '#FFFDF5', stroke: ink, 'stroke-width': 5 }, g); for (let i = 0; i < 5; i++) el('path', { d: `M -56,${-116 + i * 28} L ${50 - (i % 2) * 30},${-116 + i * 28}`, stroke: '#9B8F80', 'stroke-width': 5 }, g); }
      else if (name === 'cup') { P('M -26,-70 L -20,0 L 20,0 L 26,-70 Z', { fill: '#E9E4DA' }); el('path', { d: 'M -24,-48 L 24,-48 L 21,-4 L -21,-4 Z', fill: '#B97A4A' }, g); P('M -6,-90 Q 4,-104 -4,-118 M 10,-92 Q 20,-106 12,-120', { fill: 'none', stroke: '#BBB', 'stroke-width': 4 }); }
      else if (name === 'bag') { P('M -60,-40 L 60,-40 L 70,110 L -70,110 Z', { fill: spec.bagColor || '#E9D9B5' }); P('M -30,-40 Q 0,-100 30,-40', { fill: 'none', 'stroke-width': 7 }); for (const [x, c] of [[-30, '#7BB661'], [10, '#E57A5A'], [40, '#F2C230']]) el('circle', { cx: x, cy: -46, r: 18, fill: c, stroke: ink, 'stroke-width': 4 }, g); }
      else if (name === 'list') { el('rect', { x: -60, y: -160, width: 120, height: 180, rx: 6, fill: '#FFFDF5', stroke: ink, 'stroke-width': 5 }, g); for (let i = 0; i < 6; i++) el('path', { d: `M -40,${-132 + i * 26} L 40,${-132 + i * 26}`, stroke: '#9B8F80', 'stroke-width': 5 }, g); }
      else if (name === 'card') { el('rect', { x: -66, y: -44, width: 132, height: 84, rx: 10, fill: '#2C5DA8', stroke: ink, 'stroke-width': 5 }, g); el('rect', { x: -50, y: -24, width: 30, height: 22, rx: 4, fill: '#E8B43A' }, g); }
      else if (name === 'keys') { el('circle', { cx: 0, cy: -30, r: 16, fill: 'none', stroke: '#C9A55A', 'stroke-width': 6 }, g); P('M 10,-20 L 40,20 M 30,8 L 22,16', { fill: 'none', stroke: '#9BA3AA', 'stroke-width': 8 }); }
      else if (name === 'sweets') { P('M -70,-50 L 70,-50 L 60,10 L -60,10 Z', { fill: '#F7C1CF' }); for (let i = 0; i < 4; i++) el('circle', { cx: -45 + i * 30, cy: -60, r: 16, fill: '#F2A93B', stroke: ink, 'stroke-width': 4 }, g); }
      else if (name === 'spectacles') { [-1, 1].forEach((s) => el('circle', { cx: s * 30, cy: -30, r: 24, fill: '#FFFFFF', 'fill-opacity': 0.3, stroke: '#2A2220', 'stroke-width': 6 }, g)); P('M -6,-30 L 6,-30', { fill: 'none' }); }
      else if (name === 'laptop') { P('M -110,-120 L 110,-120 L 110,10 L -110,10 Z', { fill: '#C9CED4' }); el('rect', { x: -96, y: -108, width: 192, height: 104, rx: 4, fill: '#9FD0F2' }, g); }
      else if (name === 'pen') { P('M -6,-80 L 6,-80 L 6,0 L 0,14 L -6,0 Z', { fill: '#2C5DA8' }); }
      else if (name === 'helmet') { P('M -70,0 Q -74,-110 0,-112 Q 74,-110 70,0 Z', { fill: '#C9302C' }); }
    }

    function update(st) {
      Object.assign(S, st);
      const e = S.expr;
      const wk = S.walkAmt, ph = S.walk;
      const bob = -Math.abs(Math.sin(ph)) * 10 * wk;
      root.setAttribute('transform', `translate(${S.x},${S.y + bob}) rotate(${S.rot}) scale(${S.sc})`);
      upper.setAttribute('transform', `rotate(${S.lean + Math.sin(ph) * 1.5 * wk}) scale(1,${S.breathe})`);
      const stand = S.mode === 'stand';
      set(shadow, { cy: stand ? 352 : 300, rx: stand ? 120 : 150, opacity: S.rot ? 0 : 0.12 });
      legParts.forEach((Lp, i) => {
        const x = Lp.s * 54;
        if (stand) {
          const sw = Math.sin(ph + (i ? Math.PI : 0)) * wk;
          const fx = x + sw * 22, lift = Math.max(0, sw) * 22;
          Lp.knee.setAttribute('d', '');
          Lp.leg.setAttribute('d', `M ${x - 50},-14 L ${fx - 38},${334 - lift} L ${fx + 38},${334 - lift} L ${x + 50},-14 Z`);
          Lp.crease.setAttribute('d', `M ${(x + fx) / 2 - 16},150 Q ${(x + fx) / 2},158 ${(x + fx) / 2 + 16},150`);
          Lp.foot.setAttribute('transform', `translate(${fx + Lp.s * 8},${346 - lift})`);
        } else {
          Lp.knee.setAttribute('d', `M ${x - 50},-10 Q ${x - 56},52 ${x - 36},64 L ${x + 36},64 Q ${x + 56},52 ${x + 50},-10 Z`);
          Lp.leg.setAttribute('d', `M ${x - 42},44 L ${x - 38},276 L ${x + 38},276 L ${x + 42},44 Z`);
          Lp.crease.setAttribute('d', `M ${x - 20},86 Q ${x},96 ${x + 18},86 M ${x - 16},220 Q ${x - 2},228 ${x + 14},220`);
          Lp.foot.setAttribute('transform', `translate(${x + Lp.s * 8},294)`);
        }
      });
      if (longWear) {
        const len = kind === 'saree' ? (stand ? 340 : 286) : (stand ? 170 : 120);
        const wd = kind === 'saree' ? 150 : 150;
        skirt.setAttribute('d', `M ${-bw + 4},-20 L ${-wd},${len} Q 0,${len + 14} ${wd},${len} L ${bw - 4},-20 Z`);
        skirtDet.setAttribute('d', kind === 'saree' ? `M ${-wd + 6},${len - 16} Q 0,${len - 2} ${wd - 6},${len - 16}` : `M 0,${len * 0.25} L 0,${len} M -60,${len * 0.5} L -70,${len}`);
      }
      const a = S.arms;
      arms.forEach((Ar, i) => {
        const s = i ? a.r : a.l;
        const sh = s.s, e2 = s.e, h = s.h;
        const c = [2 * e2[0] - (sh[0] + h[0]) / 2, 2 * e2[1] - (sh[1] + h[1]) / 2];
        const d = `M ${sh[0]},${sh[1]} Q ${c[0]},${c[1]} ${h[0]},${h[1]}`;
        Ar.o.setAttribute('d', d); Ar.skin.setAttribute('d', d);
        if (sleeveT > 0) {
          Ar.sl.setAttribute('d', qsplit(sh, c, h, sleeveT));
          const p = qpt(sh, c, h, sleeveT), p2 = qpt(sh, c, h, sleeveT - 0.03);
          const dx = p[0] - p2[0], dy = p[1] - p2[1], m = Math.hypot(dx, dy) || 1;
          const nx = -dy / m * 25, ny = dx / m * 25;
          Ar.cuff.setAttribute('d', `M ${p[0] + nx},${p[1] + ny} L ${p[0] - nx},${p[1] - ny}`);
        } else { Ar.sl.setAttribute('d', ''); Ar.cuff.setAttribute('d', ''); }
        const b = qpt(sh, c, h, 0.86), b2 = qpt(sh, c, h, 0.83);
        const dx = b[0] - b2[0], dy = b[1] - b2[1], m = Math.hypot(dx, dy) || 1;
        Ar.bang.setAttribute('d', `M ${b[0] - dy / m * 22},${b[1] + dx / m * 22} L ${b[0] + dy / m * 22},${b[1] - dx / m * 22}`);
        set(hands[i], { cx: h[0], cy: h[1] });
      });
      // props
      const pr = S.props || {};
      ['l', 'r'].forEach((sd, i) => {
        const name = pr[sd] || null;
        const keyStr = name + '|' + (pr.screen || '');
        if (propG[i]._k !== keyStr) { drawProp(propG[i], name, [0, 0], sd); propG[i]._k = keyStr; }
        const h = (i ? a.r : a.l).h;
        propG[i].setAttribute('transform', `translate(${h[0]},${h[1] + 20}) rotate(${pr[sd + 'Rot'] || 0})`);
      });
      if (pr.both) {
        if (propG[1]._k !== 'both' + pr.both) { drawProp(propG[1], pr.both, [0, 0], 'r'); propG[1]._k = 'both' + pr.both; }
        const mx = (a.l.h[0] + a.r.h[0]) / 2, my = (a.l.h[1] + a.r.h[1]) / 2;
        const shake = pr.shake ? (noise(S.t * 60) - 0.5) * 12 : 0;
        propG[1].setAttribute('transform', `translate(${mx + shake},${my + 24})`);
      }
      // head
      const sp = e.spike;
      head.setAttribute('transform', `translate(${S.face * 6},${-405 + S.headDY}) rotate(${S.headTilt})`);
      headBack.setAttribute('transform', `translate(${S.face * 6},${-405 + S.headDY}) rotate(${S.headTilt})`);
      hair.setAttribute('d', (HAIR[hairStyle] || HAIR.messy)(sp));
      redTint.setAttribute('opacity', e.red * 0.28);
      blush.forEach((b) => b.setAttribute('opacity', e.blush * 0.55));
      const lid = clamp(Math.max(e.lid, S.blink));
      eyes.forEach((Y) => {
        const rx = 21 * e.eyeS * (spec.eyeScale || 1), ry = 25 * e.eyeS * (spec.eyeScale || 1);
        Y.g.setAttribute('transform', `translate(${Y.s * 42 + S.face * 10},4)`);
        set(Y.cl, { rx, ry }); set(Y.white, { rx, ry }); set(Y.out, { rx, ry });
        const px = clamp(e.lookX + S.face * 0.5, -1.2, 1.2) * 9, py = e.lookY * 10, pr2 = 12 * e.pup;
        set(Y.pupil, { cx: px, cy: py, r: pr2 });
        set(Y.hi, { cx: px - pr2 * 0.35, cy: py - pr2 * 0.4, r: Math.max(2, pr2 * 0.32) });
        const ly = -ry + 2 * ry * lid;
        set(Y.lidR, { x: -rx - 4, y: -ry - 6, width: 2 * rx + 8, height: Math.max(0, ly + ry + 6) });
        set(Y.lidL, { d: `M ${-rx},${ly} Q 0,${ly + 4 * (1 - lid)} ${rx},${ly}` });
        const hp = e.happy, shv = clamp((lid - 0.82) / 0.16);
        const vis = (1 - hp) * (1 - shv);
        Y.inner.setAttribute('opacity', vis); Y.out.setAttribute('opacity', vis); Y.lidL.setAttribute('opacity', lid > 0.12 ? vis : 0);
        Y.happy.setAttribute('opacity', hp); Y.shut.setAttribute('opacity', shv * (1 - hp));
        if (spec.lashes) {
          const top = Math.max(-ry, ly - 1), o2 = Y.s;   // outer side of this eye
          const ang = (a) => [Math.cos(a) * rx, Math.sin(a) * ry];
          const [ax, ay] = ang(Math.PI * 1.05), [bx2, by2] = ang(Math.PI * 1.95);
          Y.liner.setAttribute('d', lid > 0.12 ? `M ${-rx - 2},${ly} Q 0,${ly + 4 * (1 - lid)} ${rx + 2},${ly}` : `M ${ax - 2},${ay} A ${rx} ${ry} 0 0 1 ${bx2 + 2},${by2}`);
          const ox = o2 * rx, base = lid > 0.12 ? ly : -ry * 0.35;
          Y.lash.setAttribute('d', `M ${ox * 0.92},${base - 2} l ${o2 * 13},${-10} M ${ox * 0.74},${base - 9} l ${o2 * 10},${-13} M ${ox * 0.5},${Math.min(top, base) - 6} l ${o2 * 5},${-13}`);
          const lv = (1 - hp) * (1 - shv * 0.4);
          Y.liner.setAttribute('opacity', lv); Y.lash.setAttribute('opacity', (1 - hp));
        }
        const tr = e.tear;
        if (tr > 0.01) {
          const drip = ((S.t * 0.9 + (Y.s > 0 ? 0.5 : 0)) % 1);
          const y0 = 22, y1 = 22 + 60 * tr;
          Y.tear.setAttribute('d', `M -6,${y0} Q -10,${(y0 + y1) / 2} -4,${y1} Q 4,${y1 + 10} 8,${y1} Q 8,${(y0 + y1) / 2} 4,${y0} Z M -2,${y1 + 14 + drip * 40} m -7,0 a 7,9 0 1 0 14,0 a 7,9 0 1 0 -14,0`);
          Y.tear.setAttribute('opacity', clamp(tr * 1.5));
        } else Y.tear.setAttribute('opacity', 0);
      });
      brows.forEach((B, i) => {
        const s = i ? 1 : -1;
        const q = e.quirk * (i ? -1 : 0.3);
        const oy = -46 + e.browY + e.browIn * 0.25 + q, iy = -46 + e.browY - e.browIn + q;
        const ox = s * 70 + S.face * 10, ix = s * 20 + S.face * 10;
        B.setAttribute('d', `M ${ox},${oy} Q ${(ox + ix) / 2},${Math.min(oy, iy) - 9} ${ix},${iy}`);
      });
      const o = clamp(e.mo + S.talk * 0.6, 0, 1.2), w = e.mw + S.talk * 5;
      const m = mouthPath(w, o, e.mc);
      mouthG.setAttribute('transform', `translate(${S.face * 10},62)`);
      mcp.setAttribute('d', m.d);
      const open = clamp(o * 6);
      set(mouth, { d: m.d, opacity: open });
      set(mouthOut, { d: m.d, opacity: open });
      set(teeth, { x: -w, y: Math.min(m.cy, m.up) - 4, width: 2 * w, height: 16 + o * 10, opacity: open * clamp(e.teeth) });
      set(tongue, { cx: 0, cy: m.lo * 0.55, rx: w * 0.55, ry: 10 + o * 14, opacity: open * (1 - clamp(e.teeth) * 0.6) });
      set(mouthLine, { d: `M ${-w},${m.cy} Q 0,${(m.up + m.lo) / 2} ${w},${m.cy}`, opacity: 1 - open, stroke: spec.lips || ink, 'stroke-width': spec.lips ? 8 : 6 });
      if (lipHi) set(lipHi, { d: `M ${-w * 0.45},${(m.up + m.lo) / 2 + 7} Q 0,${(m.up + m.lo) / 2 + 13} ${w * 0.45},${(m.up + m.lo) / 2 + 7}`, opacity: (1 - open) * 0.55 });
      set(sweat, { transform: `translate(100,${-58 + e.sweat * 8})`, opacity: e.sweat });
      lines.setAttribute('opacity', e.lines);
    }
    function headWorld(hx = 0, hy = 0) {
      const a = ((S.rot + S.lean) * Math.PI) / 180;
      const ux = hx, uy = (-405 + S.headDY + hy) * S.breathe;
      return [S.x + S.sc * (ux * Math.cos(a) - uy * Math.sin(a)), S.y + S.sc * (ux * Math.sin(a) + uy * Math.cos(a))];
    }
    return { root, update, headWorld, S, spec };
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
  }

  window.R = { person, POSE, XP, X, EXPR0, shade };
})();
