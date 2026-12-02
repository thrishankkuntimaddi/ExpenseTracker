// Story engine — shared helpers: easing, keyframes, SVG, paper look, camera, bubbles, chips. Classic script → window.L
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
    back: (x) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    snap: (x) => 1 - Math.pow(1 - x, 5),
    hold: (x) => (x < 1 ? 0 : 1),
  };
  function lerp(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * p;
    if (a == null || typeof a !== 'object') return p < 0.5 ? a : b;
    if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], p));
    const o = {};
    for (const k in a) o[k] = k in b ? lerp(a[k], b[k], p) : a[k];
    for (const k in b) if (!(k in a)) o[k] = b[k];
    return o;
  }
  function key(t, fr) {
    if (!fr.length) return undefined;
    if (t <= fr[0][0]) return fr[0][1];
    for (let i = 1; i < fr.length; i++) {
      if (t < fr[i][0]) {
        const a = fr[i - 1], b = fr[i];
        const span = b[0] - a[0];
        return span <= 0 ? b[1] : lerp(a[1], b[1], (b[2] || E.io)((t - a[0]) / span));
      }
    }
    return fr[fr.length - 1][1];
  }
  const ramp = (t, a, b, ease = E.io) => ease(clamp((t - a) / (b - a)));
  const win = (t, a, b, fi = 0.25, fo = 0.25) => Math.min(ramp(t, a, a + fi, E.out), 1 - ramp(t, b - fo, b, E.in));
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
      const v = attrs[k];
      if (k === 'text') n.textContent = v;
      else if (v === null || v === undefined) n.removeAttribute(k);
      else n.setAttribute(k, v);
    }
    return n;
  }
  const S = (w = 6) => ({ stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });

  // ─── paper look (bright) ─────────────────────────────────────────
  function defs(svg) {
    const d = el('defs', {}, svg);
    for (const [id, sc, fq] of [['boil', 1.7, 0.022], ['boilS', 0.9, 0.03]]) {
      const f = el('filter', { id, x: '-10%', y: '-10%', width: '120%', height: '120%' }, d);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: fq, numOctaves: 2, seed: 1, result: 'n', class: 'boilnoise' }, f);
      el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: sc, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
    }
    const g = el('filter', { id: 'grain', x: 0, y: 0, width: '100%', height: '100%' }, d);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.85, numOctaves: 3, seed: 7 }, g);
    el('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0.45 -0.2' }, g);
    const sh = el('filter', { id: 'soft', x: '-30%', y: '-30%', width: '160%', height: '160%' }, d);
    el('feGaussianBlur', { stdDeviation: 18 }, sh);
    const sh2 = el('filter', { id: 'shadow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, d);
    el('feDropShadow', { dx: 0, dy: 10, stdDeviation: 14, 'flood-color': '#2A2220', 'flood-opacity': 0.22 }, sh2);
    // flashback: warm sepia, lifted
    const fb = el('filter', { id: 'sepia' }, d);
    el('feColorMatrix', { type: 'saturate', values: 0.42, result: 's' }, fb);
    el('feColorMatrix', { in: 's', type: 'matrix', values: '1.06 0 0 0 0.05  0 0.97 0 0 0.035  0 0 0.80 0 0.0  0 0 0 1 0' }, fb);
    const vg = el('radialGradient', { id: 'vig', cx: '50%', cy: '45%', r: '80%' }, d);
    el('stop', { offset: '62%', 'stop-color': '#000', 'stop-opacity': 0 }, vg);
    el('stop', { offset: '100%', 'stop-color': '#3a2412', 'stop-opacity': 0.16 }, vg);
    const fbv = el('radialGradient', { id: 'fbvig', cx: '50%', cy: '50%', r: '70%' }, d);
    el('stop', { offset: '55%', 'stop-color': '#F3E2C0', 'stop-opacity': 0 }, fbv);
    el('stop', { offset: '100%', 'stop-color': '#B98A52', 'stop-opacity': 0.55 }, fbv);
    return d;
  }
  let boilNodes = null;
  function boil(t, fps = 8) {
    boilNodes = boilNodes || document.querySelectorAll('.boilnoise');
    const s = 1 + (Math.floor(t * fps) % 4);
    boilNodes.forEach((n) => n.setAttribute('seed', s));
  }

  function camera(g, W, H) {
    const c = { x: W / 2, y: H / 2, z: 1, r: 0 };
    c.apply = (s) => {
      Object.assign(c, s);
      g.setAttribute('transform', `translate(${W / 2},${H / 2}) rotate(${c.r || 0}) scale(${c.z}) translate(${-c.x},${-c.y})`);
    };
    c.toScreen = (x, y) => {
      const a = ((c.r || 0) * Math.PI) / 180, dx = (x - c.x) * c.z, dy = (y - c.y) * c.z;
      return [W / 2 + dx * Math.cos(a) - dy * Math.sin(a), H / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
    };
    return c;
  }

  // ─── text helpers ───────────────────────────────────────────────
  // "*word*" marks a highlighted word; returns [{w, hl}]
  function tokens(str) {
    return str.split(/\s+/).filter(Boolean).map((w) => {
      const hl = /^\*.*\*[.,!?…]*$/.test(w);
      return { w: w.replace(/\*/g, ''), hl };
    });
  }
  function wrap(toks, maxChars) {
    const lines = [[]];
    let n = 0;
    toks.forEach((tk) => {
      if (n && n + tk.w.length + 1 > maxChars) { lines.push([]); n = 0; }
      lines[lines.length - 1].push(tk); n += tk.w.length + 1;
    });
    return lines;
  }

  // ─── speech / thought bubble ────────────────────────────────────
  function bubble(parent, opt) {
    const kind = opt.kind || 'say';
    const g = el('g', { filter: 'url(#boilS)' }, parent);
    const body = el('path', { fill: kind === 'think' ? '#F4F8FF' : '#FFFDF8', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, g);
    const puffs = el('g', {}, g);
    const size = opt.size || (opt.text.length > 60 ? 50 : opt.text.length > 34 ? 56 : 62);
    const txt = el('text', { 'font-family': 'Baloo', 'font-weight': 800, 'font-size': size, fill: '#1F1A17', 'text-anchor': 'middle' }, g);
    const lines = wrap(tokens(opt.text), opt.maxChars || (size > 58 ? 17 : size > 52 ? 20 : 24));
    const lh = size * 1.1;
    const spans = [];
    const total = lines.reduce((s, l) => s + l.reduce((a, w) => a + w.w.length + 1, 0), 0);
    let acc = 0;
    lines.forEach((ln, li) => {
      const tl = el('tspan', { x: 0, y: li * lh }, txt);
      ln.forEach((w, wi) => {
        const s = el('tspan', { fill: w.hl ? (opt.hl || '#C2352B') : '#1F1A17', text: (wi ? ' ' : '') + w.w }, tl);
        spans.push({ s, f: acc / total }); acc += w.w.length + 1;
      });
    });
    const bb = txt.getBBox();
    const padX = 44, padY = 30;
    const bw = Math.max(bb.width + padX * 2, 220), bh = bb.height + padY * 2;
    const ox = -bw / 2, oy = bb.y - padY;
    if (kind === 'think') {
      // cloud: scalloped edge + trailing circles
      const n = Math.max(8, Math.round((bw + bh) / 70));
      let d = '';
      const cx = 0, cy = oy + bh / 2, rx = bw / 2 + 6, ry = bh / 2 + 6;
      for (let i = 0; i <= n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2;
        const r = i % 2 ? 1.16 : 1.0;
        const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
        d += (i ? (i % 2 ? ' Q ' : ' ') : 'M ') + x.toFixed(1) + ',' + y.toFixed(1);
      }
      body.setAttribute('d', d + ' Z');
    }
    const dots = kind === 'think' ? [0, 1, 2].map((i) => el('circle', { r: 16 - i * 4, fill: '#F4F8FF', stroke: INK, 'stroke-width': 5 }, puffs)) : [];
    function shape(tx, ty) {
      const r = 44, x0 = ox, y0 = oy, x1 = ox + bw, y1 = oy + bh;
      const bx = clamp(tx * 0.45, x0 + 70, x1 - 70);
      return `M ${x0 + r},${y0} L ${x1 - r},${y0} Q ${x1},${y0} ${x1},${y0 + r} L ${x1},${y1 - r} Q ${x1},${y1} ${x1 - r},${y1}
        L ${bx + 28},${y1} L ${tx},${ty} L ${bx - 30},${y1} L ${x0 + r},${y1} Q ${x0},${y1} ${x0},${y1 - r} L ${x0},${y0 + r} Q ${x0},${y0} ${x0 + r},${y0} Z`;
    }
    return {
      w: bw, h: bh, kind,
      // reveal: 0..1 progress of the words
      update(cx, cy, tail, show, reveal, tilt = 0, k = 1) {
        g.setAttribute('display', show > 0.001 ? 'inline' : 'none');
        if (show <= 0.001) return;
        g.setAttribute('opacity', clamp(show * 1.6));
        const sc = (0.55 + 0.45 * E.back(clamp(show))) * k;
        g.setAttribute('transform', `translate(${cx},${cy}) rotate(${tilt}) scale(${sc})`);
        const tx = (tail[0] - cx) / sc, ty = (tail[1] - cy) / sc;
        if (kind === 'say') body.setAttribute('d', shape(clamp(tx, -bw * 0.62, bw * 0.62), clamp(ty, oy + bh + 26, oy + bh + 140)));
        else dots.forEach((dt, i) => { const f = (i + 1) / 4; set(dt, { cx: f * clamp(tx, -bw / 2, bw / 2), cy: oy + bh + 20 + f * clamp(ty - oy - bh, 20, 170) }); });
        spans.forEach(({ s, f }) => s.setAttribute('opacity', clamp((reveal - f) * 8 + 0.0)));
      },
    };
  }

  function chip(parent, opt) {
    const g = el('g', {}, parent);
    const bg = el('rect', { rx: 30, fill: opt.bg || 'rgba(26,22,20,0.86)', stroke: opt.stroke || 'none', 'stroke-width': 4 }, g);
    const tx = el('text', { 'font-family': 'Baloo', 'font-weight': 700, 'font-size': opt.size || 32, 'letter-spacing': 3, fill: opt.fg || '#F6F0E6', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
    const setText = (s) => {
      if (tx.textContent === s) return;
      tx.textContent = s;
      const b = tx.getBBox();
      set(bg, { x: -b.width / 2 - 28, y: -30, width: b.width + 56, height: 60 });
    };
    setText(opt.text);
    return {
      g, setText,
      update(x, y, show, sc = 1) {
        g.setAttribute('display', show > 0.001 ? 'inline' : 'none');
        g.setAttribute('opacity', clamp(show));
        g.setAttribute('transform', `translate(${x},${y + (1 - show) * -16}) scale(${sc})`);
      },
    };
  }

  window.L = { NS, INK, E, lerp, key, ramp, win, clamp, hash, noise, el, set, S, defs, boil, camera, tokens, wrap, bubble, chip };
})();
