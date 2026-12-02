// Sets — the places of Siri Nagar. Each set draws into a world group (canvas 1080 wide; drawn wider for camera moves)
// and returns anchors: floor (y where standing feet land ≈ hipY + 346), seats, etc. Bright, warm palette.
(function () {
  const { el, set, INK } = L;
  const S = (w = 6) => ({ stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const X0 = -1300, XW = 3700;

  // ─── shared props ──────────────────────────────────────────────
  function wall(g, c, y1 = 1300, band) {
    el('rect', { x: X0, y: -400, width: XW, height: y1 + 400, fill: c }, g);
    if (band) el('rect', { x: X0, y: y1 - 280, width: XW, height: 280, fill: band }, g), el('path', { d: `M ${X0},${y1 - 280} L ${X0 + XW},${y1 - 280}`, ...S(4), opacity: 0.4 }, g);
  }
  function floor(g, c, y = 1300, kind = 'tile') {
    el('rect', { x: X0, y, width: XW, height: 1100, fill: c }, g);
    const line = shadeHex(c, -0.12);
    if (kind === 'tile') {
      for (let i = 1; i < 8; i++) { const yy = y + Math.pow(i / 7, 1.6) * 700; el('path', { d: `M ${X0},${yy} L ${X0 + XW},${yy}`, stroke: line, 'stroke-width': 3, opacity: 0.7 }, g); }
      for (let i = -8; i <= 8; i++) el('path', { d: `M ${540 + i * 140},${y} L ${540 + i * 330},${y + 700}`, stroke: line, 'stroke-width': 3, opacity: 0.5 }, g);
    } else if (kind === 'mosaic') {
      for (let i = 0; i < 260; i++) el('circle', { cx: X0 + ((i * 97) % XW), cy: y + 20 + ((i * 53) % 640), r: 3 + (i % 3), fill: ['#9A9488', '#E8E2D6', '#B5543F'][i % 3], opacity: 0.6 }, g);
    } else if (kind === 'wood') {
      for (let i = 1; i < 9; i++) { const yy = y + Math.pow(i / 8, 1.5) * 700; el('path', { d: `M ${X0},${yy} L ${X0 + XW},${yy}`, stroke: line, 'stroke-width': 4, opacity: 0.6 }, g); }
    }
    el('ellipse', { cx: 560, cy: y + 130, rx: 520, ry: 60, fill: '#FFFFFF', opacity: 0.16 }, g);
    el('path', { d: `M ${X0},${y} L ${X0 + XW},${y}`, ...S() }, g);
    el('rect', { x: X0, y: y - 12, width: XW, height: 14, fill: shadeHex(c, -0.2) }, g);
  }
  function windowGrill(g, x, y, w, h, opt = {}) {
    el('rect', { x, y, width: w, height: h, fill: opt.sky || '#9FD3F2', ...S() }, g);
    if (opt.night) { el('circle', { cx: x + w * 0.7, cy: y + h * 0.25, r: 30, fill: '#F7EFC9', stroke: INK, 'stroke-width': 4 }, g); for (let i = 0; i < 6; i++) el('circle', { cx: x + 20 + ((i * 71) % (w - 40)), cy: y + 30 + ((i * 43) % (h - 60)), r: 4, fill: '#F7EFC9' }, g); }
    else { el('circle', { cx: x + w * 0.75, cy: y + h * 0.3, r: 34, fill: '#FFE9A0', opacity: 0.9 }, g); el('path', { d: `M ${x},${y + h * 0.78} Q ${x + w * 0.3},${y + h * 0.62} ${x + w * 0.55},${y + h * 0.74} T ${x + w},${y + h * 0.7} L ${x + w},${y + h} L ${x},${y + h} Z`, fill: '#8CC08A' }, g); }
    const n = Math.round(w / 50);
    for (let i = 1; i < n; i++) el('path', { d: `M ${x + (i * w) / n},${y} L ${x + (i * w) / n},${y + h}`, stroke: opt.grill || '#6E9CC4', 'stroke-width': 8 }, g);
    el('path', { d: `M ${x},${y + h / 2} L ${x + w},${y + h / 2}`, stroke: opt.grill || '#6E9CC4', 'stroke-width': 8 }, g);
    el('rect', { x, y, width: w, height: h, fill: 'none', ...S(8) }, g);
    el('rect', { x: x - 16, y: y + h, width: w + 32, height: 20, fill: '#F1E8D6', ...S(5) }, g);
    if (opt.curtain) {
      el('path', { d: `M ${x - 30},${y - 30} L ${x + 60},${y - 30} Q ${x + 40},${y + h * 0.5} ${x + 70},${y + h + 10} L ${x - 30},${y + h + 10} Z`, fill: opt.curtain, ...S(5) }, g);
      el('path', { d: `M ${x + w + 30},${y - 30} L ${x + w - 60},${y - 30} Q ${x + w - 40},${y + h * 0.5} ${x + w - 70},${y + h + 10} L ${x + w + 30},${y + h + 10} Z`, fill: opt.curtain, ...S(5) }, g);
      el('rect', { x: x - 50, y: y - 42, width: w + 100, height: 14, rx: 7, fill: '#9A6A45', ...S(4) }, g);
    }
  }
  function tubelight(g, x, y) {
    el('ellipse', { cx: x + 130, cy: y + 20, rx: 340, ry: 150, fill: '#FFFBE6', opacity: 0.5, filter: 'url(#soft)' }, g);
    el('rect', { x, y, width: 260, height: 22, rx: 11, fill: '#FFFDF0', ...S(5) }, g);
  }
  function calendar(g, x, y, opt = {}) {
    el('circle', { cx: x + 110, cy: y - 30, r: 6, fill: INK }, g);
    el('path', { d: `M ${x + 110},${y - 30} L ${x + 30},${y} M ${x + 110},${y - 30} L ${x + 190},${y}`, stroke: INK, 'stroke-width': 3 }, g);
    el('rect', { x, y, width: 220, height: 260, fill: '#FFFCF3', ...S(5) }, g);
    el('rect', { x: x + 14, y: y + 14, width: 192, height: 92, fill: opt.pic || '#F2B880', stroke: INK, 'stroke-width': 3 }, g);
    el('circle', { cx: x + 110, cy: y + 66, r: 30, fill: '#F7D774', opacity: 0.9 }, g);
    el('text', { x: x + 110, y: y + 140, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 24, fill: '#C2352B', 'letter-spacing': 2, text: opt.month || 'NOVEMBER' }, g);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) el('rect', { x: x + 20 + c * 26, y: y + 156 + r * 24, width: 18, height: 14, rx: 3, fill: '#E2D8C6' }, g);
    if (opt.brand !== false) el('text', { x: x + 110, y: y + 254, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 15, fill: '#8A7F72', text: opt.brand || 'Sri Lakshmi Textiles' }, g);
  }
  function clock(g, x, y, r = 56) {
    el('circle', { cx: x, cy: y, r, fill: '#FFFDF5', ...S(6) }, g);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; el('path', { d: `M ${x + Math.cos(a) * r * 0.78},${y + Math.sin(a) * r * 0.78} L ${x + Math.cos(a) * r * 0.9},${y + Math.sin(a) * r * 0.9}`, stroke: INK, 'stroke-width': 3 }, g); }
    const hands = el('g', {}, g);
    el('path', { d: `M ${x},${y} L ${x},${y - r * 0.6}`, stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round', class: 'clockMin' }, hands);
    el('path', { d: `M ${x},${y} L ${x + r * 0.4},${y}`, stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' }, hands);
    el('circle', { cx: x, cy: y, r: 5, fill: INK }, g);
  }
  function fan(g, x, y, anim) {
    el('rect', { x: x - 6, y: y - 140, width: 12, height: 120, fill: '#E6E1D4', ...S(4) }, g);
    const blades = el('g', {}, g);
    el('ellipse', { cx: x, cy: y - 18, rx: 40, ry: 20, fill: '#E6E1D4', ...S(5) }, g);
    anim.push((t) => {
      blades.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const a = t * 9 + (i * Math.PI * 2) / 3, c = Math.cos(a), s = Math.sin(a);
        const tip = [x + c * 250, y - 16 + s * 26], w = 30, px = -s * w, py = c * w * 0.12;
        el('path', { d: `M ${x},${y - 16} L ${tip[0] + px},${tip[1] + py} Q ${tip[0] + c * 16},${tip[1] + s * 2} ${tip[0] - px},${tip[1] - py} Z`, fill: '#D8D2C4', stroke: INK, 'stroke-width': 4, opacity: s < 0 ? 0.85 : 1 }, blades);
      }
    });
  }
  function frame(g, x, y, w, h, fill, opt = {}) {
    el('rect', { x, y, width: w, height: h, fill: opt.frame || '#9A6A45', ...S(5) }, g);
    el('rect', { x: x + 12, y: y + 12, width: w - 24, height: h - 24, fill, stroke: INK, 'stroke-width': 3 }, g);
    if (opt.people) opt.people.forEach(([px, c], i) => { el('circle', { cx: x + px * w, cy: y + h * 0.42, r: h * 0.12, fill: '#E8C39E', stroke: INK, 'stroke-width': 2.5 }, g); el('path', { d: `M ${x + px * w - h * 0.14},${y + h - 14} Q ${x + px * w},${y + h * 0.5} ${x + px * w + h * 0.14},${y + h - 14} Z`, fill: c, stroke: INK, 'stroke-width': 2.5 }, g); });
    if (opt.garland) for (let i = 0; i <= 10; i++) { const a = i / 10; el('circle', { cx: x + a * w, cy: y + 4 + Math.sin(a * Math.PI) * 50, r: 9, fill: i % 2 ? '#F28C28' : '#F7D23E', stroke: INK, 'stroke-width': 2 }, g); }
  }
  function shelf(g, x, y, w, items = 5) {
    el('rect', { x, y, width: w, height: 18, fill: '#9A6A45', ...S(5) }, g);
    const cols = ['#C94C3D', '#3D6FA8', '#E1B33C', '#5E8F55', '#8E5BA8', '#E57A5A'];
    let cx = x + 14;
    for (let i = 0; i < items && cx < x + w - 30; i++) { const h = 46 + ((i * 17) % 28), bw = 26 + (i % 2) * 8; el('rect', { x: cx, y: y - h, width: bw, height: h, fill: cols[i % cols.length], ...S(4) }, g); cx += bw + 4; }
  }
  function plant(g, x, y, s = 1) {
    el('path', { d: `M ${x - 40 * s},${y} L ${x - 30 * s},${y + 70 * s} L ${x + 30 * s},${y + 70 * s} L ${x + 40 * s},${y} Z`, fill: '#C9673E', ...S(5) }, g);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36; el('path', { d: `M ${x},${y} Q ${x + Math.cos(a) * 60 * s},${y + Math.sin(a) * 90 * s} ${x + Math.cos(a) * 90 * s},${y + Math.sin(a) * 140 * s} Q ${x + Math.cos(a) * 30 * s},${y + Math.sin(a) * 70 * s} ${x},${y}`, fill: '#5E9E5A', ...S(4) }, g); }
  }
  function door(g, x, y, w, h, c = '#A9733F') {
    el('rect', { x, y, width: w, height: h, fill: c, ...S(6) }, g);
    el('rect', { x: x + 20, y: y + 24, width: w - 40, height: h * 0.4, fill: 'none', stroke: INK, 'stroke-width': 4, opacity: 0.5 }, g);
    el('rect', { x: x + 20, y: y + h * 0.5, width: w - 40, height: h * 0.42, fill: 'none', stroke: INK, 'stroke-width': 4, opacity: 0.5 }, g);
    el('circle', { cx: x + w - 26, cy: y + h * 0.5, r: 9, fill: '#E8B43A', stroke: INK, 'stroke-width': 3 }, g);
  }
  function table(g, x, y, w, h, c = '#B07A4A') {
    el('rect', { x, y, width: w, height: 26, rx: 6, fill: c, ...S(5) }, g);
    el('rect', { x: x + 16, y: y + 26, width: 20, height: h, fill: shadeHex(c, -0.2), ...S(5) }, g);
    el('rect', { x: x + w - 36, y: y + 26, width: 20, height: h, fill: shadeHex(c, -0.2), ...S(5) }, g);
  }
  function sign(g, x, y, w, h, text, bg = '#F2C230', fg = '#1F1A17', size = 44) {
    el('rect', { x, y, width: w, height: h, rx: 10, fill: bg, ...S(6) }, g);
    el('text', { x: x + w / 2, y: y + h / 2 + size * 0.36, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': size, fill: fg, 'letter-spacing': 2, text }, g);
  }
  function shadeHex(hex, amt) { return R.shade(hex, amt); }

  // ─── sets ──────────────────────────────────────────────────────
  const SETS = {};

  SETS.hostel = (g, o, anim) => {
    wall(g, '#D6EADB', 1300, '#C3DDCA');
    floor(g, '#B9614F', 1300, 'tile');
    tubelight(g, 120, 132);
    windowGrill(g, 700, 250, 290, 380, { night: o.night !== false, sky: o.night !== false ? '#2D3E66' : '#A8D8F5' });
    shelf(g, 730, 780, 270);
    el('path', { d: 'M 360,250 Q 525,300 690,262', fill: 'none', stroke: INK, 'stroke-width': 3 }, g);
    el('path', { d: 'M 410,268 L 510,286 L 506,430 Q 460,440 412,424 Z', fill: '#E57A5A', ...S(5) }, g);
    el('path', { d: 'M 560,286 L 650,274 L 676,312 L 652,322 L 654,410 L 564,414 L 562,326 L 540,316 Z', fill: '#F3F0E4', ...S(5) }, g);
    calendar(g, 100, 340, { month: o.month || 'OCTOBER', brand: 'Campus Xerox & Stationery' });
    fan(g, 540, 130, anim);
    // cots
    const cot = (x0, x1, blanket) => {
      el('rect', { x: x0, y: 1130, width: x1 - x0, height: 60, rx: 22, fill: '#F3EBDD', ...S() }, g);
      el('path', { d: `M ${x0 + 20},1140 Q ${x0 + 10},1100 ${x0 + 60},1098 L ${x0 + 230},1102 Q ${x0 + 270},1108 ${x0 + 260},1150 Q ${x0 + 250},1180 ${x0 + 210},1176 L ${x0 + 50},1176 Q ${x0 + 16},1176 ${x0 + 20},1140 Z`, fill: '#FBF7EE', ...S(5) }, g);
      el('path', { d: `M ${x0 + 280},1150 L ${x1},1146 L ${x1 + 6},1300 L ${x0 + 270},1300 Z`, fill: blanket, ...S(5) }, g);
      for (let i = 0; i < Math.floor((x1 - x0 - 280) / 76); i++) el('path', { d: `M ${x0 + 310 + i * 76},1150 L ${x0 + 306 + i * 76},1300`, stroke: '#C9524A', 'stroke-width': 9, opacity: 0.8 }, g);
      el('rect', { x: x0 - 14, y: 1186, width: x1 - x0 + 30, height: 26, rx: 6, fill: '#3E7A5C', ...S(5) }, g);
      for (const x of [x0 + 10, x1 - 10]) el('rect', { x: x - 12, y: 1206, width: 24, height: 330, rx: 6, fill: '#3E7A5C', ...S(5) }, g);
    };
    cot(50, 1030, '#3F6EA8');
    if (o.twoCots) cot(1180, 2000, '#7A4E9B');
    el('rect', { x: 690, y: 1360, width: 290, height: 150, rx: 8, fill: '#A9B1B8', ...S(5) }, g);
    el('rect', { x: 818, y: 1384, width: 34, height: 30, rx: 4, fill: '#C9A55A', stroke: INK, 'stroke-width': 4 }, g);
    if (o.bucket !== false) {
      el('path', { d: 'M -180,1600 L -160,1760 Q -100,1784 -38,1760 L -18,1600 Z', fill: '#2F86C9', ...S() }, g);
      el('ellipse', { cx: -99, cy: 1600, rx: 81, ry: 20, fill: '#1F5F92', ...S(5) }, g);
    }
    return { floor: 1300, seat: 1240, standY: 1290 };
  };

  SETS.home = (g, o, anim) => {
    wall(g, o.wall || '#F7E6B5', 1300, '#EFD89A');
    floor(g, '#D8D2C6', 1300, 'mosaic');
    tubelight(g, 380, 120);
    windowGrill(g, 1180, 300, 300, 400, { curtain: '#E57A5A', night: o.night, sky: o.night ? '#2D3E66' : '#A8D8F5' });
    frame(g, 120, 300, 230, 290, '#F6C76A', { garland: true, frame: '#B8862F' });   // god photo, garland
    el('circle', { cx: 235, cy: 430, r: 54, fill: '#F29C38', opacity: 0.9 }, g);
    el('path', { d: 'M 205,520 Q 235,440 265,520 Z', fill: '#2F5FA8', stroke: INK, 'stroke-width': 3 }, g);
    el('circle', { cx: 235, cy: 430, r: 22, fill: '#2F5FA8', stroke: INK, 'stroke-width': 3 }, g);
    frame(g, 420, 360, 260, 190, '#CFE6F5', { people: [[0.2, '#C2352B'], [0.4, '#2E6E5E'], [0.6, '#3D6FA8'], [0.8, '#E39B3A']] });
    clock(g, 830, 330);
    calendar(g, -260, 330, { month: o.month || 'NOVEMBER' });
    // sofa
    el('rect', { x: 120, y: 1010, width: 840, height: 140, rx: 30, fill: '#B5563F', ...S() }, g);
    el('rect', { x: 90, y: 1110, width: 900, height: 140, rx: 30, fill: '#C9674E', ...S() }, g);
    el('rect', { x: 60, y: 1060, width: 90, height: 230, rx: 30, fill: '#B5563F', ...S() }, g);
    el('rect', { x: 930, y: 1060, width: 90, height: 230, rx: 30, fill: '#B5563F', ...S() }, g);
    for (const x of [180, 520]) el('rect', { x, y: 1030, width: 300, height: 90, rx: 24, fill: '#D97C61', ...S(5), opacity: 0.9 }, g);
    for (const x of [110, 950]) el('rect', { x, y: 1280, width: 24, height: 60, fill: '#5A3B2C', ...S(4) }, g);
    // tv on stand (right, off-centre)
    el('rect', { x: 1220, y: 900, width: 300, height: 180, rx: 10, fill: '#2A2A30', ...S() }, g);
    el('rect', { x: 1234, y: 914, width: 272, height: 152, rx: 6, fill: o.tvOff ? '#1C1C22' : '#6FB6E8', class: 'tvscreen' }, g);
    el('rect', { x: 1180, y: 1090, width: 380, height: 210, fill: '#9A6A45', ...S() }, g);
    door(g, -380, 700, 220, 600, '#A9733F');
    fan(g, 540, 130, anim);
    return { floor: 1300, seat: 1220, standY: 1300 };
  };

  SETS.kitchen = (g, o) => {
    wall(g, '#E3F1EC', 1300);
    for (let y = 640; y < 1060; y += 60) el('path', { d: `M ${X0},${y} L ${X0 + XW},${y}`, stroke: '#B9D6CC', 'stroke-width': 3 }, g);
    for (let x = X0; x < X0 + XW; x += 60) el('path', { d: `M ${x},640 L ${x},1060`, stroke: '#B9D6CC', 'stroke-width': 3 }, g);
    floor(g, '#C9C3B8', 1300, 'tile');
    windowGrill(g, 360, 240, 360, 320, { sky: '#B5E0F7' });
    // steel dabbas on shelf
    el('rect', { x: -200, y: 560, width: 520, height: 16, fill: '#9A6A45', ...S(4) }, g);
    for (let i = 0; i < 6; i++) { el('rect', { x: -180 + i * 84, y: 470, width: 70, height: 90, rx: 8, fill: '#CED4DA', ...S(4) }, g); el('ellipse', { cx: -145 + i * 84, cy: 472, rx: 35, ry: 8, fill: '#E9ECEF', stroke: INK, 'stroke-width': 3 }, g); }
    el('rect', { x: 780, y: 560, width: 520, height: 16, fill: '#9A6A45', ...S(4) }, g);
    for (let i = 0; i < 5; i++) el('path', { d: `M ${800 + i * 96},560 L ${806 + i * 96},460 Q ${840 + i * 96},440 ${874 + i * 96},460 L ${880 + i * 96},560 Z`, fill: ['#F2C230', '#C94C3D', '#8DB3D6', '#7BB661', '#E8A04A'][i], ...S(4) }, g);
    // platform
    el('rect', { x: X0, y: 1060, width: XW, height: 40, fill: '#3B3A40', ...S() }, g);
    el('rect', { x: X0, y: 1100, width: XW, height: 200, fill: '#E9DCC4', ...S() }, g);
    for (let x = -300; x < 1500; x += 220) el('rect', { x, y: 1124, width: 190, height: 160, rx: 8, fill: '#D9C7A6', stroke: INK, 'stroke-width': 4 }, g);
    // stove + cooker
    el('rect', { x: 600, y: 1010, width: 300, height: 50, rx: 10, fill: '#2F2F35', ...S(5) }, g);
    el('path', { d: 'M 640,1010 L 650,900 Q 700,880 750,900 L 760,1010 Z', fill: '#C9CED4', ...S(5) }, g);
    el('rect', { x: 690, y: 870, width: 20, height: 34, fill: '#2A2A30', ...S(4) }, g);
    // rice tin
    el('rect', { x: 100, y: 940, width: 150, height: 120, rx: 10, fill: '#C9CED4', ...S(5) }, g);
    el('text', { x: 175, y: 1012, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 30, fill: '#3B3330', text: 'RICE' }, g);
    return { floor: 1300, seat: 1240, standY: 1300 };
  };

  SETS.shop = (g, o) => {
    wall(g, '#FBE3A8', 1300);
    floor(g, '#BFB6A6', 1300, 'tile');
    sign(g, 150, 70, 780, 110, 'SRI RAMESH KIRANA', '#C2352B', '#FFF6E0', 56);
    el('text', { x: 540, y: 220, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 30, fill: '#7A4A20', text: '& General Stores · Siri Nagar' }, g);
    const cols = ['#E8574A', '#F2C230', '#3D8FD1', '#58A55C', '#9B5DC4', '#F08A3E', '#E85A8A'];
    for (let r = 0; r < 4; r++) {
      el('rect', { x: -300, y: 400 + r * 170, width: 1680, height: 16, fill: '#9A6A45', ...S(4) }, g);
      for (let i = 0; i < 26; i++) { const h = 70 + ((i * 13 + r * 7) % 50), w = 46 + (i % 3) * 10; el('rect', { x: -290 + i * 64, y: 400 + r * 170 - h, width: w, height: h, rx: 5, fill: cols[(i + r) % cols.length], stroke: INK, 'stroke-width': 3.5 }, g); }
    }
    // hanging chips strips
    for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) el('rect', { x: 60 + k * 860 + (i % 2) * 6, y: 250 + i * 46, width: 60, height: 40, rx: 6, fill: ['#F2C230', '#3D8FD1'][k], stroke: INK, 'stroke-width': 3 }, g);
    const fg = (f) => {
      // counter (in front of the shopkeeper)
      el('rect', { x: X0, y: 1060, width: XW, height: 400, fill: '#B07A4A', ...S() }, f);
      for (let x = -400; x < 1500; x += 180) el('rect', { x, y: 1090, width: 150, height: 330, rx: 6, fill: '#A06C3F', stroke: INK, 'stroke-width': 3 }, f);
      el('rect', { x: X0, y: 1040, width: XW, height: 30, fill: '#8E5E35', ...S(5) }, f);
      el('rect', { x: 760, y: 960, width: 180, height: 80, rx: 10, fill: '#DDE2E6', ...S(5) }, f);
      el('rect', { x: 790, y: 980, width: 120, height: 36, rx: 6, fill: '#1F3B2A' }, f);
      el('text', { x: 850, y: 1008, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 700, 'font-size': 30, fill: '#7CFC9A', text: '1.000' }, f);
      for (let i = 0; i < 4; i++) el('rect', { x: 140 + i * 70, y: 1000 - (i % 2) * 10, width: 56, height: 44, rx: 6, fill: ['#F2C230', '#E8574A', '#3D8FD1', '#58A55C'][i], stroke: INK, 'stroke-width': 3 }, f);
    };
    // sacks
    for (const [x, c, l] of [[100, '#F0D9A8', 'RICE'], [300, '#E9C46A', 'DAL']]) {
      el('path', { d: `M ${x - 80},1360 Q ${x - 100},1180 ${x - 60},1150 L ${x + 60},1150 Q ${x + 100},1180 ${x + 80},1360 Z`, fill: c, ...S() }, g);
      el('ellipse', { cx: x, cy: 1150, rx: 62, ry: 16, fill: shadeHex(c, -0.1), stroke: INK, 'stroke-width': 4 }, g);
      el('text', { x, y: 1280, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 30, fill: '#6A4A20', text: l }, g);
    }
    return { floor: 1300, seat: 1240, standY: 1300, behindCounter: 1180, fg };
  };

  SETS.office = (g, o) => {
    wall(g, '#EEF2F6', 1300);
    floor(g, '#C7CCD3', 1300, 'wood');
    // glass windows with skyline
    el('rect', { x: -300, y: 200, width: 1700, height: 560, fill: '#BFE3FA', ...S() }, g);
    for (let i = 0; i < 14; i++) { const h = 140 + ((i * 47) % 260); el('rect', { x: -280 + i * 122, y: 760 - h, width: 96, height: h, fill: ['#8FB3CF', '#A6C3D9', '#7FA3BF'][i % 3], stroke: INK, 'stroke-width': 3 }, g); }
    for (let i = 0; i <= 6; i++) el('path', { d: `M ${-300 + i * 283},200 L ${-300 + i * 283},760`, stroke: '#7D8A96', 'stroke-width': 10 }, g);
    sign(g, 380, 90, 320, 80, 'PAISA LABS', '#4F46E5', '#FFFFFF', 46);
    // desks
    for (const x of [-120, 760]) {
      table(g, x, 1100, 440, 200, '#E8E1D4');
      el('rect', { x: x + 120, y: 950, width: 200, height: 130, rx: 10, fill: '#2A2A30', ...S(5) }, g);
      el('rect', { x: x + 132, y: 962, width: 176, height: 106, rx: 6, fill: '#86C5F0' }, g);
      for (let k = 0; k < 4; k++) el('rect', { x: x + 146, y: 976 + k * 22, width: 60 + ((k * 37) % 90), height: 10, rx: 4, fill: '#FFFFFF', opacity: 0.8 }, g);
      el('rect', { x: x + 210, y: 1080, width: 20, height: 22, fill: '#2A2A30' }, g);
    }
    plant(g, 1180, 1160, 1.2);
    // whiteboard with stickies
    el('rect', { x: 440, y: 830, width: 220, height: 150, fill: '#FFFFFF', ...S(5) }, g);
    for (let i = 0; i < 6; i++) el('rect', { x: 456 + (i % 3) * 66, y: 846 + Math.floor(i / 3) * 64, width: 56, height: 52, fill: ['#F7D23E', '#8FD19E', '#F7A6B8'][i % 3], stroke: INK, 'stroke-width': 2.5 }, g);
    return { floor: 1300, seat: 1240, standY: 1300 };
  };

  SETS.canteen = (g, o) => {
    wall(g, '#FFE7C7', 1300, '#F7C98C');
    floor(g, '#C9C3B8', 1300, 'tile');
    sign(g, 260, 80, 560, 100, 'COLLEGE CANTEEN', '#2E6E5E', '#FFF6E0', 48);
    el('rect', { x: 760, y: 260, width: 300, height: 380, rx: 10, fill: '#2F3B33', ...S() }, g);
    [['CHAI', '10'], ['COFFEE', '15'], ['SAMOSA', '15'], ['PUFF', '20'], ['MAGGI', '30'], ['MEALS', '60']].forEach(([a, b], i) => {
      el('text', { x: 790, y: 320 + i * 54, 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 34, fill: '#F6F0E6', text: a }, g);
      el('text', { x: 1030, y: 320 + i * 54, 'text-anchor': 'end', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 34, fill: '#F7D23E', text: '₹' + b }, g);
    });
    windowGrill(g, 80, 280, 300, 340, { sky: '#B5E0F7' });
    el('rect', { x: 420, y: 300, width: 260, height: 200, fill: '#C9A57A', ...S(5) }, g);   // noticeboard
    for (let i = 0; i < 5; i++) el('rect', { x: 436 + (i % 3) * 78, y: 316 + Math.floor(i / 3) * 90, width: 66, height: 76, fill: '#FFFDF5', stroke: INK, 'stroke-width': 2.5, transform: `rotate(${(i % 2 ? 4 : -3)} ${470 + (i % 3) * 78} ${350 + Math.floor(i / 3) * 90})` }, g);
    // counter with tea kettle
    el('rect', { x: 1150, y: 980, width: 500, height: 320, fill: '#B07A4A', ...S() }, g);
    el('path', { d: 'M 1250,980 L 1260,880 Q 1300,860 1340,880 L 1350,980 Z', fill: '#C9CED4', ...S(5) }, g);
    // table
    table(g, 140, 1170, 800, 140, '#E8E1D4');
    return { floor: 1300, seat: 1250, standY: 1300, tableY: 1170 };
  };

  SETS.hod = (g, o) => {
    wall(g, '#E6EEF5', 1300, '#D4E0EA');
    floor(g, '#C9C3B8', 1300, 'tile');
    el('rect', { x: 800, y: 380, width: 280, height: 640, fill: '#9BA6B0', ...S() }, g);   // steel almirah
    el('path', { d: 'M 940,380 L 940,1020', ...S(5) }, g);
    for (const [x, y] of [[150, 300], [420, 300]]) { el('rect', { x, y, width: 220, height: 160, fill: '#FFFDF5', ...S(5) }, g); el('circle', { cx: x + 110, cy: y + 110, r: 22, fill: '#E8B43A', stroke: INK, 'stroke-width': 3 }, g); for (let k = 0; k < 2; k++) el('path', { d: `M ${x + 40},${y + 40 + k * 22} L ${x + 180},${y + 40 + k * 22}`, stroke: '#9B8F80', 'stroke-width': 5 }, g); }
    clock(g, 660, 260, 50);
    // desk
    el('rect', { x: -100, y: 1060, width: 1280, height: 60, rx: 8, fill: '#8E5E35', ...S() }, g);
    el('rect', { x: -60, y: 1120, width: 1200, height: 240, fill: '#A9733F', ...S() }, g);
    el('rect', { x: 380, y: 980, width: 320, height: 80, rx: 6, fill: '#E8D9B5', ...S(5) }, g);
    el('text', { x: 540, y: 1012, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 30, fill: '#3B2A20', text: 'Dr. K. PRASAD' }, g);
    el('text', { x: 540, y: 1046, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 700, 'font-size': 24, fill: '#6A5A4A', text: 'HOD · CSE' }, g);
    for (let i = 0; i < 4; i++) el('rect', { x: 40 + i * 8, y: 1000 - i * 18, width: 200, height: 18, rx: 3, fill: ['#E8574A', '#3D8FD1', '#F2C230', '#58A55C'][i], stroke: INK, 'stroke-width': 3 }, g);
    return { floor: 1300, seat: 1240, standY: 1300, deskY: 1060 };
  };

  SETS.street = (g, o) => {
    const night = o.night;
    el('rect', { x: X0, y: -400, width: XW, height: 1700, fill: night ? '#2D3E66' : '#AEE0F7' }, g);
    if (!night) for (const [x, y] of [[200, 200], [700, 140], [1200, 230]]) el('ellipse', { cx: x, cy: y, rx: 110, ry: 36, fill: '#FFFFFF', opacity: 0.85 }, g);
    const houses = [['#F7D774', -340], ['#F2A07B', 60], ['#A6D49F', 480], ['#9FC6E8', 900], ['#F7B6C8', 1300]];
    houses.forEach(([c, x], i) => {
      const h = 520 + (i % 2) * 120;
      el('rect', { x, y: 1240 - h, width: 380, height: h, fill: c, ...S() }, g);
      el('rect', { x: x - 10, y: 1240 - h - 24, width: 400, height: 30, fill: R.shade(c, -0.2), ...S(5) }, g);
      el('rect', { x: x + 60, y: 1240 - h + 80, width: 110, height: 120, fill: night ? '#F7D774' : '#CFE6F5', ...S(5) }, g);
      el('rect', { x: x + 220, y: 1240 - h + 80, width: 110, height: 120, fill: night ? '#F7D774' : '#CFE6F5', ...S(5) }, g);
      el('rect', { x: x + 140, y: 1040, width: 100, height: 200, fill: '#A9733F', ...S(5) }, g);
      el('text', { x: x + 190, y: 1020, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 26, fill: INK, text: `${10 + i * 2}` }, g);
    });
    el('rect', { x: X0, y: 1240, width: XW, height: 60, fill: '#CFC8BA', ...S(5) }, g);   // footpath
    el('rect', { x: X0, y: 1300, width: XW, height: 1100, fill: '#6F7378' }, g);       // road
    for (let i = -3; i < 12; i++) el('rect', { x: i * 220, y: 1600, width: 120, height: 18, fill: '#F6F0E6' }, g);
    // pole + wires
    el('rect', { x: 960, y: 500, width: 22, height: 760, fill: '#8E8E8E', ...S(4) }, g);
    el('path', { d: `M ${X0},560 Q 400,640 971,540 Q 1300,620 ${X0 + XW},560`, fill: 'none', stroke: INK, 'stroke-width': 3 }, g);
    if (o.sign !== false) { el('rect', { x: 120, y: 1060, width: 12, height: 180, fill: '#7A7A7A' }, g); sign(g, 30, 990, 200, 76, 'SIRI NAGAR', '#2E6E5E', '#FFFFFF', 30); }
    return { floor: 1300, seat: 1240, standY: 1300 };
  };

  SETS.showroom = (g, o) => {
    el('rect', { x: X0, y: -400, width: XW, height: 1700, fill: '#AEE0F7' }, g);
    el('rect', { x: -300, y: 200, width: 1700, height: 1040, fill: '#E9EEF2', ...S() }, g);
    sign(g, 200, 240, 680, 110, 'VEGA MOTORS', '#1F1A17', '#F7D23E', 58);
    el('rect', { x: -200, y: 400, width: 1500, height: 840, fill: '#CFEAF8', ...S() }, g);   // glass
    for (let i = 0; i < 3; i++) el('path', { d: `M ${100 + i * 330},420 L ${40 + i * 330},1220`, stroke: '#FFFFFF', 'stroke-width': 30, opacity: 0.35 }, g);
    // the bike
    const bx = 600, by = 1060;
    el('circle', { cx: bx - 170, cy: by + 70, r: 90, fill: '#2A2A30', ...S() }, g); el('circle', { cx: bx - 170, cy: by + 70, r: 40, fill: '#9BA3AA', ...S(4) }, g);
    el('circle', { cx: bx + 190, cy: by + 70, r: 90, fill: '#2A2A30', ...S() }, g); el('circle', { cx: bx + 190, cy: by + 70, r: 40, fill: '#9BA3AA', ...S(4) }, g);
    el('path', { d: `M ${bx - 170},${by + 70} L ${bx - 60},${by - 40} L ${bx + 110},${by - 40} L ${bx + 190},${by + 70}`, fill: 'none', ...S(12) }, g);
    el('path', { d: `M ${bx - 90},${by - 60} Q ${bx + 10},${by - 150} ${bx + 120},${by - 60} L ${bx + 90},${by - 10} L ${bx - 60},${by - 10} Z`, fill: '#C2352B', ...S() }, g);
    el('path', { d: `M ${bx + 110},${by - 60} L ${bx + 170},${by - 150} L ${bx + 220},${by - 150}`, fill: 'none', ...S(10) }, g);
    el('rect', { x: bx - 160, y: by - 100, width: 120, height: 30, rx: 12, fill: '#2A2A30', ...S(4) }, g);
    sign(g, 780, 700, 300, 110, '₹1,25,000', '#FFFFFF', '#C2352B', 50);
    el('rect', { x: X0, y: 1240, width: XW, height: 60, fill: '#CFC8BA', ...S(5) }, g);
    el('rect', { x: X0, y: 1300, width: XW, height: 1100, fill: '#6F7378' }, g);
    return { floor: 1300, seat: 1240, standY: 1300 };
  };

  SETS.beach = (g, o) => {
    const grd = el('linearGradient', { id: 'sunset', x1: 0, y1: 0, x2: 0, y2: 1 }, g);
    el('stop', { offset: '0%', 'stop-color': '#FFB27A' }, grd); el('stop', { offset: '100%', 'stop-color': '#FFE3A3' }, grd);
    el('rect', { x: X0, y: -400, width: XW, height: 1400, fill: 'url(#sunset)' }, g);
    el('circle', { cx: 760, cy: 760, r: 120, fill: '#FF8A5B', opacity: 0.9 }, g);
    el('rect', { x: X0, y: 840, width: XW, height: 300, fill: '#3E8FB8' }, g);
    for (let i = 0; i < 9; i++) el('path', { d: `M ${-300 + i * 220},${900 + (i % 3) * 60} q 30,-14 60,0 t 60,0`, fill: 'none', stroke: '#BFE6F5', 'stroke-width': 5 }, g);
    el('path', { d: `M ${X0},1120 Q 300,1080 700,1120 T ${X0 + XW},1110 L ${X0 + XW},2400 L ${X0},2400 Z`, fill: '#F2D49A', ...S() }, g);
    // palm
    el('path', { d: 'M -60,1300 Q -40,900 40,640', fill: 'none', stroke: '#8A5A3A', 'stroke-width': 30, 'stroke-linecap': 'round' }, g);
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.5; el('path', { d: `M 40,640 Q ${40 + Math.cos(a) * 120},${640 + Math.sin(a) * 60} ${40 + Math.cos(a) * 220},${640 + Math.sin(a) * 140 + 60}`, fill: 'none', stroke: '#4E8F4A', 'stroke-width': 22, 'stroke-linecap': 'round' }, g); }
    return { floor: 1300, seat: 1240, standY: 1300 };
  };

  SETS.hills = (g, o) => {
    el('rect', { x: X0, y: -400, width: XW, height: 1700, fill: '#BFE6F5' }, g);
    el('path', { d: `M ${X0},900 Q 0,500 400,760 T 1100,620 T ${X0 + XW},800 L ${X0 + XW},1300 L ${X0},1300 Z`, fill: '#7DBB7A', ...S() }, g);
    el('path', { d: `M ${X0},1040 Q 200,820 600,980 T ${X0 + XW},960 L ${X0 + XW},1300 L ${X0},1300 Z`, fill: '#5FA35E', ...S() }, g);
    for (let i = 0; i < 12; i++) el('path', { d: `M ${-300 + i * 160},${1080 - (i % 3) * 30} l 30,-90 l 30,90 z`, fill: '#3F7E45', stroke: INK, 'stroke-width': 3 }, g);
    floor(g, '#C7A878', 1300, 'none');
    // tea stall
    el('rect', { x: 600, y: 880, width: 520, height: 420, fill: '#E9D9B5', ...S() }, g);
    el('path', { d: 'M 560,900 L 1160,900 L 1100,820 L 620,820 Z', fill: '#C2352B', ...S() }, g);
    sign(g, 650, 940, 420, 70, 'ANNA TEA STALL', '#F2C230', '#1F1A17', 34);
    el('path', { d: 'M 700,1180 L 710,1080 Q 750,1060 790,1080 L 800,1180 Z', fill: '#C9CED4', ...S(5) }, g);
    el('rect', { x: -40, y: 1190, width: 520, height: 30, rx: 6, fill: '#8E5E35', ...S(5) }, g);   // bench
    for (const x of [-10, 420]) el('rect', { x, y: 1220, width: 22, height: 90, fill: '#6E4A2E', ...S(4) }, g);
    return { floor: 1300, seat: 1200, standY: 1300 };
  };

  SETS.hospital = (g, o) => {
    wall(g, '#E8F4EE', 1300, '#BFE0CF');
    floor(g, '#D8DDE0', 1300, 'tile');
    sign(g, 340, 160, 400, 90, 'GENERAL WARD', '#2C7A5B', '#FFFFFF', 40);
    door(g, 820, 600, 260, 700, '#7FB3D5');
    el('rect', { x: 860, y: 640, width: 180, height: 120, fill: '#E9F6FF', stroke: INK, 'stroke-width': 4 }, g);
    el('path', { d: 'M 120,900 l 40,0 l 0,-40 l 40,0 l 0,40 l 40,0 l 0,40 l -40,0 l 0,40 l -40,0 l 0,-40 l -40,0 z', fill: '#E0473A', stroke: INK, 'stroke-width': 4 }, g);
    el('rect', { x: -80, y: 1160, width: 700, height: 40, rx: 8, fill: '#3D6FA8', ...S(5) }, g);   // bench
    for (const x of [-50, 560]) el('rect', { x, y: 1200, width: 22, height: 100, fill: '#7A7A7A', ...S(4) }, g);
    tubelight(g, 380, 110);
    return { floor: 1300, seat: 1180, standY: 1300 };
  };

  SETS.flat = (g, o, anim) => {
    wall(g, '#E3E0F2', 1300);
    floor(g, '#C9B99E', 1300, 'wood');
    windowGrill(g, 720, 260, 300, 360, { night: o.night, sky: o.night ? '#2D3E66' : '#A8D8F5', curtain: '#4F7CAC' });
    el('rect', { x: 120, y: 300, width: 200, height: 280, fill: '#1F1A17', ...S(5) }, g);   // poster
    el('circle', { cx: 220, cy: 420, r: 60, fill: '#C2352B' }, g);
    el('text', { x: 220, y: 540, 'text-anchor': 'middle', 'font-family': 'Baloo', 'font-weight': 800, 'font-size': 30, fill: '#F7D23E', text: 'RIDE ON' }, g);
    // mattress on floor + laptop crate
    el('rect', { x: 40, y: 1200, width: 1000, height: 100, rx: 26, fill: '#F3EBDD', ...S() }, g);
    el('rect', { x: 60, y: 1160, width: 220, height: 70, rx: 26, fill: '#FBF7EE', ...S(5) }, g);
    el('rect', { x: 1120, y: 1120, width: 300, height: 180, fill: '#C49A6C', ...S() }, g);
    fan(g, 540, 130, anim);
    return { floor: 1300, seat: 1250, standY: 1300 };
  };

  // abstract paper backdrop (title cards, montages, the app segment)
  SETS.paper = (g, o) => {
    el('rect', { x: X0, y: -400, width: XW, height: 2800, fill: o.color || '#F6EFE2' }, g);
    for (let i = 0; i < 40; i++) el('circle', { cx: X0 + ((i * 211) % XW), cy: (i * 137) % 1920, r: 3 + (i % 4), fill: o.dots || '#E2D3B8', opacity: 0.8 }, g);
    return { floor: 1300, seat: 1240, standY: 1300 };
  };

  window.SETS = SETS;
  window.SETPROPS = { wall, floor, windowGrill, calendar, clock, frame, shelf, plant, door, table, sign };
})();
