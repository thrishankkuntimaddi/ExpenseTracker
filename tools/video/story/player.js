// Episode player: compiles window.EP into an absolute timeline, renders any time t, and lists audio cues.
(function () {
  const { E, key, ramp, win, clamp, hash, noise, el, set, defs, boil, camera, bubble, chip, INK } = L;
  let W = 1080, H = 1920, LAND = false;
  const ZL = 0.75, YL = -40;
  const toL = (c) => { if (!LAND || !c || typeof c !== 'object') return c; const o = Object.assign({}, c); if (o.z != null) o.z *= ZL; if (o.y != null) o.y += YL; return o; };

  function build(svg, EP, VOICES) {
    W = window.VW || 1080; H = window.VH || 1920; LAND = W > H; FX.setDims(W, H);
    const BK = LAND ? 0.78 : 1;
    defs(svg);
    const root = el('g', {}, svg);
    const ui = el('g', {}, svg);
    const top = el('g', {}, svg);
    const grade = el('g', { 'pointer-events': 'none' }, svg);
    el('rect', { width: W, height: H, fill: 'url(#vig)' }, grade);
    el('rect', { width: W, height: H, filter: 'url(#grain)', opacity: 0.3 }, grade);
    const flashW = el('rect', { width: W, height: H, fill: '#FFFDF6', opacity: 0 }, svg);
    const fadeB = el('rect', { width: W, height: H, fill: '#120C08', opacity: 0 }, svg);
    const cues = { voices: [], sfx: [], music: [], amb: [] };
    const sfx = (t, name, gain = 1, pan = 0) => cues.sfx.push({ t: +t.toFixed(3), name, gain, pan });

    // ─── compile ─────────────────────────────────────────────────
    let t = 0;
    const shots = EP.shots.map((sh, si) => {
      const S = { def: sh, t0: t, beats: [], actors: {}, fx: [], bubbles: [], chips: [] };
      S.g = el('g', { display: 'none' }, root);
      S.world = el('g', {}, S.g);
      S.ink = el('g', { filter: sh.flash ? 'url(#sepia)' : 'url(#boil)' }, S.world);
      if (sh.flash) S.ink.setAttribute('filter', 'url(#sepia)');
      S.anim = [];
      S.cam = camera(S.world, W, H);
      S.ui = el('g', { display: 'none' }, ui);
      S.app = !!sh.app;
      const anchors = (SETS[sh.set || 'paper'] || SETS.paper)(S.ink, sh.opt || {}, S.anim);
      const behindL = el('g', {}, S.ink);
      if (anchors.fg) anchors.fg(el('g', {}, S.ink), sh.opt || {});
      const frontL = el('g', {}, S.ink);
      if (sh.flash) {
        el('rect', { width: W, height: H, fill: 'url(#fbvig)' }, S.ui);
        // torn paper edge
        let d = `M 0,0 L ${W},0 L ${W},${H} L 0,${H} Z M 30,40`;
        for (let x = 30; x <= W - 30; x += 36) d += ` L ${x},${36 + hash(x) * 18}`;
        for (let y = 40; y <= H - 40; y += 36) d += ` L ${W - 30 - hash(y) * 18},${y}`;
        for (let x = W - 30; x >= 30; x -= 36) d += ` L ${x},${H - 36 - hash(x + 3) * 18}`;
        for (let y = H - 40; y >= 40; y -= 36) d += ` L ${30 + hash(y + 7) * 18},${y}`;
        el('path', { d: d + ' Z', fill: '#FBF4E6', 'fill-rule': 'evenodd', stroke: '#CDB48C', 'stroke-width': 3 }, S.ui);
      }
      // actors
      Object.entries(sh.actors || {}).forEach(([name, a]) => {
        const look = CAST[a.look || name] || CAST.rohan;
        const p = R.person(a.behind ? behindL : frontL, Object.assign({ id: name + si }, look, a.spec || {}));
        const st = { x: a.x ?? 540, y: a.y ?? anchors.seat, rot: a.rot || 0, lean: a.lean || 0, mode: a.mode || 'sit', pose: a.pose || 'rest',
          expr: a.expr || 'neutral', props: a.props || {}, headTilt: a.tilt || 0, face: a.face ?? 0, look: a.lookAt || 'auto', sc: a.sc };
        S.actors[name] = { p, voice: a.voice || (window.VOICE_OF[a.look || name]) || name, tr: {}, last: st, x0: st.x };
        const A = S.actors[name];
        for (const k of ['x', 'y', 'rot', 'lean', 'pose', 'expr', 'props', 'headTilt', 'face', 'look', 'mode', 'sc']) A.tr[k] = [[t, st[k]]];
        A.tr.walk = [[t, 0]];
        A.blinkSeed = si * 13 + name.length * 7;
      });
      // inset (phone call portrait)
      if (sh.inset) {
        const ins = sh.inset;
        const ig = el('g', {}, S.ui);
        const cx = LAND ? W - 240 : (ins.x ?? 820), cy = LAND ? 250 : (ins.y ?? 470), r = LAND ? (ins.r ?? 190) * 0.82 : (ins.r ?? 190);
        el('circle', { cx, cy, r: r + 10, fill: '#FFFDF8', stroke: INK, 'stroke-width': 7 }, ig);
        const cp = el('clipPath', { id: 'ins' + si }, ig);
        el('circle', { cx, cy, r }, cp);
        const inner = el('g', { 'clip-path': `url(#ins${si})` }, ig);
        el('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, fill: ins.bg || '#F7E6B5' }, inner);
        const holder = el('g', { transform: `translate(${cx},${cy + r * 1.05}) scale(${r / 260})` }, inner);
        const p = R.person(holder, Object.assign({ id: 'ins' + si }, CAST[ins.look || ins.who]));
        el('text', { x: cx, y: cy + r + 62, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 36, fill: '#1F1A17', text: ins.label || '', stroke: '#FFFDF8', 'stroke-width': 10, 'paint-order': 'stroke' }, ig);
        S.inset = { who: ins.who, p, g: ig, cx, cy, r, bubbleAt: LAND ? null : ins.bubble, tr: { expr: [[t, ins.expr || 'neutral']] }, t0: t + (ins.at || 0), voice: window.VOICE_OF[ins.who] || ins.who };
      }
      // chips
      (sh.chips || []).forEach((c, i) => {
        const cc = typeof c === 'string' ? { text: c } : c;
        const ch = chip(S.ui, { text: cc.text, bg: cc.bg, fg: cc.fg, stroke: cc.stroke, size: cc.size || 30 });
        S.chips.push({ ch, at: cc.at || (i ? 'top2' : 'top'), t0: t + (cc.t0 ?? 0.25 + i * 0.15), t1: cc.t1 != null ? t + cc.t1 : null });
      });
      if (sh.flash && sh.label !== false) {
        const ch = chip(S.ui, { text: sh.label || 'FLASHBACK', bg: '#8A5A2B', fg: '#FFF4DC', size: 30 });
        S.chips.push({ ch, at: 'top', t0: t + 0.2, t1: null });
      }
      // camera
      S.camTr = [[t, toL(Object.assign({ x: 540, y: 1000, z: 1.3, r: 0 }, sh.cam || {}))]];
      S.shakes = [];
      if (sh.music !== undefined) cues.music.push({ t, mood: sh.music });
      cues.amb.push({ t, amb: sh.amb || (sh.flash ? 'none' : 'room') });
      if (si && (sh.tin || (sh.flash || EP.shots[si - 1].flash ? 'flash' : 'cut')) === 'flash') sfx(t, 'flashback', 0.8);
      if (sh.tin === 'whoosh') sfx(t - 0.1, 'whoosh', 0.6);

      // beats
      const camAt = (tt, c) => {
        const prev = key(tt, S.camTr);
        S.camTr.push([tt, prev, E.hold]);
        let target;
        if (typeof c === 'string' && c === 'wide') target = Object.assign({}, S.camTr[0][1]);
        else if (c.on) {
          const A = S.actors[c.on];
          const ax = A ? key(tt, A.tr.x) : 540, ay = A ? key(tt, A.tr.y) : 1000;
          target = toL({ x: ax + (c.dx || 0), y: ay - 320 + (c.dy || 0), z: c.z || 1.55, r: 0 });
        } else target = Object.assign({}, prev, toL(c));
        S.camTr.push([tt + (c.dur || 0.8), target, c.ease ? E[c.ease] : E.io]);
      };
      const setTr = (A, k, tt, v, d = 0.35, ease = E.out) => {
        const prev = key(tt, A.tr[k]);
        A.tr[k].push([tt, prev, E.hold]);
        A.tr[k].push([tt + d, v, ease]);
      };
      (sh.beats || []).forEach((b) => {
        const bt = t + (b.wait || 0);
        const B = { t0: bt, def: b };
        let dur = b.dur ?? 0.9;
        if (b.say || b.think) {
          const [who, text, o = {}] = b.say || b.think;
          const id = lineId(EP.code, who, text);
          const v = VOICES[id];
          if (!v) console.log('missing voice ' + id);
          const vd = v ? v.dur : 2;
          const lead = o.lead ?? 0.12;
          B.line = { who, id, t0: bt + lead, t1: bt + lead + vd, env: v ? v.env : [], kind: b.think ? 'think' : (o.phone ? 'phone' : 'say') };
          cues.voices.push({ t: +(bt + lead).toFixed(3), id, path: v && v.path, kind: B.line.kind, gain: o.gain || 1 });
          const show = o.show || text;
          const bb = bubble(S.ui, { text: show, kind: b.think ? 'think' : 'say', size: o.size });
          S.bubbles.push({ bb, who, t0: bt + lead - 0.05, t1: bt + lead + vd + (o.hold ?? 0.3), r0: bt + lead, r1: bt + lead + vd * 0.92, dx: o.dx || 0, dy: o.dy || 0, at: o.at, tilt: o.tilt ?? ((S.bubbles.length % 2) ? 1.4 : -1.4) });
          dur = Math.max(dur, lead + vd + (b.after ?? 0.32));
          if (b.dur && b.dur > dur) dur = b.dur;
        }
        // actor changes at beat start (+ optional at)
        const at = bt + (b.at || 0);
        for (const [k, field] of [['pose', 'pose'], ['expr', 'expr'], ['props', 'props'], ['tilt', 'headTilt'], ['face', 'face'], ['look', 'look'], ['mode', 'mode'], ['lean', 'lean'], ['rot', 'rot']]) {
          if (!b[k]) continue;
          Object.entries(b[k]).forEach(([n, v]) => {
            const A = S.actors[n]; if (!A) return;
            const snap = k === 'mode' || k === 'props' || k === 'look';
            setTr(A, field, at, v, snap ? 0 : (b.tr || (k === 'expr' && (v === 'shock' || v === 'surprise') ? 0.12 : 0.35)), k === 'expr' && v === 'shock' ? E.snap : E.out);
          });
        }
        if (b.inset && S.inset) { const p = key(at, S.inset.tr.expr); S.inset.tr.expr.push([at, p, E.hold], [at + 0.3, b.inset, E.out]); }
        if (b.move) Object.entries(b.move).forEach(([n, m]) => {
          const A = S.actors[n]; if (!A) return;
          const md = m.dur || 1.2;
          for (const k of ['x', 'y', 'rot']) if (m[k] != null) setTr(A, k, at, m[k], md, m.walk ? E.lin : (m.ease ? E[m.ease] : E.io));
          if (m.walk) { A.tr.walk.push([at, 0, E.hold], [at + 0.15, 1, E.out], [at + md - 0.15, 1, E.lin], [at + md, 0, E.out]); sfx(at, 'steps', 0.5); }
          if (b.dur == null && !(b.say || b.think)) dur = Math.max(dur, md);
        });
        if (b.cam) camAt(at, b.cam);
        if (b.shake) S.shakes.push({ t: at + (b.shakeAt || 0), k: b.shake === 'big' ? 13 : 6, d: b.shake === 'big' ? 0.4 : 0.28 });
        (Array.isArray(b.sfx) ? b.sfx : b.sfx ? [b.sfx] : []).forEach((s) => {
          if (typeof s === 'string') sfx(at, s); else sfx(at + (s[1] || 0), s[0], s[2] ?? 1, s[3] || 0);
        });
        if (b.music !== undefined) cues.music.push({ t: at, mood: b.music });
        (b.fx || []).forEach((f) => S.fx.push(FX.make(S.ui, f, at, () => B.t1, cues, sfx)));
        if (b.pause) dur += b.pause;
        B.t1 = bt + dur;
        S.beats.push(B);
        t = bt + dur;
      });
      if (sh.app) {
        const ap = FX.app(S.ui, sh.app, t, cues, sfx);
        S.fx.push(ap);
        t += ap.dur;
      }
      if (sh.hold) t += sh.hold;
      S.t1 = t;
      S.fx.forEach((f) => { if (f.t1 === 'shot' || f.t1 == null) f.t1 = S.t1; });
      return S;
    });

    // end card
    const endT0 = t, END = 3.2;
    const end = FX.endcard(top, EP);
    sfx(endT0, 'chime', 0.8);
    cues.music.push({ t: endT0, mood: 'end' });
    cues.amb.push({ t: endT0, amb: 'none' });
    const DUR = endT0 + END;

    // ─── runtime ─────────────────────────────────────────────────
    function actorState(A, S, tt) {
      const pose = key(tt, A.tr.pose);
      const exprName = key(tt, A.tr.expr);
      const e = R.X(exprName);
      const v = {};
      for (const k of ['x', 'y', 'rot', 'lean', 'headTilt', 'face']) v[k] = key(tt, A.tr[k]);
      const walkAmt = key(tt, A.tr.walk);
      const look = key(tt, A.tr.look);
      // who is speaking right now?
      let talk = 0, speaking = false, speaker = null;
      S.beats.forEach((B) => {
        if (!B.line) return;
        if (tt >= B.line.t0 - 0.1 && tt <= B.line.t1 + 0.2) speaker = B.line.who;
        if (B.line.who === A.name && tt >= B.line.t0 && tt <= B.line.t1) {
          speaking = true;
          if (B.line.kind !== 'think') { const i = Math.floor((tt - B.line.t0) * 60); talk = B.line.env[i] || 0; }
        }
      });
      // gaze
      let face = v.face;
      if (look === 'auto') {
        const target = speaker && speaker !== A.name ? S.actors[speaker] : speaking ? nearest(A, S, tt) : null;
        if (target) {
          const dx = key(tt, target.tr.x) - v.x;
          const s = Math.sign(dx) * Math.min(1, Math.abs(dx) / 260);
          e.lookX = s * 0.85; e.lookY = Math.min(e.lookY, 0.1);
          face = clamp(face + s * 0.55, -1, 1);
        }
      } else if (look === 'cam') { e.lookX = 0; e.lookY = 0; }
      else if (look === 'down') { e.lookY = 0.8; }
      else if (look === 'up') { e.lookY = -0.9; }
      else if (typeof look === 'number') { e.lookX = look; face = clamp(face + look * 0.5, -1, 1); }
      else if (S.actors[look]) { const dx = key(tt, S.actors[look].tr.x) - v.x; const s = Math.sign(dx); e.lookX = s * 0.85; face = clamp(face + s * 0.55, -1, 1); }
      // blinks (not while shut-eyed)
      const per = 3.1 + hash(A.blinkSeed) * 2;
      const ph = (tt + hash(A.blinkSeed + 1) * per) % per;
      const blink = Math.max(0, 1 - Math.abs(ph - 0.1) / 0.075);
      const sc = key(tt, A.tr.sc) || A.p.spec.scale || 1;
      return Object.assign(v, { sc, mode: key(tt, A.tr.mode), arms: R.POSE[pose] || R.POSE.rest, expr: e, talk, blink, face,
        breathe: 1 + Math.sin(tt * 2.2 + A.blinkSeed) * 0.008, walk: tt * 9, walkAmt, props: key(tt, A.tr.props) || {}, t: tt,
        headDY: Math.sin(tt * 1.3 + A.blinkSeed) * 1.5 - talk * 3 });
    }
    function nearest(A, S, tt) {
      let best = null, bd = 1e9;
      const ax = key(tt, A.tr.x);
      Object.entries(S.actors).forEach(([n, B]) => { if (B === A) return; const d = Math.abs(key(tt, B.tr.x) - ax); if (d < bd) { bd = d; best = B; } });
      return best;
    }
    Object.values(shots).forEach((S) => Object.entries(S.actors).forEach(([n, A]) => (A.name = n)));

    function renderShot(S, tt) {
      S.g.setAttribute('display', 'inline');
      S.ui.setAttribute('display', 'inline');
      S.anim.forEach((f) => f(tt));
      const c = Object.assign({}, key(tt, S.camTr));
      S.shakes.forEach((sk) => { if (tt > sk.t && tt < sk.t + sk.d) { const k = Math.pow(1 - (tt - sk.t) / sk.d, 2); c.x += (noise(tt * 30) - 0.5) * sk.k * k * 2; c.y += (noise(tt * 30 + 9) - 0.5) * sk.k * k * 2; } });
      S.cam.apply(c);
      Object.values(S.actors).forEach((A) => A.p.update(actorState(A, S, tt)));
      if (S.inset) {
        const e = R.X(key(tt, S.inset.tr.expr));
        let talk = 0;
        S.beats.forEach((B) => { if (B.line && B.line.who === S.inset.who && tt >= B.line.t0 && tt <= B.line.t1) talk = B.line.env[Math.floor((tt - B.line.t0) * 60)] || 0; });
        const per = 3.4, ph = tt % per;
        S.inset.p.update({ x: 0, y: 0, sc: 1, mode: 'sit', arms: R.POSE[S.inset.pose || 'phoneEar'], expr: e, talk, blink: Math.max(0, 1 - Math.abs(ph - 0.1) / 0.075), t: tt, breathe: 1 + Math.sin(tt * 2.2) * 0.008, headDY: 0, walk: 0, walkAmt: 0, props: { r: 'phone' } });
        const p = win(tt, S.inset.t0, S.t1 + 0.2, 0.3, 0.2);
        S.inset.g.setAttribute('opacity', p);
        S.inset.g.setAttribute('transform', `translate(${S.inset.cx},${S.inset.cy}) scale(${0.7 + 0.3 * E.back(clamp(p))}) translate(${-S.inset.cx},${-S.inset.cy})`);
      }
      // chips
      S.chips.forEach((c) => {
        const y = (LAND ? { top: 58, top2: 122, bottom: H - 62 } : { top: 150, top2: 222, bottom: 1560 })[c.at] || (LAND ? 58 : 150);
        const t1 = c.t1 ?? (c.at === 'bottom' ? c.t0 + 3 : S.t1);
        c.ch.update(W / 2, y, win(tt, c.t0, t1, 0.3, 0.25));
      });
      // bubbles — placed so they never cover a face; the tail stops just outside the speaker's head
      const faces = Object.values(S.actors).map((A) => {
        const c = S.cam.toScreen(...A.p.headWorld(0, 0));
        return { A, c, r: 122 * S.cam.z * (A.p.S.sc || 1) };
      });
      const hitsFace = (x, y, w, h, pad = 14) => faces.some(({ c, r }) => {
        const nx = clamp(c[0], x - w / 2 - pad, x + w / 2 + pad), ny = clamp(c[1], y - h / 2 - pad, y + h / 2 + pad);
        return Math.hypot(nx - c[0], ny - c[1]) < r;
      });
      const TOP = LAND ? 158 : 262, BOT = LAND ? H - 24 : 1560;
      S.bubbles.forEach((b) => {
        const show = win(tt, b.t0, b.t1, 0.18, 0.16);
        if (show <= 0.001) { b.bb.update(0, 0, [0, 0], 0, 0, 0); return; }
        let tail, pos, k = 1;
        const A = S.actors[b.who];
        const bw = b.bb.w * BK, bh = b.bb.h * BK;
        if (A && !b.at) {
          const f = faces.find((q) => q.A === A);
          const [hx, hy] = f.c, r = f.r;
          const fitX = (x) => clamp(x, bw / 2 + 24, W - bw / 2 - 24);
          const cands = [];
          cands.push({ x: fitX(hx + b.dx), y: hy - r - 46 - bh / 2 + b.dy, k: 1 });                       // above
          const sideR = hx < W / 2;
          for (const sd of sideR ? [1, -1] : [-1, 1]) cands.push({ x: hx + sd * (r + 30 + bw / 2), y: hy - bh / 2 - 6, k: 1, side: sd });   // beside
          for (const kk of [0.85, 0.72]) cands.push({ x: fitX(hx + b.dx), y: hy - r - 40 - bh * kk / 2, k: kk });   // smaller, above
          let best = null;
          for (const c of cands) {
            const w = bw * c.k, h = bh * c.k;
            const inside = c.x - w / 2 >= 16 && c.x + w / 2 <= W - 16 && c.y - h / 2 >= TOP && c.y + h / 2 <= BOT;
            if (inside && !hitsFace(c.x, c.y, w, h)) { best = c; break; }
          }
          if (!best) {   // last resort: smallest bubble pinned to the top, nudged away from faces
            const kk = 0.7;
            best = { x: fitX(hx + (hx < W / 2 ? 1 : -1) * (r + bw * kk / 2) * 0.6), y: TOP + bh * kk / 2, k: kk };
          }
          pos = [best.x, best.y]; k = best.k;
          // tail tip: on the head's edge, facing the bubble's bottom edge
          const bx0 = best.x + (best.side ? -best.side * bw * k * 0.3 : 0), by0 = best.y + bh * k / 2;
          const dx = bx0 - hx, dy = by0 - hy, m = Math.hypot(dx, dy) || 1;
          tail = [hx + (dx / m) * (r * 1.24 + 14), hy + (dy / m) * (r * 1.24 + 14)];
        } else if (A) {
          const f = faces.find((q) => q.A === A);
          pos = b.at; const dx = pos[0] - f.c[0], dy = pos[1] - f.c[1], m = Math.hypot(dx, dy) || 1;
          tail = [f.c[0] + (dx / m) * (f.r + 16), f.c[1] + (dy / m) * (f.r + 16)];
        } else if (S.inset && S.inset.who === b.who) {
          tail = [S.inset.cx - S.inset.r * 0.75, S.inset.cy + S.inset.r * 0.55];
          const base = b.at || (S.inset.bubbleAt ? [clamp(S.inset.bubbleAt[0], bw / 2 + 30, W - bw / 2 - 30), S.inset.bubbleAt[1]] : [clamp(S.inset.cx - 120, bw / 2 + 36, W - bw / 2 - 36), S.inset.cy + S.inset.r + 120 + bh / 2]);
          const cands = [[base[0], base[1], 1], [base[0], TOP + bh / 2, 1], [base[0], TOP + bh * 0.4, 0.8], [bw * 0.35 + 24, TOP + bh * 0.35, 0.7]];
          const hit = cands.find(([x, y, kk]) => !hitsFace(x, y, bw * kk, bh * kk)) || cands[3];
          pos = [hit[0], hit[1]]; k = hit[2];
        } else { tail = [W / 2, H + 200]; pos = b.at || [W / 2, H - 260]; }
        b.bb.update(pos[0], pos[1], tail, show, ramp(tt, b.r0, b.r1, E.lin), b.tilt, k * BK);
      });
      S.fx.forEach((f) => f.update(tt, S));
    }

    function setTime(tt) {
      boil(tt);
      shots.forEach((S) => { S.g.setAttribute('display', 'none'); S.ui.setAttribute('display', 'none'); });
      let cur = shots.findIndex((S) => tt >= S.t0 && tt < S.t1);
      if (tt >= endT0) cur = shots.length - 1;
      if (cur < 0) cur = 0;
      const S = shots[cur];
      renderShot(S, Math.min(tt, S.t1 - 0.001));
      // transitions: short dissolve from previous shot, white flash around flashbacks
      const prev = shots[cur - 1];
      const tin = S.def.tin || (S.def.flash || (prev && prev.def.flash) ? 'flash' : 'cut');
      if (prev && tt - S.t0 < 0.22 && tin !== 'hard') {
        renderShot(prev, prev.t1 - 0.001);
        root.appendChild(S.g); ui.appendChild(S.ui);
        const p = (tt - S.t0) / 0.22;
        S.g.setAttribute('opacity', p); S.ui.setAttribute('opacity', p); prev.g.setAttribute('opacity', 1);
      } else { S.g.setAttribute('opacity', 1); S.ui.setAttribute('opacity', 1); }
      const fl = tin === 'flash' && prev ? Math.max(0, 1 - Math.abs(tt - S.t0) / 0.25) : 0;
      flashW.setAttribute('opacity', fl * 0.85);
      fadeB.setAttribute('opacity', Math.max(1 - ramp(tt, 0, 0.35, E.out), 0));
      end.update(tt - endT0);
    }

    return { duration: DUR, setTime, cues, shots, endT0 };
  }

  function lineId(code, who, text) {
    let h = 0;
    for (const c of who + '|' + text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return `${code}_${who}_${h.toString(36)}`;
  }
  // every voiced line in an episode (for the voice batch)
  function lines(EP) {
    const out = [];
    EP.shots.forEach((sh) => {
      const actors = sh.actors || {};
      (sh.beats || []).forEach((b) => {
        const l = b.say || b.think; if (!l) return;
        const [who, text, o = {}] = l;
        const a = actors[who];
        const voice = (a && a.voice) || window.VOICE_OF[(a && a.look) || who] || (sh.inset && sh.inset.who === who ? (window.VOICE_OF[sh.inset.who] || who) : who);
        out.push({ id: lineId(EP.code, who, text), who: voice, text: o.say || text.replace(/\*/g, ''), speed: o.speed || 1 });
      });
      if (sh.app && sh.app.say) sh.app.say.forEach(([who, text, o = {}]) => out.push({ id: lineId(EP.code, who, text), who: window.VOICE_OF[who] || who, text: o.say || text.replace(/\*/g, ''), speed: o.speed || 1 }));
    });
    return out;
  }

  window.PLAYER = { build, lines, lineId };
})();
