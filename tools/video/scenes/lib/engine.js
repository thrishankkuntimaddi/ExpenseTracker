// Story-scene engine: easing, keyframes, SVG helpers, hand-drawn "boil", the person rig, speech bubbles and chips.
// Classic script (file:// pages can't import modules). Everything hangs off window.K.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#2A2220';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const E = {
    lin: (x) => x,
    in: (x) => x * x * x,
    out: (x) => 1 - Math.pow(1 - x, 3),
    io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    sine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
    back: (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    el: (x) => (x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3.2) + 1),
    snap: (x) => 1 - Math.pow(1 - x, 5),
    hold: (x) => (x < 1 ? 0 : 1),
  };
  function lerp(a, b, p) {
    if (typeof a === 'number') return a + (b - a) * p;
    if (typeof a === 'string' || a == null) return p < 1 ? a : b;
    if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], p));
    const o = {};
    for (const k in a) o[k] = k in b ? lerp(a[k], b[k], p) : a[k];
    for (const k in b) if (!(k in a)) o[k] = b[k];
    return o;
  }
  // frames: [[t, value, easeIntoThisFrame?], ...]
  function key(t, fr) {
    if (t <= fr[0][0]) return fr[0][1];
    for (let i = 1; i < fr.length; i++) {
      if (t < fr[i][0]) {
        const a = fr[i - 1], b = fr[i];
        return lerp(a[1], b[1], (b[2] || E.io)((t - a[0]) / (b[0] - a[0])));
      }
    }
    return fr[fr.length - 1][1];
  }
  const ramp = (t, a, b, ease = E.io) => ease(clamp((t - a) / (b - a)));
  const win = (t, a, b, fi = 0.25, fo = 0.25) => Math.min(ramp(t, a, a + fi, E.out), 1 - ramp(t, b - fo, b, E.in));
  // deterministic pseudo-noise
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };

  function el(tag, attrs = {}, parent) {
    const n = document.createElementNS(NS, tag);
    set(n, attrs);
    if (parent) parent.appendChild(n);
    return n;
  }
  function set(n, attrs) {
    for (const k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    return n;
  }
  const P = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

  // ─── paper + boil ───────────────────────────────────────────────
  function defs(svg) {
    const d = el('defs', {}, svg);
    for (const [id, sc, fq] of [['boil', 1.8, 0.022], ['boilS', 0.9, 0.03]]) {
      const f = el('filter', { id, x: '-10%', y: '-10%', width: '120%', height: '120%' }, d);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: fq, numOctaves: 2, seed: 1, result: 'n', class: 'boilnoise' }, f);
      el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: sc, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
    }
    const g = el('filter', { id: 'grain', x: 0, y: 0, width: '100%', height: '100%' }, d);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.85, numOctaves: 3, seed: 7 }, g);
    el('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0.55 -0.18' }, g);
    const fib = el('filter', { id: 'fibre', x: 0, y: 0, width: '100%', height: '100%' }, d);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.012 0.06', numOctaves: 2, seed: 3 }, fib);
    el('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.35 -0.12' }, fib);
    const sh = el('filter', { id: 'soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, d);
    el('feGaussianBlur', { stdDeviation: 14 }, sh);
    const vg = el('radialGradient', { id: 'vig', cx: '50%', cy: '45%', r: '75%' }, d);
    el('stop', { offset: '55%', 'stop-color': '#000', 'stop-opacity': 0 }, vg);
    el('stop', { offset: '100%', 'stop-color': '#1a0f08', 'stop-opacity': 0.38 }, vg);
    return d;
  }
  let boilNodes = null;
  function boil(t, fps = 8) {
    boilNodes = boilNodes || document.querySelectorAll('.boilnoise');
    const s = 1 + (Math.floor(t * fps) % 4);
    boilNodes.forEach((n) => n.setAttribute('seed', s));
  }

  // ─── camera ─────────────────────────────────────────────────────
  function camera(g, W, H) {
    const c = { x: W / 2, y: H / 2, z: 1, r: 0 };
    c.apply = (s) => {
      Object.assign(c, s);
      g.setAttribute('transform', `translate(${W / 2},${H / 2}) rotate(${c.r}) scale(${c.z}) translate(${-c.x},${-c.y})`);
    };
    c.toScreen = (x, y) => {
      const a = (c.r * Math.PI) / 180, dx = (x - c.x) * c.z, dy = (y - c.y) * c.z;
      return [W / 2 + dx * Math.cos(a) - dy * Math.sin(a), H / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
    };
    return c;
  }

  // ─── the person rig ─────────────────────────────────────────────
  // Local coords: hips at (0,0), shoulders y=-255, head centre y=-405. Upper body leans around the hips.
  const EXPR0 = { browY: 0, browIn: 0, lid: 0.08, eyeS: 1, pup: 1, lookX: 0, lookY: 0, mw: 24, mo: 0, mc: 0.4,
    blush: 0, sweat: 0, spike: 0, lines: 0, happy: 0 };
  const X = (p) => Object.assign({}, EXPR0, p);

  function person(parent, spec) {
    const id = spec.id;
    const skin = spec.skin, ink = INK;
    const root = el('g', {}, parent);
    const legs = el('g', {}, root);
    const upper = el('g', {}, root);
    // legs (seated, facing camera)
    const legParts = [-1, 1].map((s) => {
      const g = el('g', {}, legs);
      const shin = el('path', { fill: spec.bottom, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
      const knee = el('path', { fill: spec.bottom, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
      const crease = el('path', { fill: 'none', stroke: ink, 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.55 }, g);
      const foot = el('g', {}, g);
      el('ellipse', { cx: 0, cy: 0, rx: 54, ry: 17, fill: spec.shoe || '#5A3B2C', stroke: ink, 'stroke-width': 5 }, foot);
      el('path', { d: 'M -20,-6 Q 0,-26 20,-6', fill: 'none', stroke: spec.shoeStrap || '#2E5E8C', 'stroke-width': 11, 'stroke-linecap': 'round' }, foot);
      el('ellipse', { cx: 0, cy: -14, rx: 26, ry: 14, fill: skin, stroke: ink, 'stroke-width': 4.5 }, foot);
      return { s, shin, knee, crease, foot };
    });
    // upper body
    const hood = el('path', { fill: spec.topDark || spec.top, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, upper);
    const torso = el('path', { fill: spec.top, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, upper);
    const torsoDet = el('g', { fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, upper);
    el('path', { d: 'M -78,-70 Q 0,-58 78,-70 L 70,-20 Q 0,-8 -70,-20 Z', fill: spec.topDark || spec.top, opacity: 0.9 }, torsoDet);
    el('path', { d: 'M -22,-262 L -26,-190 M 22,-262 L 26,-190' }, torsoDet);
    el('circle', { cx: -26, cy: -186, r: 5, fill: '#f4efe6' }, torsoDet);
    el('circle', { cx: 26, cy: -186, r: 5, fill: '#f4efe6' }, torsoDet);
    const head = el('g', {}, upper);
    const armG = el('g', {}, upper);
    const arms = [-1, 1].map(() => ({
      o: el('path', { fill: 'none', stroke: ink, 'stroke-width': 60, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armG),
      i: el('path', { fill: 'none', stroke: spec.top, 'stroke-width': 48, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armG),
      cuff: el('circle', { r: 22, fill: spec.topDark || spec.top, stroke: ink, 'stroke-width': 5 }, armG),
    }));
    const phone = el('g', {}, upper);
    el('rect', { x: -42, y: -74, width: 84, height: 148, rx: 14, fill: '#26262C', stroke: ink, 'stroke-width': 5 }, phone);
    const screen = el('rect', { x: -34, y: -64, width: 68, height: 126, rx: 8, fill: '#8FD0FF' }, phone);
    const glow = el('ellipse', { cx: 0, cy: -150, rx: 120, ry: 90, fill: '#BFE6FF', opacity: 0.0, filter: 'url(#soft)' }, phone);
    const hands = [-1, 1].map(() => el('circle', { r: 27, fill: skin, stroke: ink, 'stroke-width': 5.5 }, upper));

    // head
    el('circle', { cx: -110, cy: 8, r: 22, fill: skin, stroke: ink, 'stroke-width': 5.5 }, head);
    el('circle', { cx: 110, cy: 8, r: 22, fill: skin, stroke: ink, 'stroke-width': 5.5 }, head);
    el('circle', { cx: 0, cy: 0, r: 112, fill: skin, stroke: ink, 'stroke-width': 6.5 }, head);
    const blushL = el('ellipse', { cx: -66, cy: 40, rx: 20, ry: 11, fill: '#E7637A' }, head);
    const blushR = el('ellipse', { cx: 66, cy: 40, rx: 20, ry: 11, fill: '#E7637A' }, head);
    const hair = el('path', { fill: spec.hair, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, head);
    const eyes = [-1, 1].map((s) => {
      const g = el('g', {}, head);
      const cp = el('clipPath', { id: `${id}-eye${s}` }, g);
      const cl = el('ellipse', { cx: 0, cy: 0 }, cp);
      const inner = el('g', { 'clip-path': `url(#${id}-eye${s})` }, g);
      const white = el('ellipse', { cx: 0, cy: 0, fill: '#FFFDF8' }, inner);
      const pupil = el('circle', { fill: '#1E1714' }, inner);
      const hi = el('circle', { fill: '#FFFFFF' }, inner);
      const lidR = el('rect', { fill: skin }, inner);
      const lidL = el('path', { fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      const out = el('ellipse', { fill: 'none', stroke: ink, 'stroke-width': 5 }, g);
      const happy = el('path', { fill: 'none', stroke: ink, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      const shut = el('path', { d: 'M -19,2 Q 0,13 19,2', fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      return { s, g, cl, white, pupil, hi, lidR, lidL, out, happy, shut };
    });
    const brows = [-1, 1].map(() => el('path', { fill: 'none', stroke: spec.brow || ink, 'stroke-width': 10, 'stroke-linecap': 'round' }, head));
    el('path', { d: 'M -7,22 Q 0,34 9,25', fill: 'none', stroke: ink, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, head);
    if (spec.moustache) el('path', { d: 'M -40,40 Q -20,26 0,36 Q 20,26 40,40 Q 20,48 0,42 Q -20,48 -40,40 Z', fill: spec.hair, stroke: ink, 'stroke-width': 4 }, head);
    const mclip = el('clipPath', { id: `${id}-m` }, head);
    const mcp = el('path', {}, mclip);
    const mouth = el('path', { stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, head);
    const tongue = el('ellipse', { fill: '#D9616B', 'clip-path': `url(#${id}-m)` }, head);
    const mouthLine = el('path', { fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);
    const sweat = el('path', { d: 'M 0,-26 Q 16,0 0,10 Q -16,0 0,-26 Z', fill: '#A9DCF5', stroke: ink, 'stroke-width': 4 }, head);
    const lines = el('path', { fill: 'none', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);

    const HAIR = spec.hairPath || ((sp) => {
      const k = 1 + sp * 0.9;
      const tuft = (x, y, h) => `L ${x},${y - h * k}`;
      return `M -116,6 C -128,-96 -60,-150 8,-146 C 84,-146 132,-92 118,4 C 110,-28 100,-52 84,-60 ${tuft(72, -34, 22)} L 58,-66 ${tuft(36, -44, 26)} L 16,-76 ${tuft(-6, -50, 24)} L -28,-74 ${tuft(-48, -42, 22)} L -70,-66 ${tuft(-92, -30, 18)} Z`;
    });

    function mouthPath(w, o, c) {
      const cy = -c * 14, up = -c * 4 - o * 8, lo = c * 22 + o * 74 + 2;
      return { d: `M ${-w},${cy} Q 0,${up} ${w},${cy} Q 0,${lo} ${-w},${cy} Z`, lo, cy, up };
    }

    const S = { x: 0, y: 0, sc: 1, lean: 0, slump: 0, headTilt: 0, headDY: 0, breathe: 1,
      arms: null, phone: { on: 1, x: 0, y: -150, r: 0, glow: 0, shake: 0 }, expr: X({}), talk: 0, blink: 0 };

    function update(st) {
      Object.assign(S, st);
      const e = S.expr;
      root.setAttribute('transform', `translate(${S.x},${S.y}) rotate(${S.rot || 0}) scale(${S.sc})`);
      upper.setAttribute('transform', `rotate(${S.lean}) translate(0,${S.slump}) scale(1,${S.breathe})`);
      // legs
      legParts.forEach((L) => {
        const x = L.s * 56;
        L.knee.setAttribute('d', `M ${x - 50},-10 Q ${x - 56},52 ${x - 36},64 L ${x + 36},64 Q ${x + 56},52 ${x + 50},-10 Z`);
        L.shin.setAttribute('d', `M ${x - 42},44 L ${x - 38},276 L ${x + 38},276 L ${x + 42},44 Z`);
        L.crease.setAttribute('d', `M ${x - 20},86 Q ${x},96 ${x + 18},86 M ${x - 16},220 Q ${x - 2},228 ${x + 14},220`);
        L.foot.setAttribute('transform', `translate(${x + L.s * 8},${294})`);
      });
      const a = S.arms;
      hood.setAttribute('d', 'M -96,-262 Q -120,-330 -60,-352 L 60,-352 Q 120,-330 96,-262 Z');
      torso.setAttribute('d', 'M -122,0 Q -132,-6 -134,-40 L -142,-222 Q -138,-268 -84,-276 Q 0,-250 84,-276 Q 138,-268 142,-222 L 134,-40 Q 132,-6 122,0 Z');
      arms.forEach((A, i) => {
        const s = i ? a.r : a.l;
        const sh = s.s, e2 = s.e, h = s.h;
        const cx = 2 * e2[0] - (sh[0] + h[0]) / 2, cy = 2 * e2[1] - (sh[1] + h[1]) / 2;
        const d = `M ${sh[0]},${sh[1]} Q ${cx},${cy} ${h[0]},${h[1]}`;
        A.o.setAttribute('d', d); A.i.setAttribute('d', d);
        const dx = h[0] - cx, dy = h[1] - cy, m = Math.hypot(dx, dy) || 1;
        set(A.cuff, { cx: h[0] - (dx / m) * 18, cy: h[1] - (dy / m) * 18 });
        set(hands[i], { cx: h[0], cy: h[1] });
      });
      const ph = S.phone;
      const jx = ph.shake ? (noise(ph.t * 60) - 0.5) * 14 * ph.shake : 0;
      phone.setAttribute('transform', `translate(${ph.x + jx},${ph.y}) rotate(${ph.r}) scale(${ph.s ?? 1})`);
      phone.setAttribute('opacity', ph.on);
      glow.setAttribute('opacity', ph.glow * 0.22);
      screen.setAttribute('fill', ph.alert ? '#FFD9D2' : '#8FD0FF');
      // head
      head.setAttribute('transform', `translate(0,${-405 + S.headDY}) rotate(${S.headTilt})`);
      hair.setAttribute('d', HAIR(e.spike));
      set(blushL, { opacity: e.blush * 0.55 }); set(blushR, { opacity: e.blush * 0.55 });
      const lid = clamp(Math.max(e.lid, S.blink));
      eyes.forEach((Y) => {
        const rx = 21 * e.eyeS, ry = 25 * e.eyeS;
        Y.g.setAttribute('transform', `translate(${Y.s * 42},4)`);
        set(Y.cl, { rx, ry }); set(Y.white, { rx, ry }); set(Y.out, { rx, ry });
        const px = e.lookX * 9, py = e.lookY * 10, pr = 12 * e.pup;
        set(Y.pupil, { cx: px, cy: py, r: pr });
        set(Y.hi, { cx: px - pr * 0.35, cy: py - pr * 0.4, r: Math.max(2, pr * 0.32) });
        const ly = -ry + 2 * ry * lid;
        set(Y.lidR, { x: -rx - 4, y: -ry - 6, width: 2 * rx + 8, height: Math.max(0, ly + ry + 6) });
        set(Y.lidL, { d: `M ${-rx},${ly} Q 0,${ly + 4 * (1 - lid)} ${rx},${ly}`, opacity: lid > 0.12 ? 1 : 0 });
        const hp = e.happy;
        const sh = clamp((lid - 0.82) / 0.16);
        const vis = (1 - hp) * (1 - sh);
        Y.white.parentNode.setAttribute('opacity', vis); Y.out.setAttribute('opacity', vis); Y.lidL.setAttribute('opacity', lid > 0.12 ? vis : 0);
        Y.shut.setAttribute('opacity', sh * (1 - hp));
        set(Y.happy, { d: `M -18,6 Q 0,-16 18,6`, opacity: hp });
      });
      brows.forEach((B, i) => {
        const s = i ? 1 : -1;
        const oy = -44 + e.browY + e.browIn * 0.25, iy = -44 + e.browY - e.browIn;
        const ox = s * 70, ix = s * 20;
        B.setAttribute('d', `M ${ox},${oy} Q ${(ox + ix) / 2},${Math.min(oy, iy) - 9} ${ix},${iy}`);
      });
      const o = clamp(e.mo + S.talk * 0.62, 0, 1.2), w = e.mw + S.talk * 5;
      const m = mouthPath(w, o, e.mc);
      mcp.setAttribute('d', m.d);
      const open = clamp(o * 6);
      set(mouth, { d: m.d, fill: '#5B1F24', opacity: open, transform: 'translate(0,60)' });
      mclip.setAttribute('transform', 'translate(0,60)');
      set(tongue, { cx: 0, cy: 60 + m.lo * 0.55, rx: w * 0.55, ry: 10 + o * 14, opacity: open });
      set(mouthLine, { d: `M ${-w},${m.cy} Q 0,${(m.up + m.lo) / 2} ${w},${m.cy}`, transform: 'translate(0,60)', opacity: 1 - open });
      set(sweat, { transform: `translate(100,${-58 + (1 - e.sweat) * -10 + e.sweat * 8})`, opacity: e.sweat });
      const j = e.lines;
      set(lines, { d: `M 128,-96 L 158,-128 M 140,-54 L 182,-62 M 96,-130 L 106,-170 M -128,-96 L -158,-128 M -140,-54 L -182,-62`, opacity: j });
    }
    // world position of a point given in head coords (for bubble tails)
    function headWorld(hx = 0, hy = 0) {
      const a = (((S.rot || 0) + S.lean) * Math.PI) / 180;
      const ux = hx, uy = (-405 + S.headDY + hy + S.slump) * S.breathe;
      return [S.x + S.sc * (ux * Math.cos(a) - uy * Math.sin(a)), S.y + S.sc * (ux * Math.sin(a) + uy * Math.cos(a))];
    }
    return { root, update, headWorld, S };
  }

  // arm poses (upper-body coords). s = shoulder, e = elbow, h = hand
  const POSE = {
    phone: { l: { s: [-108, -232], e: [-150, -100], h: [-40, -136] }, r: { s: [108, -232], e: [150, -100], h: [40, -136] } },
    phoneUp: { l: { s: [-108, -232], e: [-150, -120], h: [-40, -186] }, r: { s: [108, -232], e: [150, -120], h: [40, -186] } },
    throwUp: { l: { s: [-108, -232], e: [-230, -330], h: [-250, -470] }, r: { s: [108, -232], e: [230, -330], h: [250, -480] } },
    scratch: { l: { s: [-108, -232], e: [-150, -90], h: [-60, -60] }, r: { s: [108, -232], e: [230, -380], h: [100, -510] } },
    limp: { l: { s: [-108, -232], e: [-150, -110], h: [-130, 10] }, r: { s: [108, -232], e: [150, -110], h: [130, 10] } },
  };

  // ─── speech bubble (screen space) ──────────────────────────────
  // words: [{w, t, hl}] word reveal times; lines broken with {br:true}
  function bubble(parent, opt) {
    const g = el('g', { filter: 'url(#boilS)' }, parent);
    const body = el('path', { fill: '#FFFDF8', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, g);
    const txt = el('text', { 'font-family': 'Baloo', 'font-weight': 800, 'font-size': opt.size || 64, fill: '#1F1A17', 'text-anchor': 'middle' }, g);
    const lines = [[]];
    opt.words.forEach((w) => (w.br ? lines.push([]) : lines[lines.length - 1].push(w)));
    const lh = (opt.size || 64) * 1.12;
    const spans = [];
    lines.forEach((ln, li) => {
      const t = el('tspan', { x: 0, y: li * lh }, txt);
      ln.forEach((w, wi) => {
        const s = el('tspan', { fill: w.hl || '#1F1A17', text: (wi ? ' ' : '') + w.w }, t);
        spans.push({ s, t: w.t });
      });
    });
    const bb = txt.getBBox();
    const pad = 40, bw = bb.width + pad * 2, bh = bb.height + pad * 1.3;
    const ox = bb.x - pad, oy = bb.y - pad * 0.65;
    function shape(tx, ty) {
      const r = 46, x0 = ox, y0 = oy, x1 = ox + bw, y1 = oy + bh;
      const bx = clamp(tx, x0 + 70, x1 - 70);
      return `M ${x0 + r},${y0} L ${x1 - r},${y0} Q ${x1},${y0} ${x1},${y0 + r} L ${x1},${y1 - r} Q ${x1},${y1} ${x1 - r},${y1}
        L ${bx + 30},${y1} L ${tx},${ty} L ${bx - 34},${y1} L ${x0 + r},${y1} Q ${x0},${y1} ${x0},${y1 - r} L ${x0},${y0 + r} Q ${x0},${y0} ${x0 + r},${y0} Z`;
    }
    return {
      w: bw, h: bh,
      update(t, cx, cy, tail, show, tilt = -1.5) {
        const p = show;
        g.setAttribute('opacity', clamp(p * 1.6));
        const sc = 0.6 + 0.4 * p;
        g.setAttribute('transform', `translate(${cx},${cy}) rotate(${tilt}) scale(${sc})`);
        const tx = (tail[0] - cx) / sc, ty = Math.min((tail[1] - cy) / sc, oy + bh + 130);
        body.setAttribute('d', shape(tx, Math.max(ty, oy + bh + 30)));
        spans.forEach(({ s, t: wt }) => s.setAttribute('opacity', clamp((t - wt) / 0.09)));
      },
    };
  }

  // ─── chips (screen space) ──────────────────────────────────────
  function chip(parent, opt) {
    const g = el('g', {}, parent);
    const bg = el('rect', { rx: 30, fill: opt.bg || 'rgba(26,22,20,0.86)', stroke: opt.stroke || 'none', 'stroke-width': 4 }, g);
    const tx = el('text', { 'font-family': 'Baloo', 'font-weight': 700, 'font-size': opt.size || 34, 'letter-spacing': 3, fill: opt.fg || '#F6F0E6', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
    const setText = (s) => {
      tx.textContent = s;
      const b = tx.getBBox();
      set(bg, { x: -b.width / 2 - 28, y: -30, width: b.width + 56, height: 60 });
    };
    setText(opt.text);
    return {
      setText,
      update(x, y, show, sc = 1) {
        g.setAttribute('opacity', clamp(show));
        g.setAttribute('transform', `translate(${x},${y + (1 - show) * -18}) scale(${sc})`);
      },
    };
  }

  window.K = { E, key, lerp, ramp, win, clamp, noise, hash, el, set, P, defs, boil, camera, person, X, POSE, bubble, chip, INK };
})();
