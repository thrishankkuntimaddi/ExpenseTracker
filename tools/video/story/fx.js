// Screen-space story overlays, the real-app segment and the countdown end card.
(function () {
  const { E, ramp, win, clamp, hash, noise, el, set, INK, chip, bubble } = L;
  let W = 1080, H = 1920, LAND = false;
  const U = 0.75;
  const setDims = (w, h) => { W = w; H = h; LAND = w > h; };
  const LX = (x) => W / 2 + (x - 540) * U;
  const LY = (y) => H / 2 + (y - 960) * U - 52;
  const ANCH = { sms: (f) => (f.y || 470) - 150, cards: () => 760, stamp: (f) => f.y || 1300, counter: (f) => f.y || 300, progress: (f) => f.y || 520,
    list: (f) => (f.y || 400) + 220, whatsapp: (f) => f.y || 960, calendar: (f) => f.y || 900, note: (f) => f.y || 600, money: () => 1000,
    text: (f) => f.y || 400, emoji: (f) => f.y || 600, bill: (f) => (f.y || 360) + 200 };
  const APPSHOTS = 'file:///Users/thrishankkuntimaddi/Documents/Content%20Videos/_work/appshots/';
  const ICON = 'file:///Users/thrishankkuntimaddi/Documents/LOST.DIR/ExpenseTracker/public/icon-512.png';
  const txt = (p, a) => el('text', Object.assign({ 'font-family': 'Baloo', 'font-weight': 800, fill: '#1F1A17' }, a), p);
  const rich = (node, s, hl = '#C2352B') => { node.innerHTML = ''; s.split(/(\*[^*]+\*)/).forEach((part) => { if (!part) return; const hlOn = part.startsWith('*'); el('tspan', { fill: hlOn ? hl : null, text: part.replace(/\*/g, '') }, node); }); };

  function make(ui, f, at, beatEnd, cues, sfx) {
    const t0 = at + (f.at || 0);
    const o = { t0, t1: f.dur ? t0 + f.dur : f.until === 'shot' ? 'shot' : null, upd: null };
    const go = el('g', {}, ui);
    const g = el('g', { display: 'none' }, go);
    const T1 = () => (typeof o.t1 === 'number' ? o.t1 : beatEnd());
    const shown = (tt, fi = 0.28, fo = 0.25) => win(tt, t0, T1(), fi, fo);

    if (f.type === 'sms') {
      const b = el('g', { filter: 'url(#boilS)' }, g);
      el('rect', { x: -450, y: -100, width: 900, height: 200, rx: 40, fill: '#FFFDF8', stroke: INK, 'stroke-width': 6, filter: 'url(#shadow)' }, b);
      el('circle', { cx: -360, cy: -16, r: 42, fill: f.color || '#2C5DA8', stroke: INK, 'stroke-width': 5 }, b);
      txt(b, { x: -360, y: -2, 'text-anchor': 'middle', 'font-size': 40, fill: '#fff', text: f.icon || '₹' });
      txt(b, { x: -296, y: -42, 'font-size': 28, 'font-weight': 700, fill: '#8A8076', text: f.title || 'BANK SMS · now' });
      (f.lines || []).forEach((ln, i) => rich(txt(b, { x: -296, y: 8 + i * 50, 'font-size': i ? 40 : 36, 'font-weight': i ? 800 : 700 }), ln));
      sfx(t0, 'buzz', 0.9); sfx(t0 + 0.06, 'ping', 0.9);
      o.upd = (tt) => { const p = shown(tt); set(b, { transform: `translate(540,${-150 + p * (f.y || 470)})`, opacity: clamp(p * 2) }); return p; };
    } else if (f.type === 'cards') {
      const pos = f.pos || [[250, 470, -8], [800, 430, 7], [190, 690, 5], [860, 650, -6], [270, 900, -4], [830, 880, 9], [540, 330, -3], [560, 1080, 4]];
      const cards = f.items.map(([a, bb], i) => {
        const c = el('g', { filter: 'url(#boilS)' }, g);
        let d = 'M -175,-52 L 175,-52 L 175,40';
        for (let k = 0; k <= 14; k++) d += ` L ${175 - k * 25},${k % 2 ? 54 : 40}`;
        el('path', { d: d + ' Z', fill: f.paper || '#FFFDF5', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, c);
        const lt = el('text', { x: -150, y: 10, 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 36, fill: '#2A2220', text: a }, c);
        const pt = txt(c, { x: 152, y: 12, 'text-anchor': 'end', 'font-size': 42, fill: f.color || '#C2352B', text: bb });
        const room = 300 - pt.getBBox().width - 14, lw = lt.getBBox().width;
        if (lw > room) lt.setAttribute('font-size', Math.max(20, Math.floor(36 * room / lw)));
        sfx(t0 + i * (f.stagger || 0.2) + 0.05, 'paper', 0.8, (i % 2 ? 0.5 : -0.5));
        return c;
      });
      o.upd = (tt) => {
        const out = ramp(tt, T1() - 0.4, T1(), E.in);
        cards.forEach((c, i) => {
          const s = t0 + i * (f.stagger || 0.2), p = ramp(tt, s, s + 0.38, E.back);
          const [x, y, r] = pos[i % pos.length];
          set(c, { opacity: clamp(p * 2) * (1 - out), transform: `translate(${x + (1 - p) * (540 - x) * 0.6},${y + Math.sin(tt * 2 + i) * 6 + (1 - p) * 160 - out * 120}) rotate(${r * p + (1 - p) * 40}) scale(${0.4 + 0.6 * p})` });
        });
        return 1;
      };
    } else if (f.type === 'stamp') {
      const s = el('g', {}, g);
      const tw = Math.max(300, f.text.length * 34 + 60);
      el('rect', { x: -tw / 2, y: -52, width: tw, height: 104, rx: 14, fill: 'rgba(255,253,248,0.85)', stroke: f.color || '#C2352B', 'stroke-width': 9 }, s);
      txt(s, { x: 0, y: 20, 'text-anchor': 'middle', 'font-size': 56, fill: f.color || '#C2352B', 'letter-spacing': 2, text: f.text });
      sfx(t0, 'stamp', 1);
      o.upd = (tt) => { const p = ramp(tt, t0, t0 + 0.15, E.snap), q = 1 - ramp(tt, T1() - 0.3, T1(), E.in); set(s, { opacity: p * q, transform: `translate(${f.x || 540},${f.y || 1300}) rotate(${f.rot ?? -8}) scale(${2.2 - 1.2 * p})` }); return p * q; };
    } else if (f.type === 'counter') {
      const ch = chip(g, { text: f.text, bg: f.bg || '#FFF4EE', fg: f.fg || '#C2352B', stroke: f.stroke || f.fg || '#C2352B', size: f.size || 34 });
      sfx(t0, 'tick', 0.8);
      o.upd = (tt) => { const p = shown(tt); ch.update(f.x || 540, f.y || 300, p, 1 + 0.06 * Math.max(0, 1 - Math.abs(tt - t0 - 0.1) / 0.15)); return p; };
    } else if (f.type === 'big') {
      const band = el('g', {}, g);
      el('rect', { x: -40, y: -130, width: W + 80, height: 260, fill: f.bg || '#1F1A17', opacity: 0.9 }, band);
      const t1n = txt(band, { x: W / 2, y: f.sub ? -6 : 24, 'text-anchor': 'middle', 'font-size': f.size || 78, fill: f.fg || '#F7D23E', 'letter-spacing': 3 });
      rich(t1n, f.text, '#FFFFFF');
      { const w0 = t1n.getBBox().width; if (w0 > 1000) t1n.setAttribute('font-size', Math.floor((f.size || 78) * 1000 / w0)); }
      if (f.sub) { const sn = txt(band, { x: W / 2, y: 70, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 44, fill: '#FFF6E0', text: f.sub }); const w1 = sn.getBBox().width; if (w1 > 1000) sn.setAttribute('font-size', Math.floor(44 * 1000 / w1)); }
      sfx(t0, 'whoosh', 0.7);
      o.upd = (tt) => { const p = shown(tt, 0.3, 0.3); set(band, { opacity: p, transform: `translate(0,${LAND ? H / 2 : (f.y || 960)}) scale(1,${0.4 + 0.6 * E.back(clamp(p))})` }); return p; };
    } else if (f.type === 'progress') {
      const card = el('g', { filter: 'url(#boilS)' }, g);
      el('rect', { x: -420, y: -110, width: 840, height: 220, rx: 36, fill: '#FFFDF8', stroke: INK, 'stroke-width': 6, filter: 'url(#shadow)' }, card);
      txt(card, { x: -370, y: -40, 'font-size': 40, text: f.label });
      const val = txt(card, { x: 370, y: -40, 'text-anchor': 'end', 'font-size': 40, fill: f.color || '#2E8B57' });
      el('rect', { x: -370, y: 4, width: 740, height: 54, rx: 27, fill: '#ECE5D8', stroke: INK, 'stroke-width': 5 }, card);
      const bar = el('rect', { x: -370, y: 4, height: 54, rx: 27, fill: f.color || '#2E8B57' }, card);
      const sub = txt(card, { x: -370, y: 96, 'font-size': 28, 'font-weight': 700, fill: '#8A8076', text: f.sub || '' });
      o.upd = (tt) => {
        const p = shown(tt);
        const v = (f.from ?? 0) + ((f.to ?? 1) - (f.from ?? 0)) * ramp(tt, t0 + 0.3, t0 + (f.fill || 1.6), E.io);
        set(bar, { width: Math.max(54, 740 * v) });
        val.textContent = f.fmt ? f.fmt(v) : Math.round(v * 100) + '%';
        set(card, { opacity: p, transform: `translate(540,${f.y || 520}) scale(${0.85 + 0.15 * p})` });
        return p;
      };
    } else if (f.type === 'list') {
      const card = el('g', { filter: 'url(#boilS)' }, g);
      const n = f.items.length, h = 120 + n * 70;
      el('rect', { x: -380, y: 0, width: 760, height: h, rx: 18, fill: f.paper || '#FFFDF5', stroke: INK, 'stroke-width': 6, filter: 'url(#shadow)' }, card);
      for (let i = 0; i < n + 1; i++) el('path', { d: `M -350,${110 + i * 70} L 350,${110 + i * 70}`, stroke: '#D8CDB8', 'stroke-width': 3 }, card);
      el('path', { d: `M -300,10 L -300,${h - 10}`, stroke: '#E8A0A0', 'stroke-width': 3 }, card);
      txt(card, { x: 0, y: 72, 'text-anchor': 'middle', 'font-size': 46, text: f.title || '' });
      const rows = f.items.map((it, i) => {
        const [label, amt, state] = Array.isArray(it) ? it : [it];
        const rg = el('g', {}, card);
        const box = el('rect', { x: -350, y: 120 + i * 70, width: 36, height: 36, rx: 6, fill: '#FFF', stroke: INK, 'stroke-width': 4 }, rg);
        const tick = el('path', { d: `M -344,${140 + i * 70} l 10,12 l 22,-26`, fill: 'none', stroke: '#2E8B57', 'stroke-width': 7, 'stroke-linecap': 'round' }, rg);
        const cross = el('path', { d: `M -346,${124 + i * 70} l 28,28 m 0,-28 l -28,28`, fill: 'none', stroke: '#C2352B', 'stroke-width': 6, 'stroke-linecap': 'round' }, rg);
        const lt = el('text', { x: -290, y: 150 + i * 70, 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 38, fill: '#2A2220', text: label }, rg);
        if (amt) txt(rg, { x: 350, y: 150 + i * 70, 'text-anchor': 'end', 'font-size': 38, fill: '#3B3330', text: amt });
        const strike = el('path', { d: `M -295,${138 + i * 70} L ${-290 + label.length * 17},${138 + i * 70}`, stroke: '#2A2220', 'stroke-width': 4 }, rg);
        return { rg, tick, cross, strike, state: state || '', i };
      });
      o.upd = (tt) => {
        const p = shown(tt);
        set(card, { opacity: p, transform: `translate(${f.x || 540},${(f.y || 400) + (1 - p) * 60}) rotate(${f.rot ?? -1.5}) scale(${f.scale || 1})` });
        rows.forEach((r) => {
          const ts = t0 + (f.tickFrom || 0.6) + r.i * (f.tickGap || 0.35);
          const k = ramp(tt, ts, ts + 0.15, E.out);
          r.tick.setAttribute('opacity', r.state.includes('tick') ? k : 0);
          r.cross.setAttribute('opacity', r.state.includes('cross') ? k : 0);
          r.strike.setAttribute('opacity', r.state.includes('strike') ? k : 0);
          r.rg.setAttribute('opacity', r.state.includes('miss') ? 1 - 0.6 * k : 1);
          if (!r.done && tt >= ts && r.state && cues._live) r.done = true;
        });
        return p;
      };
      rows.forEach((r) => { if (r.state) sfx(t0 + (f.tickFrom || 0.6) + r.i * (f.tickGap || 0.35), r.state.includes('cross') ? 'tick' : 'pen', 0.6); });
    } else if (f.type === 'whatsapp') {
      const ph = el('g', {}, g);
      el('rect', { x: -330, y: -560, width: 660, height: 1120, rx: 60, fill: '#1F1F24', stroke: INK, 'stroke-width': 6, filter: 'url(#shadow)' }, ph);
      el('rect', { x: -306, y: -536, width: 612, height: 1072, rx: 40, fill: '#ECE5DD' }, ph);
      el('rect', { x: -306, y: -536, width: 612, height: 120, rx: 40, fill: '#1F7A6C' }, ph);
      el('rect', { x: -306, y: -470, width: 612, height: 54, fill: '#1F7A6C' }, ph);
      txt(ph, { x: -240, y: -462, 'font-size': 36, fill: '#FFFFFF', text: f.title || 'Group' });
      txt(ph, { x: -240, y: -428, 'font-size': 24, 'font-weight': 600, fill: '#CDEBE5', text: f.subtitle || 'tap here for group info' });
      el('circle', { cx: -275, cy: -458, r: 26, fill: '#BFE3D9' }, ph);
      const wid = 'wa' + Math.floor(t0 * 1000);
      const wcp = el('clipPath', { id: wid }, ph);
      el('rect', { x: -306, y: -410, width: 612, height: 940 }, wcp);
      const box = el('g', { 'clip-path': `url(#${wid})` }, ph);
      const msgs = f.msgs.map(([who, text, me], i) => {
        const mg = el('g', {}, box);
        if (who === '~') {
          const tw = text.length * 15 + 60;
          el('rect', { x: -tw / 2, y: 0, width: tw, height: 50, rx: 14, fill: '#E1F2FB', stroke: '#BDB5AA', 'stroke-width': 2 }, mg);
          txt(mg, { x: 0, y: 34, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#5A6B78', text });
          return { mg, bh: 50, t: t0 + 0.4 + i * (f.gap || 0.9) };
        }
        const lines = L.wrap(L.tokens(text), 22);
        const bh = 40 + lines.length * 40 + (me ? 0 : 30);
        const bw = 470;
        const x = me ? 306 - 24 - bw : -306 + 24;
        el('rect', { x, y: 0, width: bw, height: bh, rx: 18, fill: me ? '#DCF8C6' : '#FFFFFF', stroke: '#BDB5AA', 'stroke-width': 2 }, mg);
        if (!me) txt(mg, { x: x + 20, y: 36, 'font-size': 26, fill: ['#C2352B', '#2C5DA8', '#8E5BA8', '#E67E22'][hash(who.length) * 4 | 0], text: who });
        lines.forEach((ln, li) => txt(mg, { x: x + 20, y: (me ? 46 : 74) + li * 40, 'font-size': 32, 'font-weight': 600, text: ln.map((w) => w.w).join(' ') }));
        return { mg, bh, t: t0 + 0.4 + i * (f.gap || 0.9) };
      });
      msgs.forEach((m) => sfx(m.t, 'pop', 0.7));
      o.upd = (tt) => {
        const p = shown(tt);
        set(ph, { opacity: p, transform: `translate(540,${(f.y || 960) + (1 - p) * 200}) scale(${f.scale || 1})` });
        let y = -390;
        const vis = msgs.filter((m) => tt >= m.t);
        const total = vis.reduce((s, m) => s + m.bh + 18, 0);
        let off = Math.max(0, total - 880);
        msgs.forEach((m) => {
          const k = ramp(tt, m.t, m.t + 0.25, E.back);
          m.mg.setAttribute('opacity', tt >= m.t ? clamp(k * 2) : 0);
          m.mg.setAttribute('transform', `translate(0,${y - off}) scale(${tt >= m.t ? 0.9 + 0.1 * k : 1})`);
          if (tt >= m.t) y += m.bh + 18;
        });
        return p;
      };
    } else if (f.type === 'calendar') {
      const cg = el('g', { filter: 'url(#boilS)' }, g);
      el('rect', { x: -380, y: -330, width: 760, height: 700, rx: 18, fill: '#FFFCF3', stroke: INK, 'stroke-width': 7, filter: 'url(#shadow)' }, cg);
      el('rect', { x: -380, y: -330, width: 760, height: 120, rx: 18, fill: '#D2463A', stroke: INK, 'stroke-width': 7 }, cg);
      txt(cg, { x: 0, y: -248, 'text-anchor': 'middle', 'font-size': 64, fill: '#FFF', 'letter-spacing': 6, text: f.month || 'OCTOBER' });
      'MTWTFSS'.split('').forEach((d, i) => txt(cg, { x: -320 + i * 107, y: -160, 'text-anchor': 'middle', 'font-size': 36, fill: '#9B8F80', text: d }));
      const start = f.start ?? 3, days = f.days || 31;
      const cells = [];
      for (let n = 1; n <= days; n++) {
        const k = n - 1 + start, x = -320 + (k % 7) * 107, y = -90 + Math.floor(k / 7) * 88;
        const hl = el('ellipse', { cx: x, cy: y, rx: 42, ry: 38, fill: f.hlColor || '#F2C230', opacity: 0 }, cg);
        txt(cg, { x, y: y + 14, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 42, fill: n === f.circle ? '#C2352B' : '#3B3330', text: n });
        const x2 = el('path', { d: `M ${x - 26},${y - 24} L ${x + 26},${y + 24} M ${x + 26},${y - 24} L ${x - 26},${y + 24}`, stroke: '#C2352B', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, cg);
        const ring = el('ellipse', { cx: x, cy: y + 2, rx: 46, ry: 42, fill: 'none', stroke: '#C2352B', 'stroke-width': 7, opacity: 0 }, cg);
        cells.push({ n, hl, x2, ring });
      }
      o.upd = (tt) => {
        const p = shown(tt);
        set(cg, { opacity: p, transform: `translate(${f.x || 540},${f.y || 900}) scale(${(f.scale || 1) * (0.85 + 0.15 * p)}) rotate(${f.rot ?? -1})` });
        cells.forEach((c) => {
          if ((f.cross || []).includes(c.n)) { const i = f.cross.indexOf(c.n); c.x2.setAttribute('opacity', ramp(tt, t0 + (f.crossAt ?? 0.2) + i * (f.crossGap ?? 0.04), t0 + (f.crossAt ?? 0.2) + i * (f.crossGap ?? 0.04) + 0.1)); }
          if ((f.hl || []).includes(c.n)) { const i = f.hl.indexOf(c.n); c.hl.setAttribute('opacity', 0.85 * ramp(tt, t0 + (f.hlAt ?? 0.4) + i * (f.hlGap ?? 0.08), t0 + (f.hlAt ?? 0.4) + i * (f.hlGap ?? 0.08) + 0.12)); }
          if (c.n === f.circle) c.ring.setAttribute('opacity', ramp(tt, t0 + (f.circleAt ?? 0.3), t0 + (f.circleAt ?? 0.3) + 0.25));
        });
        return p;
      };
      (f.hl || []).forEach((n, i) => sfx(t0 + (f.hlAt ?? 0.4) + i * (f.hlGap ?? 0.08), 'tick', 0.35));
    } else if (f.type === 'note') {
      const ng = el('g', { filter: 'url(#boilS)' }, g);
      const lines = L.wrap(L.tokens(f.text), f.chars || 14);
      const h = 70 + lines.length * 52;
      el('rect', { x: -200, y: -h / 2, width: 400, height: h, fill: f.color || '#FFE873', stroke: INK, 'stroke-width': 5, filter: 'url(#shadow)' }, ng);
      lines.forEach((ln, i) => el('text', { x: 0, y: -h / 2 + 76 + i * 52, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 42, fill: '#2A2220', text: ln.map((w) => w.w).join(' ') }, ng));
      sfx(t0, 'paper', 0.6);
      o.upd = (tt) => { const p = shown(tt); set(ng, { opacity: p, transform: `translate(${f.x || 540},${(f.y || 600)}) rotate(${(f.rot ?? 3) * p}) scale(${0.6 + 0.4 * E.back(clamp(p))})` }); return p; };
    } else if (f.type === 'money') {
      const notes = Array.from({ length: f.n || 8 }, (_, i) => { const n = el('g', {}, g); el('rect', { x: -50, y: -26, width: 100, height: 52, rx: 6, fill: f.coin ? '#E8B43A' : '#9BCB8E', stroke: INK, 'stroke-width': 4 }, n); txt(n, { x: 0, y: 12, 'text-anchor': 'middle', 'font-size': 30, fill: '#2F4F2A', text: '₹' }); return n; });
      sfx(t0, f.away ? 'whoosh' : 'cash', 0.8);
      o.upd = (tt) => {
        notes.forEach((n, i) => {
          const s = t0 + i * 0.08, p = ramp(tt, s, s + (f.fly || 0.9), E.io);
          const [x0, y0] = f.from, [x1, y1] = f.to;
          const arc = Math.sin(p * Math.PI) * -(160 + hash(i) * 120);
          const x = x0 + (x1 - x0) * p + (hash(i + 4) - 0.5) * 160 * Math.sin(p * Math.PI), y = y0 + (y1 - y0) * p + arc;
          set(n, { opacity: p > 0 && p < 1 ? 1 : 0, transform: `translate(${x},${y}) rotate(${(hash(i) - 0.5) * 80 + p * 200})` });
        });
        return 1;
      };
    } else if (f.type === 'text') {
      const tg = el('g', {}, g);
      const tn = txt(tg, { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': f.size || 64, fill: f.color || '#1F1A17', stroke: f.stroke || '#FFFDF8', 'stroke-width': 12, 'paint-order': 'stroke', 'letter-spacing': f.ls || 1 });
      rich(tn, f.text);
      o.upd = (tt) => { const p = shown(tt); set(tg, { opacity: p, transform: `translate(${f.x || 540},${f.y || 400}) scale(${0.8 + 0.2 * E.back(clamp(p))}) rotate(${f.rot || 0})` }); return p; };
    } else if (f.type === 'emoji') {
      const eg = el('g', {}, g);
      el('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': f.size || 110, text: f.e }, eg);
      o.upd = (tt) => { const p = shown(tt, 0.2, 0.3); set(eg, { opacity: p, transform: `translate(${f.x || 540},${(f.y || 600) - p * 40}) scale(${0.5 + 0.5 * E.back(clamp(p))})` }); return p; };
    } else if (f.type === 'dark') {
      // lights out: the room goes dark; optional warm torch glow
      const dk = el('rect', { x: 0, y: 0, width: W, height: H, fill: '#070912' }, g);
      const gid = 'torch' + Math.floor(t0 * 1000);
      const rg = el('radialGradient', { id: gid }, g);
      el('stop', { offset: '0%', 'stop-color': '#FFE9A8', 'stop-opacity': 0.55 }, rg);
      el('stop', { offset: '100%', 'stop-color': '#FFE9A8', 'stop-opacity': 0 }, rg);
      const glow = el('circle', { cx: LAND ? LX(f.gx || 540) : (f.gx || 540), cy: LAND ? LY(f.gy || 900) : (f.gy || 900), r: (f.gr || 420) * (LAND ? U : 1), fill: `url(#${gid})`, opacity: 0 }, g);
      o.upd = (tt) => {
        const on = ramp(tt, t0, t0 + 0.08, E.lin), off = 1 - ramp(tt, T1() - (f.fade || 0.6), T1(), E.io);
        const flick = tt - t0 < 0.5 ? (noise(tt * 40) > 0.5 ? 1 : 0.6) : 1;
        dk.setAttribute('opacity', (f.amt || 0.8) * on * off * flick);
        glow.setAttribute('opacity', ramp(tt, t0 + (f.glowAt ?? 1.0), t0 + (f.glowAt ?? 1.0) + 0.3) * off * (f.glow === false ? 0 : 1));
        return on;
      };
    } else if (f.type === 'bill') {
      // a printed bill / receipt with total
      const bg2 = el('g', { filter: 'url(#boilS)' }, g);
      const n = f.items.length, h = 260 + n * 56;
      let d = `M -260,0 L 260,0 L 260,${h}`;
      for (let k = 0; k <= 20; k++) d += ` L ${260 - k * 26},${h + (k % 2 ? 14 : 0)}`;
      el('path', { d: d + ' Z', fill: '#FFFEF8', stroke: INK, 'stroke-width': 5, filter: 'url(#shadow)' }, bg2);
      txt(bg2, { x: 0, y: 64, 'text-anchor': 'middle', 'font-size': 38, text: f.title || 'BILL' });
      f.items.forEach(([a, b], i) => { el('text', { x: -220, y: 140 + i * 56, 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 34, fill: '#2A2220', text: a }, bg2); txt(bg2, { x: 220, y: 140 + i * 56, 'text-anchor': 'end', 'font-size': 34, text: b }); });
      el('path', { d: `M -230,${130 + n * 56} L 230,${130 + n * 56}`, stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '10 8' }, bg2);
      txt(bg2, { x: -220, y: 190 + n * 56, 'font-size': 42, text: 'TOTAL' });
      txt(bg2, { x: 220, y: 190 + n * 56, 'text-anchor': 'end', 'font-size': 46, fill: f.color || '#C2352B', text: f.total });
      sfx(t0, 'paper', 0.7);
      o.upd = (tt) => { const p = shown(tt); set(bg2, { opacity: p, transform: `translate(${f.x || 540},${(f.y || 360) + (1 - p) * -200}) rotate(${f.rot ?? 2})` }); return p; };
    }
    if (LAND && f.type !== 'big' && f.type !== 'dark') {
      const ax = f.x ?? 540, ay = (ANCH[f.type] || (() => 700))(f);
      let ty = LY(ay);
      if (f.type === 'counter') ty = ay <= 600 ? 190 : ay >= 1300 ? H - 90 : ty;
      const tx = Math.max(170, Math.min(W - 170, LX(ax)));
      ty = Math.max(f.type === 'sms' ? 112 : 120, Math.min(H - 100, ty));
      go.setAttribute('transform', `translate(${tx},${ty}) scale(${U}) translate(${-ax},${-ay})`);
    }
    o.update = (tt) => {
      const t1 = T1();
      const vis = tt >= t0 - 0.05 && tt <= t1 + 0.05;
      g.setAttribute('display', vis ? 'inline' : 'none');
      if (vis && o.upd) o.upd(tt);
    };
    return o;
  }

  // ─── the real app (screens captured from the live app in demo mode) ──
  function app(ui, A, t0, cues, sfx) {
    const g = el('g', { display: 'none' }, ui);
    const bgc = A.bg || '#F3EEFF';
    el('rect', { width: W, height: H, fill: bgc }, g);
    for (let i = 0; i < 30; i++) el('circle', { cx: (i * 211) % W, cy: (i * 337) % H, r: 6 + (i % 5) * 4, fill: '#FFFFFF', opacity: 0.5 }, g);
    const cg = el('g', {}, g);
    const head = el('g', {}, cg);
    if (LAND) head.setAttribute('transform', 'translate(40,250)');
    const kicker = txt(head, { x: 540, y: 190, 'text-anchor': 'middle', 'font-size': 34, fill: '#6A5FD8', 'letter-spacing': 5, text: (A.kicker || A.feature || '').toUpperCase() });
    const cap = txt(head, { x: 540, y: 268, 'text-anchor': 'middle', 'font-size': 64 });
    rich(cap, A.caption || '', '#4F46E5');
    { const w0 = cap.getBBox().width; if (w0 > 980 && !LAND) cap.setAttribute('font-size', Math.floor(64 * 980 / w0)); }
    const pw = 560, ph = pw * 2532 / 1170 + 40;
    const phone = el('g', {}, cg);
    el('rect', { x: -pw / 2 - 18, y: -ph / 2 - 18, width: pw + 36, height: ph + 36, rx: 78, fill: '#18181C', stroke: INK, 'stroke-width': 6, filter: 'url(#shadow)' }, phone);
    const cp = el('clipPath', { id: 'appclip' }, phone);
    el('rect', { x: -pw / 2, y: -ph / 2 + 20, width: pw, height: ph - 40, rx: 60 }, cp);
    const scr = el('g', { 'clip-path': 'url(#appclip)' }, phone);
    const imgs = A.screens.map((s) => el('image', { href: APPSHOTS + s.img + '.png', x: -pw / 2, y: -ph / 2 + 20, width: pw, height: pw * 2532 / 1170, preserveAspectRatio: 'xMidYMin slice' }, scr));
    const tap = el('circle', { r: 40, fill: '#4F46E5', opacity: 0 }, phone);
    const hl = el('rect', { rx: 24, fill: 'none', stroke: '#F2A93B', 'stroke-width': 8, opacity: 0 }, phone);
    // timing
    let tt0 = t0 + 0.5;
    const sched = A.screens.map((s) => { const r = { s, a: tt0, b: tt0 + (s.dur || 2.2) }; tt0 = r.b; return r; });
    let dur = tt0 - t0 + 0.4;
    sched.forEach((r) => { sfx(r.a, 'tapsoft', 0.5); if (r.s.tap) sfx(r.a + (r.s.tap[2] || 0.8), 'tap', 0.6); });
    sfx(t0, 'whoosh', 0.5);
    // actor + line
    let actor = null, bub = null, line = null;
    if (A.actor) {
      const holder = el('g', {}, cg);
      actor = R.person(holder, Object.assign({ id: 'appactor' }, CAST[A.actor.look || A.actor.who]));
      actor.holder = holder;
    }
    if (A.say) {
      const [who, text, o = {}] = A.say[0];
      const id = PLAYER.lineId(window.EP.code, who, text);
      const v = window.VOICES[id];
      line = { t0: t0 + (o.at ?? 0.9), dur: v ? v.dur : 2, env: v ? v.env : [] };
      cues.voices.push({ t: +line.t0.toFixed(3), id, path: v && v.path, kind: 'say', gain: 1 });
      bub = bubble(cg, { text: o.show || text, size: o.size || 52 });
      dur = Math.max(dur, line.t0 - t0 + line.dur + 0.8);
    }
    const o = { t0, t1: t0 + dur, dur };
    o.update = (tt) => {
      g.setAttribute('display', tt >= t0 && tt <= t0 + dur + 0.05 ? 'inline' : 'none');
      const p = ramp(tt, t0, t0 + 0.5, E.out);
      set(head, { opacity: p, transform: LAND ? `translate(40,${250 + (1 - p) * -30})` : `translate(0,${(1 - p) * -30})` });
      const px = A.actor ? 640 : 540;
      set(phone, { transform: LAND ? `translate(1360,${545 + (1 - p) * 200}) scale(0.76)` : `translate(${px},${1060 + (1 - p) * 300}) scale(${A.scale || 0.92})`, opacity: p });
      sched.forEach((r, i) => {
        const vis = ramp(tt, r.a - 0.25, r.a + 0.1) * (i === sched.length - 1 ? 1 : 1 - ramp(tt, r.b - 0.1, r.b + 0.2));
        const z = r.s.zoom || 1, fy = r.s.focus ?? 0;
        const k = ramp(tt, r.a + 0.3, r.b - 0.2, E.io);
        const sc = 1 + (z - 1) * k;
        imgs[i].setAttribute('opacity', vis);
        imgs[i].setAttribute('transform', `translate(0,${-fy * pw * 2.16 * k * 0.5}) scale(${sc})`);
        if (r.s.tap && tt >= r.a && tt <= r.b) {
          const [x, y, at] = r.s.tap; const tp = ramp(tt, r.a + (at || 0.8), r.a + (at || 0.8) + 0.4, E.out);
          set(tap, { cx: -pw / 2 + x * pw, cy: -ph / 2 + 20 + y * (ph - 40), r: 20 + 40 * tp, opacity: (1 - tp) * 0.45 * (tp > 0 ? 1 : 0) });
        }
        if (r.s.box && tt >= r.a && tt <= r.b) {
          const [x, y, w2, h2] = r.s.box; const bp = ramp(tt, r.a + 0.5, r.a + 0.8, E.out);
          set(hl, { x: -pw / 2 + x * pw, y: -ph / 2 + 20 + y * (ph - 40), width: w2 * pw, height: h2 * (ph - 40), opacity: bp });
        } else if (!sched.some((q) => q.s.box && tt >= q.a && tt <= q.b)) hl.setAttribute('opacity', 0);
      });
      if (actor) {
        const ap = ramp(tt, t0 + 0.3, t0 + 0.8, E.back);
        let talk = 0; if (line && tt >= line.t0 && tt <= line.t0 + line.dur) talk = line.env[Math.floor((tt - line.t0) * 60)] || 0;
        actor.holder.setAttribute('transform', LAND ? `translate(${330 - (1 - ap) * 400},1035) scale(0.56)` : `translate(${185 - (1 - ap) * 300},${1560}) scale(0.6)`);
        const per = 3.3, ph2 = tt % per;
        actor.update({ x: 0, y: 0, sc: 1, mode: 'sit', arms: R.POSE[A.actor.pose || 'cheer'], expr: R.X(A.actor.expr || 'smile'), talk, blink: Math.max(0, 1 - Math.abs(ph2 - 0.1) / 0.075),
          t: tt, breathe: 1 + Math.sin(tt * 2.2) * 0.008, headDY: 0, walk: 0, walkAmt: 0, props: A.actor.props || {}, face: 0.4 });
        if (bub) { const [hx, hy] = LAND ? [330, 1035 - 0.56 * 520] : [185, 1560 - 0.6 * 520]; bub.update(LAND ? 640 : Math.max(bub.w / 2 + 30, 300), LAND ? 640 - bub.h * 0.4 : 1250 - bub.h / 2, [hx + 40, hy + 60], win(tt, line.t0 - 0.05, line.t0 + line.dur + 0.35, 0.18, 0.16), ramp(tt, line.t0, line.t0 + line.dur * 0.92, E.lin), -1.5); }
      }
    };
    return o;
  }

  // ─── end card: Expense Tracker · powered by Poelys · countdown ──
  function endcard(top, EP) {
    const g = el('g', { display: 'none' }, top);
    el('rect', { width: W, height: H, fill: '#FBF6EC' }, g);
    for (let i = 0; i < 34; i++) el('circle', { cx: (i * 233) % W, cy: (i * 389) % H, r: 4 + (i % 4) * 3, fill: '#EADFCB' }, g);
    const cg = el('g', {}, g);
    if (LAND) { const sc = 0.82; cg.setAttribute('transform', `translate(${W / 2 - 540 * sc},${H / 2 - 1010 * sc}) scale(${sc})`); }
    const logo = el('g', {}, cg);
    el('rect', { x: -110, y: -110, width: 220, height: 220, rx: 52, fill: '#FFFFFF', stroke: INK, 'stroke-width': 6, filter: 'url(#shadow)' }, logo);
    el('image', { href: ICON, x: -96, y: -96, width: 192, height: 192 }, logo);
    const name = txt(cg, { x: 540, y: 0, 'text-anchor': 'middle', 'font-size': 92, text: 'Expense Tracker' });
    const by = el('text', { x: 540, y: 0, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 46, fill: '#6A5A4A', text: 'powered by Poelys' }, cg);
    const left = 30 - (EP.slot || 1);
    const cd = el('g', {}, cg);
    el('rect', { x: -330, y: -95, width: 660, height: 190, rx: 95, fill: '#1F1A17' }, cd);
    txt(cd, { x: -150, y: 44, 'text-anchor': 'middle', 'font-size': 130, fill: '#F7D23E', text: String(left) });
    txt(cd, { x: 80, y: 10, 'text-anchor': 'middle', 'font-size': 56, fill: '#FFFFFF', text: 'left :)' });
    el('text', { x: 80, y: 58, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 30, fill: '#D9CFC0', text: 'videos to the full launch' }, cd);
    const foot = txt(cg, { x: 540, y: 0, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: '#8A7F72', 'letter-spacing': 3, text: '10 STORIES · 10 LIVES · ONE APP' });
    return {
      update(dt) {
        g.setAttribute('display', dt >= 0 ? 'inline' : 'none');
        if (dt < 0) return;
        const a = ramp(dt, 0, 0.35, E.out);
        g.setAttribute('opacity', a);
        const pl = ramp(dt, 0.1, 0.55, E.back), pn = ramp(dt, 0.25, 0.7, E.out), pc = ramp(dt, 0.7, 1.15, E.back), pf = ramp(dt, 1.0, 1.4, E.out);
        set(logo, { transform: `translate(540,620) scale(${0.5 + 0.5 * pl})`, opacity: clamp(pl * 2) });
        set(name, { y: 870 + (1 - pn) * 30, opacity: pn });
        set(by, { y: 940 + (1 - pn) * 30, opacity: pn });
        set(cd, { transform: `translate(540,1180) scale(${0.6 + 0.4 * pc})`, opacity: clamp(pc * 2) });
        set(foot, { y: 1420, opacity: pf });
      },
    };
  }

  window.FX = { make, app, endcard, setDims };
})();
