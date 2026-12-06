/* The template library: layouts × color themes × font pairings. Every design is plain editable objects,
   and photo spots are frames that take a picture with one tap. */

const G = (a, b, ang = 45) => ({ g: [a, b], a: ang });
const CLEAR = 'rgba(0,0,0,0)';

// bg, headline ink, secondary ink, accent, soft decoration, paper, text on accent
const TH = {
  lilac: { bg: G('#efe6ff', '#fbd5e5', 30), ink: '#3f2a7a', sub: '#6a4bc4', acc: '#8e6fe0', soft: '#cdb9f5', paper: '#ffffff', on: '#ffffff' },
  blush: { bg: '#fdeef0', ink: '#7a3550', sub: '#b0607c', acc: '#e58aa6', soft: '#f8cdd8', paper: '#ffffff', on: '#ffffff' },
  sage: { bg: '#eef2e8', ink: '#34493a', sub: '#5f7a63', acc: '#8fae8b', soft: '#cfdcc8', paper: '#fbfcf8', on: '#ffffff' },
  navy: { bg: G('#141d38', '#27365f', 60), ink: '#f6e7c1', sub: '#d9c48a', acc: '#d4af61', soft: '#3b4c7c', paper: '#1c2747', on: '#141d38' },
  terra: { bg: '#f7ebe1', ink: '#6b3524', sub: '#a5573c', acc: '#cf7b5a', soft: '#eecbb6', paper: '#fffaf5', on: '#ffffff' },
  mono: { bg: '#f6f5f3', ink: '#1d1d1f', sub: '#55555a', acc: '#1d1d1f', soft: '#dddbd6', paper: '#ffffff', on: '#ffffff' },
  ocean: { bg: G('#dff3f8', '#c9e2f6', 40), ink: '#12445c', sub: '#2f7391', acc: '#2f8fb3', soft: '#a9d6e6', paper: '#ffffff', on: '#ffffff' },
  sunset: { bg: G('#ffd9a8', '#f7a3b5', 50), ink: '#6a2145', sub: '#a03a5a', acc: '#e8587a', soft: '#ffe9cf', paper: '#fff8f0', on: '#ffffff' },
  noir: { bg: '#17151c', ink: '#ffffff', sub: '#f3b7cb', acc: '#f08fb0', soft: '#3a3445', paper: '#24212c', on: '#17151c' },
  peach: { bg: G('#ffeeda', '#ffd9c7', 70), ink: '#7c3f24', sub: '#b96a45', acc: '#f29a6b', soft: '#ffd2b5', paper: '#fffaf4', on: '#ffffff' },
  mint: { bg: '#e6f6ef', ink: '#1f5a4a', sub: '#3d8a74', acc: '#56b99c', soft: '#bfe8da', paper: '#ffffff', on: '#ffffff' },
  berry: { bg: G('#8a2257', '#c2436f', 40), ink: '#ffffff', sub: '#ffd6e4', acc: '#ffc94d', soft: '#a8356a', paper: '#fff6fa', on: '#7a1d4c', pi: '#7a1d4c', ps: '#b0406f', pa: '#c2436f' },
  cream: { bg: '#f6efe3', ink: '#4a3a2a', sub: '#8a7256', acc: '#b9976a', soft: '#e6d8c0', paper: '#fffdf8', on: '#ffffff' },
  forest: { bg: '#20382c', ink: '#f3ecd8', sub: '#c9d6b4', acc: '#e0b860', soft: '#365845', paper: '#284536', on: '#20382c' },
  xmas: { bg: '#f8f1e4', ink: '#8c1f28', sub: '#2f6146', acc: '#c0392b', soft: '#cfe0cf', paper: '#fffdf7', on: '#ffffff' },
  spooky: { bg: G('#1c1230', '#3a1f55', 80), ink: '#ff9d2e', sub: '#e9d7ff', acc: '#ff7a1a', soft: '#4a2d6e', paper: '#2a1a44', on: '#1c1230' },
  gold: { bg: '#fbf8f1', ink: '#3b3222', sub: '#8d7a4f', acc: '#c5a253', soft: '#eadfc4', paper: '#ffffff', on: '#ffffff' },
  sky: { bg: G('#e3f0ff', '#f1e6ff', 30), ink: '#274472', sub: '#5578b0', acc: '#7aa5e6', soft: '#c6dbf7', paper: '#ffffff', on: '#ffffff' },
  candy: { bg: '#fff3c9', ink: '#d6336c', sub: '#1a9c9c', acc: '#ff6f91', soft: '#a8e6e0', paper: '#ffffff', on: '#ffffff' },
  autumn: { bg: '#f5e6d0', ink: '#6e2f14', sub: '#a25a1f', acc: '#d9822b', soft: '#ecc98f', paper: '#fff9ef', on: '#ffffff' },
  usa: { bg: '#f7f4ee', ink: '#1f3a6e', sub: '#b22234', acc: '#b22234', soft: '#c9d6ee', paper: '#ffffff', on: '#ffffff' },
};

// h: [font, weight, italic, width per letter, line height, largest size]   s: small caps line   b: body   i: second line
const FP = {
  elegant: { h: ['Playfair Display', '500', 1, 0.47, 1.1, 15], s: ['Montserrat', '600'], b: ['Montserrat', '400'], i: ['Playfair Display', '400', 1] },
  script: { h: ['Great Vibes', '400', 0, 0.4, 1.1, 22], s: ['Montserrat', '500'], b: ['Cormorant Garamond', '500'], i: ['Cormorant Garamond', '500', 1] },
  modern: { h: ['Montserrat', '800', 0, 0.62, 1.05, 14], s: ['Montserrat', '600'], b: ['Montserrat', '400'] },
  classic: { h: ['Cinzel', '600', 0, 0.68, 1.12, 12], s: ['Lato', '700'], b: ['Lato', '400'], i: ['Cormorant Garamond', '500', 1] },
  fun: { h: ['Fredoka', '700', 0, 0.56, 1.05, 16], s: ['Nunito', '800'], b: ['Nunito', '600'] },
  bold: { h: ['Anton', '400', 0, 0.46, 1.08, 24], s: ['Inter', '700'], b: ['Inter', '500'] },
  hand: { h: ['Caveat', '700', 0, 0.4, 1.0, 20], s: ['Quicksand', '700'], b: ['Quicksand', '500'] },
  retro: { h: ['Lobster', '400', 0, 0.45, 1.1, 18], s: ['Josefin Sans', '600'], b: ['Josefin Sans', '400'] },
  chic: { h: ['Bodoni Moda', '500', 0, 0.5, 1.08, 15], s: ['Jost', '500'], b: ['Jost', '400'], i: ['Bodoni Moda', '400', 1] },
  soft: { h: ['Dancing Script', '700', 0, 0.42, 1.1, 20], s: ['Raleway', '600'], b: ['Raleway', '500'] },
  luxe: { h: ['Cormorant Garamond', '600', 0, 0.45, 1.05, 17], s: ['Tenor Sans', '400'], b: ['Tenor Sans', '400'], i: ['Cormorant Garamond', '500', 1] },
  pop: { h: ['Bangers', '400', 0, 0.46, 1.08, 24], s: ['Poppins', '700'], b: ['Poppins', '400'] },
  brush: { h: ['Pacifico', '400', 0, 0.5, 1.2, 16], s: ['Poppins', '700'], b: ['Poppins', '400'] },
  type: { h: ['Special Elite', '400', 0, 0.6, 1.15, 12], s: ['Courier Prime', '700'], b: ['Courier Prime', '400'] },
  merry: { h: ['Mountains of Christmas', '700', 0, 0.44, 1.1, 20], s: ['Lato', '700'], b: ['Lato', '400'] },
  eerie: { h: ['Creepster', '400', 0, 0.48, 1.1, 22], s: ['Special Elite', '400'], b: ['Special Elite', '400'] },
  sweet: { h: ['Sacramento', '400', 0, 0.36, 1.05, 24], s: ['Josefin Sans', '600'], b: ['Josefin Sans', '400'] },
  slab: { h: ['Alfa Slab One', '400', 0, 0.6, 1.08, 14], s: ['Roboto Slab', '700'], b: ['Roboto Slab', '400'] },
  deco: { h: ['Limelight', '400', 0, 0.58, 1.1, 14], s: ['Poiret One', '400'], b: ['Josefin Sans', '400'] },
  fancy: { h: ['Parisienne', '400', 0, 0.4, 1.1, 20], s: ['Cinzel', '500'], b: ['EB Garamond', '400'], i: ['EB Garamond', '400', 1] },
};

const SIZES = {
  sq: [1080, 1080], port: [1080, 1350], story: [1080, 1920], pin: [1000, 1500], cover: [1640, 924], yt: [1280, 720],
  strip: [1200, 300], fb: [1640, 624], li: [1584, 396], email: [1200, 400], card: [1500, 2100], cardL: [2100, 1500],
  flyer: [1275, 1650], biz: [1050, 600], label: [900, 900], tag: [750, 1050], coupon: [1500, 700], wine: [900, 1200],
};

// ---------- building blocks ----------
const C = (cx, cy, r, fill, opacity = 1) => ({ t: 'circle', x: cx - r, y: cy - r, r, fill, opacity });
const SH = (shape, cx, cy, s, fill, opacity = 1) => ({ t: 'shape', shape, x: cx - s / 2, y: cy - s / 2, w: s, h: s, fill, opacity });
const RC = (x, y, w, h, fill, o = {}) => ({ t: 'rect', x, y, w, h, fill, ...o });
const FR = (shape, x, y, w, h, fill) => ({ t: 'frame', shape, x, y, w, h, fill });
const tx = (text, size, f, fill, o = {}) => ({ t: 'text', text, size, font: f[0], weight: f[1] || '400', italic: !!f[2], fill, align: 'center', fit: true, ...o });
const longest = (text) => Math.max(...text.split('\n').map((l) => l.length), 1);
const fitTo = (text, size, w, per) => Math.min(size, w / (longest(text) * per));

/** The usual run of text: small line, headline, rule, second line, details, button. */
function parts(c, w, o = {}) {
  const { u, f, th, copy } = c;
  const k = o.scale || 1;
  const align = o.align || 'center';
  const left = align === 'left';
  const ink = o.ink || (o.paper && th.pi) || th.ink;
  const sub = o.sub || (o.paper && th.ps) || th.sub;
  const acc = o.acc || (o.paper && th.pa) || th.acc;
  const out = [];
  if (copy.e) out.push(tx(copy.e, 9 * u * k, ['system-ui'], ink, { align, fit: false }));
  if (o.orn) out.push({ t: 'shape', shape: o.orn, w: 9 * u * k, h: 9 * u * k, fill: acc, left });
  if (copy.k) out.push(tx(copy.k.toUpperCase(), fitTo(copy.k, 2.9 * u * k, w, 1.02), f.s, sub, { align, spacing: 300 }));
  out.push(tx(copy.h, fitTo(copy.h, (o.cap || f.h[5]) * u * k, w, f.h[3]), f.h, ink, { align, lh: f.h[4] }));
  if (o.rule !== false && (copy.s || copy.b)) out.push({ t: 'rect', w: 12 * u * k, h: Math.max(2, 0.4 * u * k), rx: u, fill: acc, left });
  if (copy.s) out.push(tx(copy.s, fitTo(copy.s, 4.3 * u * k, w, 0.5), f.i || f.b, o.subInk || ink, { align, lh: 1.25 }));
  if (copy.b) out.push(tx(copy.b, fitTo(copy.b, 3.3 * u * k, w, 0.54), f.b, sub, { align, lh: 1.5 }));
  if (copy.cta) out.push({ t: 'pill', text: copy.cta.toUpperCase(), size: 2.5 * u * k, f: f.s, fill: o.pill || acc, ink: o.pillInk || th.on, left });
  return out;
}

/** Stack parts in a column centered on `cy`, shrinking the lot if it would not fit in `maxH`. */
function col(x, w, cy, gap, list, maxH = Infinity) {
  list = list.filter(Boolean);
  const hOf = (p) => (p.t === 'text' ? p.text.split('\n').length * p.size * 1.13 * (p.lh || 1.16) : p.t === 'pill' ? p.size * 2.7 : p.h);
  let total = list.reduce((a, p) => a + hOf(p), 0) + gap * (list.length - 1);
  const k = Math.min(1, maxH / total);
  if (k < 1) {
    for (const p of list) { if (p.size) p.size *= k; else { p.w *= k; p.h *= k; } }
    gap *= k;
    total *= k;
  }
  let y = cy - total / 2;
  const out = [];
  for (const { left, ...p } of list) {
    const ph = hOf(p);
    if (p.t === 'text') out.push({ ...p, x, y, w, size: Math.round(p.size) });
    else if (p.t === 'pill') {
      const pw = Math.min(w, p.text.length * p.size * 0.98 + p.size * 3.4);
      const px = left ? x : x + (w - pw) / 2;
      out.push(RC(px, y, pw, ph, p.fill, { rx: ph / 2 }));
      out.push(tx(p.text, Math.round(p.size), p.f, p.ink, { x: px, y: y + (ph - p.size * 1.13) / 2, w: pw, spacing: 160 }));
    } else out.push({ ...p, x: left ? x : x + (w - p.w) / 2, y });
    y += ph + gap;
  }
  return out;
}

// ---------- layouts ----------
const L = {
  centered({ W, H, m, u, th, o }, c) {
    return [
      C(0, 0, 0.34 * m, th.soft, 0.6), C(W, H, 0.42 * m, th.acc, 0.22),
      SH(o.orn || 'sparkle', W - 15 * u, 15 * u, 8 * u, th.acc, 0.9), SH(o.orn || 'sparkle', 14 * u, H - 14 * u, 5.5 * u, th.acc, 0.7),
      ...col(0.1 * W, 0.8 * W, H / 2, 3 * u, parts(c, 0.8 * W), 0.78 * H),
    ];
  },
  framed({ W, H, u, th, o }, c) {
    return [
      RC(4 * u, 4 * u, W - 8 * u, H - 8 * u, CLEAR, { stroke: th.acc, sw: Math.max(2, 0.4 * u) }),
      RC(5.6 * u, 5.6 * u, W - 11.2 * u, H - 11.2 * u, CLEAR, { stroke: th.soft, sw: Math.max(1, 0.18 * u) }),
      ...col(0.14 * W, 0.72 * W, H / 2, 3 * u, parts(c, 0.72 * W, { orn: o.orn || 'flower' }), 0.74 * H),
    ];
  },
  panel({ W, H, m, u, th, land, o }, c) {
    const [px, py, pw, ph] = land ? [0.14 * W, 0.12 * H, 0.72 * W, 0.76 * H] : [0.1 * W, 0.14 * H, 0.8 * W, 0.72 * H];
    return [
      C(px, py + 2 * u, 0.2 * m, th.acc, 0.8), SH(o.orn || 'flower', px + pw, py + ph, 30 * u, th.soft), C(px + pw - 2 * u, py, 0.09 * m, th.soft),
      RC(px, py, pw, ph, th.paper, { rx: 4 * u, opacity: 0.94 }),
      ...col(px + 0.09 * pw, 0.82 * pw, H / 2, 3 * u, parts(c, 0.82 * pw, { paper: 1 }), 0.84 * ph),
    ];
  },
  photoTop({ W, H, u, th, land }, c) {
    if (land) return [FR('rect', 0, 0, 0.46 * W, H, th.soft), ...col(0.52 * W, 0.42 * W, H / 2, 3 * u, parts(c, 0.42 * W, { align: 'left' }), 0.8 * H)];
    return [FR('rect', 0, 0, W, 0.52 * H, th.soft), ...col(0.1 * W, 0.8 * W, 0.76 * H, 2.6 * u, parts(c, 0.8 * W, { scale: 0.85 }), 0.4 * H)];
  },
  photoFull({ W, H, u, th }, c) {
    return [
      FR('rect', 0, 0, W, H, th.soft),
      RC(0.08 * W, 0.6 * H, 0.84 * W, 0.32 * H, th.paper, { rx: 3 * u, opacity: 0.94 }),
      ...col(0.14 * W, 0.72 * W, 0.76 * H, 2.2 * u, parts(c, 0.72 * W, { scale: 0.7, paper: 1 }), 0.26 * H),
    ];
  },
  arch({ W, H, m, u, th, land }, c) {
    if (land) {
      const ah = 0.76 * H, aw = ah * 0.72;
      return [C(0.1 * W + aw, 0.2 * H, 0.12 * m, th.acc, 0.5), FR('arch', 0.08 * W, 0.12 * H, aw, ah, th.soft), ...col(0.14 * W + aw, 0.78 * W - aw, H / 2, 3 * u, parts(c, 0.78 * W - aw, { align: 'left' }), 0.8 * H)];
    }
    return [
      C(0.8 * W, 0.12 * H, 0.14 * m, th.acc, 0.45), C(0.18 * W, 0.46 * H, 0.1 * m, th.soft, 0.9),
      FR('arch', 0.22 * W, 0.07 * H, 0.56 * W, 0.45 * H, th.soft),
      ...col(0.1 * W, 0.8 * W, 0.76 * H, 2.6 * u, parts(c, 0.8 * W, { scale: 0.85 }), 0.38 * H),
    ];
  },
  circlePhoto({ W, H, m, u, th, land, o }, c) {
    if (land) {
      const r = 0.36 * H;
      return [C(0.1 * W + r, H / 2, r + 2.4 * u, th.acc), FR(o.mask || 'circle', 0.1 * W, H / 2 - r, 2 * r, 2 * r, th.soft), ...col(0.16 * W + 2 * r, 0.76 * W - 2 * r, H / 2, 3 * u, parts(c, 0.76 * W - 2 * r, { align: 'left' }), 0.8 * H)];
    }
    const r = 0.27 * m, cy = 0.3 * H;
    return [
      C(W / 2, cy, r + 2.4 * u, th.acc), FR(o.mask || 'circle', W / 2 - r, cy - r, 2 * r, 2 * r, th.soft),
      SH('sparkle', W / 2 + r, cy - r, 8 * u, th.acc),
      ...col(0.1 * W, 0.8 * W, 0.76 * H, 2.6 * u, parts(c, 0.8 * W, { scale: 0.85 }), 0.38 * H),
    ];
  },
  collage({ W, H, u, th, land }, c) {
    const g = 1.6 * u;
    if (land) {
      const [x, y, w, h] = [5 * u, 5 * u, 0.56 * W - 5 * u, H - 10 * u];
      const a = w * 0.6;
      return [
        FR('rounded', x, y, a, h, th.soft), FR('rounded', x + a + g, y, w - a - g, (h - g) / 2, th.soft), FR('rounded', x + a + g, y + (h + g) / 2, w - a - g, (h - g) / 2, th.soft),
        ...col(0.61 * W, 0.34 * W, H / 2, 3 * u, parts(c, 0.34 * W, { align: 'left' }), 0.8 * H),
      ];
    }
    const [x, y, w, h] = [6 * u, 6 * u, W - 12 * u, 0.58 * H - 6 * u];
    const a = w * 0.58;
    return [
      FR('rounded', x, y, a, h, th.soft), FR('rounded', x + a + g, y, w - a - g, (h - g) / 2, th.soft), FR('rounded', x + a + g, y + (h + g) / 2, w - a - g, (h - g) / 2, th.soft),
      ...col(0.1 * W, 0.8 * W, 0.8 * H, 2.4 * u, parts(c, 0.8 * W, { scale: 0.8 }), 0.34 * H),
    ];
  },
  polaroid({ W, H, m, u, th }, c) {
    const pw = 0.72 * m, ph = pw * 1.2, px = (W - pw) / 2, py = (H - ph) / 2;
    return [
      C(px, py + ph, 0.16 * m, th.acc, 0.5), SH('star4', px + pw, py, 16 * u, th.acc),
      RC(px, py, pw, ph, '#ffffff', { stroke: th.soft, sw: Math.max(1, 0.2 * u) }),
      FR('rect', px + 0.06 * pw, py + 0.06 * pw, 0.88 * pw, 0.88 * pw, th.soft),
      ...col(px + 0.06 * pw, 0.88 * pw, py + 0.94 * pw + (ph - 0.94 * pw) / 2, u, [tx(c.copy.h, fitTo(c.copy.h, 7 * u, 0.88 * pw, 0.42), c.f.h, '#3a3445')], ph - pw),
    ];
  },
  bold({ W, H, m, u, th }, c) {
    c.bg = th.acc;
    return [
      C(W, 0, 0.32 * m, th.on, 0.14), C(0, H, 0.4 * m, th.on, 0.1), SH('star4', W - 14 * u, H - 14 * u, 9 * u, th.on, 0.85),
      ...col(0.08 * W, 0.84 * W, H / 2, 3 * u, parts(c, 0.84 * W, { ink: th.on, sub: th.on, subInk: th.on, acc: th.on, pill: th.on, pillInk: th.acc }), 0.8 * H),
    ];
  },
  split({ W, H, m, u, th, land, o }, c) {
    if (land) {
      return [
        RC(0, 0, 0.38 * W, H, th.acc), C(0.19 * W, H / 2, 0.26 * m, th.on, 0.16), SH(o.orn || 'bloom', 0.19 * W, H / 2, 0.34 * m, th.on, 0.95),
        ...col(0.44 * W, 0.5 * W, H / 2, 3 * u, parts(c, 0.5 * W, { align: 'left' }), 0.8 * H),
      ];
    }
    return [
      RC(0, 0, W, 0.38 * H, th.acc), C(W / 2, 0.19 * H, 0.17 * m, th.on, 0.16), SH(o.orn || 'bloom', W / 2, 0.19 * H, 0.24 * m, th.on, 0.95),
      ...col(0.1 * W, 0.8 * W, 0.69 * H, 2.8 * u, parts(c, 0.8 * W, { align: 'left', scale: 0.9 }), 0.52 * H),
    ];
  },
  badge({ W, H, m, u, th, o }, c) {
    const dots = [[0.1, 0.1], [0.9, 0.1], [0.06, 0.5], [0.94, 0.5], [0.1, 0.9], [0.9, 0.9], [0.5, 0.05], [0.5, 0.95], [0.28, 0.2], [0.72, 0.8]];
    return [
      ...dots.map(([a, b], i) => SH(o.orn || 'star4', a * W, b * H, (i % 2 ? 4 : 6) * u, i % 3 ? th.acc : th.soft, 0.8)),
      SH(o.seal || 'scallop20', W / 2, H / 2, 0.84 * m, th.acc), C(W / 2, H / 2, 0.37 * m, th.paper),
      ...col(W / 2 - 0.27 * m, 0.54 * m, H / 2, 2.2 * u, parts(c, 0.54 * m, { scale: 0.78, paper: 1 }), 0.52 * m),
    ];
  },
  minimal({ W, H, u, th, o }, c) {
    return [
      RC(10 * u, 10 * u, 14 * u, Math.max(3, 0.6 * u), th.acc, { rx: u }),
      SH(o.orn || 'leaf', W - 17 * u, H - 17 * u, 16 * u, th.soft),
      ...col(10 * u, W - 20 * u, H / 2, 3 * u, parts(c, W - 20 * u, { align: 'left', rule: false }), 0.68 * H),
    ];
  },
  strip({ W, H, u, th, f, copy, o }) {
    const w = 0.6 * W;
    return [
      C(0.03 * W, 0.6 * H, 0.7 * H, th.soft, 0.55), C(0.98 * W, 0.2 * H, 0.62 * H, th.acc, 0.28),
      SH(o.orn || 'flower', 0.11 * W, H / 2, 38 * u, th.acc), SH(o.orn || 'flower', 0.89 * W, H / 2, 30 * u, th.paper, 0.9),
      ...col(0.2 * W, w, H / 2, 5 * u, [
        tx(copy.h, fitTo(copy.h, 30 * u, w, f.h[3]), f.h, th.ink),
        copy.k && tx(copy.k.toUpperCase(), fitTo(copy.k, 7 * u, w, 1.02), f.s, th.sub, { spacing: 300 }),
      ], 0.8 * H),
    ];
  },
  bizcard({ W, H, u, th, f, copy }) {
    const w = 0.5 * W;
    return [
      RC(0, 0, 0.34 * W, H, th.acc), C(0.17 * W, H / 2, 20 * u, th.on, 0.16),
      ...col(0, 0.34 * W, H / 2, 0, [tx(copy.m, 30 * u, f.h, th.on, { fit: false })]),
      ...col(0.41 * W, w, H / 2, 3.2 * u, [
        tx(copy.h, fitTo(copy.h, 10 * u, w, f.h[3]), f.h, th.ink, { align: 'left' }),
        tx(copy.k.toUpperCase(), fitTo(copy.k, 3.6 * u, w, 1.02), f.s, th.sub, { align: 'left', spacing: 300 }),
        { t: 'rect', w: 14 * u, h: Math.max(2, 0.5 * u), rx: u, fill: th.acc, left: true },
        tx(copy.b, fitTo(copy.b, 4.2 * u, w, 0.54), f.b, th.sub, { align: 'left', lh: 1.5 }),
      ], 0.8 * H),
    ];
  },
  list({ W, H, u, th, f, copy }) {
    const rows = copy.rows;
    const top = 0.3 * H, rh = (0.56 * H) / rows.length, size = Math.min(3.6 * u, rh * 0.42);
    return [
      C(W, 0, 22 * u, th.soft, 0.7), C(0, H, 18 * u, th.acc, 0.25),
      ...col(0.1 * W, 0.8 * W, 0.16 * H, 2 * u, [
        copy.k && tx(copy.k.toUpperCase(), fitTo(copy.k, 2.6 * u, 0.8 * W, 1.02), f.s, th.sub, { spacing: 300 }),
        tx(copy.h, fitTo(copy.h, Math.min(12, f.h[5]) * u, 0.8 * W, f.h[3]), f.h, th.ink),
      ], 0.22 * H),
      RC(W / 2 - 6 * u, 0.265 * H, 12 * u, Math.max(2, 0.4 * u), th.acc, { rx: u }),
      ...rows.flatMap(([name, price], i) => [
        tx(name, size, f.b, th.ink, { x: 0.12 * W, y: top + i * rh, w: 0.54 * W, align: 'left' }),
        tx(price, size, f.s, th.sub, { x: 0.68 * W, y: top + i * rh, w: 0.2 * W, align: 'right' }),
        RC(0.12 * W, top + i * rh + size * 1.9, 0.76 * W, Math.max(1, 0.14 * u), th.soft),
      ]),
      copy.b && tx(copy.b, fitTo(copy.b, 2.8 * u, 0.8 * W, 0.54), f.i || f.b, th.sub, { x: 0.1 * W, y: 0.9 * H, w: 0.8 * W }),
    ].filter(Boolean);
  },
  label({ W, H, m, u, th, o }, c) {
    c.bg = th.paper;
    return [
      SH(o.seal || 'scallop20', W / 2, H / 2, 0.96 * m, th.acc), C(W / 2, H / 2, 0.4 * m, th.paper),
      ...col(W / 2 - 0.29 * m, 0.58 * m, H / 2, 2.2 * u, parts(c, 0.58 * m, { scale: 0.8, orn: o.orn, paper: 1 }), 0.56 * m),
    ];
  },
};

// ---------- the designs ----------
// [category, name, size, layout, theme, fonts, copy, options]
const D = [
  // Social
  ['Social', 'New Arrivals', 'sq', 'photoTop', 'lilac', 'modern', { k: 'Just landed', h: 'New Arrivals', s: 'Fresh pieces for spring', cta: 'Shop now' }],
  ['Social', 'Flash Sale', 'sq', 'bold', 'berry', 'bold', { k: 'This weekend only', h: 'FLASH\nSALE', s: 'Up to 50% off everything', cta: 'Shop the sale' }],
  ['Social', 'Daily Quote', 'sq', 'framed', 'cream', 'elegant', { h: 'Do small things\nwith great love', b: 'A LITTLE REMINDER' }],
  ['Social', 'Giveaway', 'sq', 'badge', 'candy', 'fun', { k: 'Enter to win', h: 'Giveaway', s: 'Follow, like and tag a friend', b: 'Winner announced Friday' }],
  ['Social', 'Kind Words', 'sq', 'panel', 'sage', 'luxe', { k: 'Kind words', h: '“Absolutely\nbeautiful work”', b: 'Sarah M.' }],
  ['Social', 'Coming Soon', 'sq', 'centered', 'noir', 'chic', { k: 'Something new', h: 'Coming Soon', s: 'Stay tuned' }],
  ['Social', 'Meet the Maker', 'port', 'circlePhoto', 'blush', 'script', { k: 'Meet the maker', h: 'Hello, I’m Haley', b: 'Handmade goods made with love\nin my little home studio' }],
  ['Social', 'Product Spotlight', 'port', 'arch', 'terra', 'luxe', { k: 'Product spotlight', h: 'The Linen Tote', s: 'Hand-stitched · $48', cta: 'Order yours' }],
  ['Social', 'Tip of the Day', 'sq', 'split', 'ocean', 'modern', { k: 'Tip no. 12', h: 'Water in the\nmorning', b: 'Plants drink best before\nthe heat of the day' }, { orn: 'drop' }],
  ['Social', 'We’re Open', 'sq', 'badge', 'mint', 'retro', { k: 'Come on in', h: 'We’re Open', s: 'Tuesday – Saturday', b: '10 am – 6 pm' }, { seal: 'scallop12', orn: 'circle' }],
  ['Social', 'Back in Stock', 'sq', 'bold', 'lilac', 'pop', { k: 'You asked', h: 'BACK IN\nSTOCK', s: 'Your favorites have returned', cta: 'Grab yours' }],
  ['Social', 'Weekend Moments', 'sq', 'collage', 'mono', 'modern', { k: 'Lately', h: 'Weekend Moments' }],
  ['Social', 'Thank You Followers', 'sq', 'centered', 'sunset', 'brush', { k: 'Thank you for', h: '1,000', s: 'followers' }, { orn: 'heart' }],
  ['Social', 'Free Shipping', 'port', 'bold', 'ocean', 'bold', { k: 'All weekend', h: 'FREE\nSHIPPING', s: 'On every order over $35', cta: 'Start shopping' }],
  ['Social', 'Workshop', 'port', 'photoTop', 'sage', 'classic', { k: 'Join the class', h: 'Wreath Workshop', s: 'Saturday, May 4 · 2 pm', b: 'All materials included · $40', cta: 'Save a seat' }],
  ['Social', 'Good Morning', 'sq', 'centered', 'peach', 'hand', { h: 'Good morning', s: 'Make today lovely' }, { orn: 'sun' }],
  ['Social', 'Recipe Card', 'port', 'photoTop', 'cream', 'hand', { k: 'From my kitchen', h: 'Lemon Lavender Cake', b: 'Prep 20 min · Bake 35 min · Serves 8' }],
  ['Social', 'Monday Motivation', 'sq', 'minimal', 'mono', 'chic', { k: 'Monday motivation', h: 'Start where\nyou are', b: 'Use what you have.\nDo what you can.' }, { orn: 'sparkle' }],
  ['Social', 'Self Care', 'sq', 'panel', 'blush', 'soft', { k: 'Gentle reminder', h: 'Rest is\nproductive', b: 'Take the slow morning' }, { orn: 'heart' }],
  ['Social', 'New Episode', 'sq', 'split', 'noir', 'modern', { k: 'Episode 24', h: 'Finding Your\nCreative Voice', b: 'Out now, wherever you listen' }, { orn: 'star8' }],
  ['Social', 'Last Chance', 'port', 'bold', 'autumn', 'slab', { k: 'Ends tonight', h: 'LAST\nCHANCE', s: 'Fall favorites, 30% off', cta: 'Shop now' }],
  ['Social', 'Custom Orders', 'sq', 'framed', 'lilac', 'fancy', { k: 'Now booking', h: 'Custom Orders', s: 'Made just for you', b: 'Message me to get started' }, { orn: 'bloom' }],
  ['Social', 'Fun Fact', 'sq', 'badge', 'sky', 'fun', { k: 'Did you know', h: 'Fun Fact', b: 'Lavender has been loved\nfor 2,500 years' }, { seal: 'cloud', orn: 'star4' }],
  ['Social', 'Pinterest Idea', 'pin', 'photoTop', 'terra', 'elegant', { k: 'Home ideas', h: '10 Cozy\nReading Nooks', b: 'Small spaces, big comfort', cta: 'Read more' }],
  ['Social', 'Pinterest Checklist', 'pin', 'list', 'mint', 'modern', { k: 'Printable', h: 'Spring Cleaning', rows: [['Kitchen', 'Day 1'], ['Bedrooms', 'Day 2'], ['Bathrooms', 'Day 3'], ['Closets', 'Day 4'], ['Garage', 'Day 5'], ['Garden', 'Day 6']], b: 'One room at a time' }],
  ['Social', 'Announcement', 'sq', 'centered', 'gold', 'deco', { k: 'Big news', h: 'We’re Moving', s: 'New studio, same heart', b: 'Opening June 1 · 12 Maple Street' }],

  // Stories
  ['Stories', 'New Post', 'story', 'arch', 'lilac', 'elegant', { k: 'New post', h: 'Spring Collection', s: 'Tap to see more' }],
  ['Stories', 'Story Sale', 'story', 'bold', 'candy', 'pop', { k: 'Today only', h: '40%\nOFF', s: 'Everything in the shop', cta: 'Swipe up' }],
  ['Stories', 'Quote Story', 'story', 'framed', 'navy', 'luxe', { h: 'She believed\nshe could,\nso she did', b: 'SAVE FOR LATER' }, { orn: 'star4' }],
  ['Stories', 'Behind the Scenes', 'story', 'photoFull', 'mono', 'modern', { k: 'Behind the scenes', h: 'Studio Day', b: 'Packing orders with coffee in hand' }],
  ['Stories', 'Ask Me Anything', 'story', 'panel', 'sky', 'fun', { k: 'Ask me anything', h: 'Q & A', s: 'Send your questions', b: 'Answers go up tonight' }, { orn: 'speech2' }],
  ['Stories', 'Story Collage', 'story', 'collage', 'blush', 'script', { k: 'This week', h: 'Little Joys' }],
  ['Stories', 'Countdown', 'story', 'centered', 'sunset', 'bold', { k: 'Launching in', h: '3 DAYS', s: 'Set your reminder' }, { orn: 'star4' }],
  ['Stories', 'New Video', 'story', 'circlePhoto', 'noir', 'bold', { k: 'New video', h: 'WATCH NOW', s: 'Link in bio' }],
  ['Stories', 'Morning Routine', 'story', 'photoTop', 'sage', 'soft', { k: 'Slow living', h: 'My Morning Routine', b: 'Tea, sunlight and a quiet start' }],
  ['Stories', 'Shop Update', 'story', 'split', 'terra', 'chic', { k: 'Shop update', h: 'Friday\nat Noon', b: 'Twelve new pieces,\none of each', cta: 'Set a reminder' }, { orn: 'sparkle' }],
  ['Stories', 'Weekend Plans', 'story', 'minimal', 'cream', 'hand', { k: 'This weekend', h: 'Farmers market,\nflowers &\na good book' }, { orn: 'flower' }],
  ['Stories', 'Customer Love', 'story', 'badge', 'blush', 'sweet', { k: 'Customer love', h: 'Five stars', b: '“The prettiest package\nI have ever opened”' }, { orn: 'heart', seal: 'scallop12' }],
  ['Stories', 'Polaroid Story', 'story', 'polaroid', 'peach', 'hand', { h: 'summer, lately' }],
  ['Stories', 'This or That', 'story', 'list', 'candy', 'fun', { k: 'Tap your pick', h: 'This or That', rows: [['Coffee', 'Tea'], ['Sunrise', 'Sunset'], ['Beach', 'Mountains'], ['Sweet', 'Savory'], ['Books', 'Movies']] }],

  // Banners
  ['Banners', 'Boutique Banner', 'strip', 'strip', 'blush', 'script', { h: 'Rose & Thread', k: 'Handmade boutique' }, { orn: 'bloom' }],
  ['Banners', 'Bakery Banner', 'strip', 'strip', 'peach', 'brush', { h: 'Sweet Crumbs', k: 'Small-batch bakery' }, { orn: 'scallop12' }],
  ['Banners', 'Sale Banner', 'strip', 'strip', 'berry', 'bold', { h: 'SUMMER SALE', k: 'Up to 50% off' }, { orn: 'burst' }],
  ['Banners', 'Candle Shop Banner', 'strip', 'strip', 'cream', 'luxe', { h: 'Ember & Oak', k: 'Hand-poured candles' }, { orn: 'drop' }],
  ['Banners', 'Holiday Banner', 'strip', 'strip', 'xmas', 'merry', { h: 'Happy Holidays', k: 'Gifts made by hand' }, { orn: 'star8' }],
  ['Banners', 'Facebook Cover', 'fb', 'strip', 'ocean', 'modern', { h: 'Coastal Home', k: 'Decor · Gifts · Good days' }, { orn: 'sun' }],
  ['Banners', 'LinkedIn Banner', 'li', 'strip', 'navy', 'classic', { h: 'HALEY DESIGN CO', k: 'Brand & print studio' }, { orn: 'star4' }],
  ['Banners', 'Email Header', 'email', 'strip', 'sage', 'elegant', { h: 'The Garden Letter', k: 'Notes from the studio' }, { orn: 'leaf' }],
  ['Banners', 'Blog Header', 'cover', 'centered', 'sage', 'elegant', { k: 'The journal', h: 'Slow Sundays', s: 'Recipes, rooms and little rituals' }, { orn: 'leaf' }],
  ['Banners', 'Video Thumbnail', 'yt', 'split', 'candy', 'pop', { k: 'New video', h: 'HOME\nTOUR', b: 'Every room, before and after' }, { orn: 'house' }],
  ['Banners', 'Photo Banner', 'cover', 'photoTop', 'mono', 'chic', { k: 'Portfolio', h: 'Haley Rose\nPhotography', b: 'Weddings · Families · Portraits' }],
  ['Banners', 'Craft Fair Banner', 'cover', 'panel', 'terra', 'retro', { k: 'Find us at', h: 'The Spring Craft Fair', s: 'Booth 14 · April 20 & 21' }, { orn: 'daisy' }],
  ['Banners', 'Channel Art', 'yt', 'bold', 'lilac', 'fun', { k: 'New videos every Friday', h: 'Crafting with Haley', s: 'DIY · Decor · Everyday joy' }],
  ['Banners', 'Shop Cover Photo', 'cover', 'collage', 'cream', 'luxe', { k: 'Welcome to', h: 'The Linen\nCupboard', b: 'Table linens made to last' }],

  // Invitations
  ['Invitations', 'Wedding Invitation', 'card', 'framed', 'gold', 'script', { k: 'Together with their families', h: 'Olivia & James', s: 'request the pleasure of your company', b: 'Saturday, the tenth of June\nat four o’clock in the afternoon\nRosewood Gardens' }, { orn: 'bloom' }],
  ['Invitations', 'Bridal Shower', 'card', 'panel', 'blush', 'fancy', { k: 'Please join us for a', h: 'Bridal Shower', s: 'honoring Emily Grace', b: 'Sunday, May 19 · 11 am\nThe Magnolia Room\nRSVP to Anna by May 5' }, { orn: 'bloom' }],
  ['Invitations', 'Baby Sprinkle', 'card', 'badge', 'sky', 'fun', { k: 'You’re invited to a', h: 'Baby Sprinkle', s: 'for Megan & baby boy', b: 'Saturday, March 9 · 2 pm' }, { seal: 'cloud', orn: 'star4' }],
  ['Invitations', 'Birthday Party', 'card', 'centered', 'candy', 'pop', { k: 'Let’s celebrate', h: 'LILY IS\nTURNING 7', s: 'Cake, games and a bounce house', b: 'Saturday, August 3 · 1 pm\n24 Orchard Lane' }, { orn: 'star' }],
  ['Invitations', 'Dinner Party', 'card', 'minimal', 'noir', 'chic', { k: 'You are invited', h: 'A Dinner\nParty', b: 'Friday, October 11 · 7 pm\nThe Whitfield home\nCocktail attire' }, { orn: 'moon' }],
  ['Invitations', 'Graduation Party', 'card', 'framed', 'navy', 'classic', { k: 'Class of 2027', h: 'ETHAN\nBROOKS', s: 'is graduating', b: 'Join us to celebrate\nJune 14 · 5 pm · 8 Elm Court' }, { orn: 'star' }],
  ['Invitations', 'Housewarming', 'card', 'split', 'sage', 'hand', { k: 'New home, new memories', h: 'Housewarming\nParty', b: 'Saturday, September 7 · 4 pm\n31 Willow Way\nJust bring yourself' }, { orn: 'house' }],
  ['Invitations', 'Garden Party', 'card', 'panel', 'mint', 'soft', { k: 'Join us for a', h: 'Garden Party', s: 'Tea, flowers and good company', b: 'Sunday, June 2 · 3 pm\nThe Hartley garden' }, { orn: 'daisy' }],
  ['Invitations', 'Engagement Party', 'card', 'circlePhoto', 'cream', 'luxe', { k: 'She said yes', h: 'Anna & Michael', s: 'are engaged', b: 'Celebrate with us\nSaturday, July 20 · 6 pm' }],
  ['Invitations', 'Save the Date Photo', 'card', 'photoFull', 'mono', 'script', { k: 'Save the date', h: 'Grace & Henry', b: '09 · 21 · 2027 · Charleston' }],
  ['Invitations', 'Anniversary', 'card', 'framed', 'berry', 'elegant', { k: 'Celebrating', h: '25 Years', s: 'of Linda & Robert', b: 'Saturday, November 16 · 6 pm\nThe Lakehouse' }, { orn: 'heart' }],
  ['Invitations', 'Girls’ Night', 'card', 'bold', 'berry', 'brush', { k: 'Clear your calendar', h: 'Girls’ Night', s: 'Snacks, sips and a good movie', b: 'Friday · 7 pm · Haley’s place' }],
  ['Invitations', 'Retirement Party', 'card', 'centered', 'ocean', 'slab', { k: 'The adventure begins', h: 'Happy\nRetirement', s: 'Join us in celebrating Tom', b: 'Friday, May 31 · 5 pm\nHarbor Grill' }, { orn: 'sun' }],
  ['Invitations', 'Kids’ Party', 'card', 'badge', 'candy', 'fun', { k: 'Come and play', h: 'Max is 4!', s: 'Dinosaurs, cake and fun', b: 'Sunday, April 14 · 11 am' }, { orn: 'star', seal: 'burst' }],
  ['Invitations', 'Brunch Invite', 'card', 'arch', 'peach', 'sweet', { k: 'You’re invited', h: 'Sunday Brunch', b: 'June 9 · 10:30 am\nWaffles, fruit and mimosas' }],

  // Cards
  ['Cards', 'Thank You Card', 'cardL', 'centered', 'lilac', 'script', { h: 'Thank you', s: 'so very much' }, { orn: 'heart' }],
  ['Cards', 'Happy Birthday Card', 'card', 'centered', 'candy', 'brush', { k: 'Wishing you a', h: 'Happy\nBirthday', s: 'and the best year yet' }, { orn: 'star' }],
  ['Cards', 'Congratulations', 'card', 'badge', 'gold', 'elegant', { k: 'So happy for you', h: 'Congrats', s: 'You did it' }, { orn: 'sparkle' }],
  ['Cards', 'Get Well Soon', 'cardL', 'panel', 'mint', 'hand', { k: 'Sending love', h: 'Get well soon', s: 'Thinking of you every day' }, { orn: 'daisy' }],
  ['Cards', 'Thinking of You', 'card', 'minimal', 'blush', 'soft', { k: 'Just a note', h: 'Thinking\nof you' }, { orn: 'heart' }],
  ['Cards', 'With Sympathy', 'card', 'minimal', 'cream', 'luxe', { h: 'With deepest\nsympathy', b: 'Holding you close in our thoughts' }, { orn: 'leaf' }],
  ['Cards', 'Love You', 'card', 'framed', 'berry', 'sweet', { h: 'Love you', s: 'more than words' }, { orn: 'heart' }],
  ['Cards', 'New Baby', 'cardL', 'badge', 'sky', 'soft', { k: 'Welcome to the world', h: 'Hello, baby', s: 'So much love already' }, { seal: 'cloud', orn: 'star4' }],
  ['Cards', 'Photo Thank You', 'cardL', 'photoTop', 'cream', 'script', { k: 'From our family', h: 'Thank you', b: 'Your kindness means the world to us' }],
  ['Cards', 'Welcome Home', 'card', 'split', 'terra', 'retro', { k: 'So glad you’re here', h: 'Welcome\nHome' }, { orn: 'house' }],
  ['Cards', 'Good Luck', 'card', 'centered', 'forest', 'slab', { k: 'You’ve got this', h: 'Good\nLuck', s: 'Cheering you on' }, { orn: 'clover' }],
  ['Cards', 'Teacher Thank You', 'card', 'panel', 'candy', 'hand', { k: 'To the best teacher', h: 'Thank you', s: 'for helping me grow' }, { orn: 'star' }],

  // Flyers
  ['Flyers', 'Grand Opening', 'flyer', 'bold', 'sunset', 'bold', { k: 'Join the celebration', h: 'GRAND\nOPENING', s: 'Saturday, June 1 · 10 am', b: 'Free gift for the first 50 guests\n12 Maple Street', cta: 'See you there' }],
  ['Flyers', 'Craft Fair', 'flyer', 'photoTop', 'terra', 'retro', { k: 'Handmade & local', h: 'Spring Craft Fair', s: 'April 20 & 21 · 9 am – 4 pm', b: 'Riverside Park Pavilion · Free entry' }],
  ['Flyers', 'Bake Sale Flyer', 'flyer', 'badge', 'peach', 'brush', { k: 'Sweet treats for a good cause', h: 'Bake Sale', s: 'Saturday · 9 am – noon', b: 'Lincoln Elementary' }, { seal: 'scallop12', orn: 'heart' }],
  ['Flyers', 'Yoga Class', 'flyer', 'arch', 'sage', 'luxe', { k: 'New this spring', h: 'Morning Yoga', s: 'Tuesdays & Thursdays · 7 am', b: 'All levels welcome · First class free', cta: 'Book a mat' }],
  ['Flyers', 'Open House', 'flyer', 'photoTop', 'navy', 'modern', { k: 'Open house', h: '24 Orchard Lane', s: 'Sunday · 1 – 4 pm', b: '4 bed · 3 bath · 2,400 sq ft\nCall Haley · 555 0142' }],
  ['Flyers', 'Lost Pet', 'flyer', 'circlePhoto', 'mono', 'bold', { k: 'Please help', h: 'LOST DOG', s: 'Answers to Biscuit', b: 'Last seen near Maple Park\nCall 555 0142 · Reward offered' }],
  ['Flyers', 'Moving Sale', 'flyer', 'bold', 'candy', 'pop', { k: 'Everything must go', h: 'MOVING\nSALE', s: 'Saturday & Sunday · 8 am', b: 'Furniture · Toys · Books · Decor\n31 Willow Way' }],
  ['Flyers', 'Book Club', 'flyer', 'minimal', 'cream', 'type', { k: 'First Thursday of the month', h: 'Book Club', b: 'This month: a novel, a pot of tea\nand plenty of opinions\nCorner Cafe · 7 pm' }, { orn: 'bookmark' }],
  ['Flyers', 'Live Music', 'flyer', 'split', 'noir', 'deco', { k: 'Friday night', h: 'Live Music', b: 'The Porch Lights\nDoors at 7 · Show at 8\nThe Blue Room' }, { orn: 'star8' }],
  ['Flyers', 'Farmers Market', 'flyer', 'panel', 'forest', 'hand', { k: 'Every Saturday', h: 'Farmers Market', s: 'Fresh · Local · In season', b: '8 am – 1 pm · Town Square' }, { orn: 'leaf' }],
  ['Flyers', 'Price List', 'flyer', 'list', 'lilac', 'elegant', { k: 'Services', h: 'Price List', rows: [['Custom banner', '$45'], ['Logo design', '$120'], ['Invitation suite', '$85'], ['Social media kit', '$60'], ['Business cards', '$35'], ['Photo retouching', '$25']], b: 'Every order made with care' }],
  ['Flyers', 'Cafe Menu', 'flyer', 'list', 'cream', 'luxe', { k: 'Fresh daily', h: 'The Menu', rows: [['Lavender latte', '5'], ['Honey oat cappuccino', '5'], ['Lemon scone', '4'], ['Almond croissant', '4.5'], ['Avocado toast', '9'], ['Granola bowl', '8'], ['Quiche of the day', '10']], b: 'Ask about today’s specials' }],
  ['Flyers', 'Class Schedule', 'flyer', 'list', 'sage', 'modern', { k: 'Studio', h: 'Class Schedule', rows: [['Monday · Flow', '6 pm'], ['Tuesday · Sculpt', '7 am'], ['Wednesday · Restore', '6 pm'], ['Thursday · Flow', '7 am'], ['Saturday · Open studio', '9 am']], b: 'Drop-ins welcome' }],
  ['Flyers', 'Fundraiser', 'flyer', 'centered', 'ocean', 'classic', { k: 'An evening to give back', h: 'Charity Gala', s: 'Dinner · Auction · Dancing', b: 'Saturday, October 5 · 6 pm\nThe Grand Hall' }],
  ['Flyers', 'Babysitting', 'flyer', 'badge', 'sky', 'fun', { k: 'Caring & reliable', h: 'Babysitter', s: 'Evenings and weekends', b: 'Call Emma · 555 0142' }, { orn: 'heart' }],

  // Business
  ['Business', 'Business Card', 'biz', 'bizcard', 'lilac', 'modern', { m: 'H', h: 'Haley Woods', k: 'Designer & maker', b: '555 0142\nhello@lilacstudio.com\nlilacstudio.com' }],
  ['Business', 'Elegant Business Card', 'biz', 'bizcard', 'gold', 'luxe', { m: 'R', h: 'Rose & Thread', k: 'Handmade boutique', b: '555 0142\nhello@roseandthread.com\n@roseandthread' }],
  ['Business', 'Bold Business Card', 'biz', 'bizcard', 'noir', 'bold', { m: 'S', h: 'STUDIO NINE', k: 'Photo & film', b: '555 0142\nbook@studionine.com\nstudionine.com' }],
  ['Business', 'Fresh Business Card', 'biz', 'bizcard', 'sage', 'elegant', { m: 'G', h: 'Green Thumb', k: 'Garden design', b: '555 0142\nhello@greenthumb.com\ngreenthumb.com' }],
  ['Business', 'Gift Certificate', 'cardL', 'framed', 'gold', 'elegant', { k: 'A gift for you', h: 'Gift Certificate', s: 'To: ____________   From: ____________', b: 'Amount: ____________   Valid until: ____________' }, { orn: 'sparkle' }],
  ['Business', 'Coupon', 'coupon', 'split', 'berry', 'bold', { k: 'Thank-you coupon', h: '20% OFF', b: 'Your next order · Code THANKYOU' }, { orn: 'seal' }],
  ['Business', 'Loyalty Card', 'biz', 'centered', 'peach', 'brush', { k: 'Buy 9, get 1 free', h: 'Coffee Club', b: '○  ○  ○  ○  ○  ○  ○  ○  ○  ★' }],
  ['Business', 'Appointment Card', 'biz', 'minimal', 'blush', 'chic', { k: 'Your next visit', h: 'Appointment', b: 'Date: ______________   Time: ________' }, { orn: 'bloom' }],
  ['Business', 'Opening Hours', 'port', 'list', 'navy', 'classic', { k: 'We are open', h: 'HOURS', rows: [['Monday', 'Closed'], ['Tuesday', '10 – 6'], ['Wednesday', '10 – 6'], ['Thursday', '10 – 8'], ['Friday', '10 – 8'], ['Saturday', '9 – 5'], ['Sunday', '12 – 4']] }],
  ['Business', 'Care Instructions', 'port', 'minimal', 'sage', 'luxe', { k: 'Made to last', h: 'Care\nInstructions', b: 'Wash cold with like colors\nLay flat to dry\nIron on low if needed\nLove for years' }, { orn: 'leaf' }],
  ['Business', 'Round Logo', 'label', 'label', 'mono', 'luxe', { k: 'Est. 2024', h: 'Rose & Co', b: 'HANDMADE GOODS' }, { seal: 'circle' }],
  ['Business', 'Now Booking', 'sq', 'photoFull', 'blush', 'chic', { k: 'Now booking', h: 'Fall Sessions', b: 'Limited dates · Message to reserve' }],
  ['Business', 'Packing Slip Note', 'port', 'panel', 'lilac', 'hand', { k: 'A note from me', h: 'Thank you for\nyour order', b: 'Every piece is packed by hand.\nI hope it makes you smile.', s: 'Haley' }, { orn: 'heart' }],
  ['Business', 'Review Request', 'sq', 'badge', 'gold', 'modern', { k: 'Happy with your order?', h: 'Leave a Review', b: 'It helps my small shop grow' }, { orn: 'star' }],

  // Holidays
  ['Holidays', 'Merry Christmas', 'card', 'framed', 'xmas', 'merry', { k: 'Wishing you a very', h: 'Merry Christmas', s: 'and a happy New Year', b: 'With love, the Woods family' }, { orn: 'star8' }],
  ['Holidays', 'Holiday Sale', 'sq', 'bold', 'xmas', 'bold', { k: 'Gifts for everyone', h: 'HOLIDAY\nSALE', s: '25% off through Sunday', cta: 'Shop gifts' }],
  ['Holidays', 'Happy New Year', 'sq', 'centered', 'navy', 'deco', { k: 'Cheers to', h: 'Happy New Year', s: 'May it be your best yet' }, { orn: 'star4' }],
  ['Holidays', 'Valentine’s Day', 'sq', 'badge', 'berry', 'sweet', { k: 'Happy', h: 'Valentine’s Day', s: 'With all my heart' }, { orn: 'heart', seal: 'scallop12' }],
  ['Holidays', 'Easter Brunch', 'card', 'panel', 'mint', 'soft', { k: 'Join us for', h: 'Easter Brunch', s: 'Egg hunt at eleven', b: 'Sunday, April 20 · 10 am\nThe Hartley home' }, { orn: 'daisy' }],
  ['Holidays', 'Mother’s Day', 'port', 'arch', 'blush', 'script', { k: 'Happy Mother’s Day', h: 'Love you, Mom', b: 'Thank you for everything' }],
  ['Holidays', 'Father’s Day', 'sq', 'split', 'navy', 'slab', { k: 'Happy Father’s Day', h: 'Best Dad\nEver', b: 'Thanks for all you do' }, { orn: 'star' }],
  ['Holidays', 'Fourth of July', 'sq', 'badge', 'usa', 'slab', { k: 'Happy', h: '4th of July', s: 'Cookout at six', b: 'Fireworks at dusk' }, { orn: 'star', seal: 'star8' }],
  ['Holidays', 'Halloween Party', 'card', 'centered', 'spooky', 'eerie', { k: 'You’re invited to a', h: 'Halloween\nParty', s: 'Costumes required', b: 'October 31 · 7 pm\n13 Raven Road' }, { orn: 'moon' }],
  ['Holidays', 'Thanksgiving', 'card', 'framed', 'autumn', 'elegant', { k: 'Join us for', h: 'Thanksgiving\nDinner', s: 'Grateful for you', b: 'Thursday, November 27 · 3 pm' }, { orn: 'leaf' }],
  ['Holidays', 'Hanukkah', 'sq', 'centered', 'sky', 'classic', { k: 'Wishing you a', h: 'Happy Hanukkah', s: 'Love, light and peace' }, { orn: 'star6' }],
  ['Holidays', 'Christmas Photo Card', 'cardL', 'photoTop', 'xmas', 'script', { k: 'Merry & bright', h: 'Happy Holidays', b: 'Love, the Woods family · 2027' }],
  ['Holidays', 'New Year Sale', 'story', 'bold', 'gold', 'modern', { k: 'New year, new finds', h: 'NEW YEAR\nSALE', s: '30% off storewide', cta: 'Shop now' }],
  ['Holidays', 'Spring Sale', 'sq', 'panel', 'mint', 'brush', { k: 'Fresh for the season', h: 'Spring Sale', s: '20% off florals', cta: 'Shop spring' }, { orn: 'daisy' }],
  ['Holidays', 'Summer Sale', 'sq', 'bold', 'sunset', 'pop', { k: 'Hot deals', h: 'SUMMER\nSALE', s: 'Up to 40% off', cta: 'Dive in' }],
  ['Holidays', 'Back to School', 'sq', 'badge', 'candy', 'hand', { k: 'Ready, set', h: 'Back to School', s: 'First day photos', b: 'Class of 2038' }, { orn: 'star', seal: 'burst' }],
  ['Holidays', 'Fall Market', 'flyer', 'photoTop', 'autumn', 'retro', { k: 'Pumpkins, cider & crafts', h: 'Fall Market', s: 'October 12 · 9 am – 3 pm', b: 'Town Square · Free entry' }],
  ['Holidays', 'Gift Tag', 'tag', 'framed', 'xmas', 'merry', { k: 'To', h: 'Someone\nSpecial', b: 'FROM: ____________' }, { orn: 'star8' }],

  // Labels
  ['Labels', 'Handmade Label', 'label', 'label', 'lilac', 'script', { k: 'Handmade', h: 'with love', b: 'BY HALEY' }],
  ['Labels', 'Thank You Sticker', 'label', 'label', 'blush', 'brush', { h: 'Thank\nyou', b: 'FOR YOUR ORDER' }, { seal: 'scallop12' }],
  ['Labels', 'Candle Label', 'label', 'label', 'cream', 'luxe', { k: 'Hand-poured', h: 'Lavender\n& Honey', b: 'SOY CANDLE · 8 OZ' }, { seal: 'circle' }],
  ['Labels', 'Jam Jar Label', 'label', 'label', 'berry', 'hand', { k: 'Homemade', h: 'Strawberry\nJam', b: 'SUMMER 2027' }, { seal: 'scallop12' }],
  ['Labels', 'Soap Label', 'label', 'label', 'sage', 'classic', { k: 'Natural', h: 'OAT & MILK', b: 'HANDMADE SOAP' }, { seal: 'octagon' }],
  ['Labels', 'Sale Sticker', 'label', 'label', 'candy', 'bold', { k: 'Today', h: '50%\nOFF' }, { seal: 'burst' }],
  ['Labels', 'Product Tag', 'tag', 'minimal', 'mono', 'chic', { k: 'One of a kind', h: 'Linen\nNapkins', b: 'Set of four · $32' }, { orn: 'tag' }],
  ['Labels', 'Wine Label', 'wine', 'framed', 'noir', 'luxe', { k: 'Reserve', h: 'Maison Rosé', s: 'Vintage 2027', b: '750 ML' }, { orn: 'leaf' }],
  ['Labels', 'Return Address', 'email', 'strip', 'gold', 'fancy', { h: 'The Woods Family', k: '24 Orchard Lane · Springfield' }, { orn: 'leaf' }],
  ['Labels', 'Honey Label', 'label', 'label', 'autumn', 'retro', { k: 'Raw & local', h: 'Wildflower\nHoney', b: 'NET WT 12 OZ' }, { seal: 'hexagon' }],
  ['Labels', 'Baked With Love', 'label', 'label', 'peach', 'sweet', { k: 'Baked', h: 'with love', b: 'FROM MY KITCHEN' }, { seal: 'scallop20', orn: 'heart' }],
  ['Labels', 'Fragile Sticker', 'label', 'label', 'usa', 'slab', { k: 'Handle with care', h: 'FRAGILE', b: 'THANK YOU' }, { seal: 'seal' }],

  // Photo
  ['Photo', 'Photo Collage', 'sq', 'collage', 'lilac', 'elegant', { k: 'Our favorites', h: 'Summer 2027' }],
  ['Photo', 'Polaroid', 'port', 'polaroid', 'cream', 'hand', { h: 'best day ever' }],
  ['Photo', 'Family Photo Card', 'cardL', 'collage', 'sage', 'script', { k: 'With love from', h: 'The Woods\nFamily', b: 'Emma · Jack · Lily · Biscuit' }],
  ['Photo', 'Memory Board', 'story', 'collage', 'peach', 'sweet', { k: 'A year of', h: 'Sweet Memories' }],
  ['Photo', 'Travel Postcard', 'cover', 'photoTop', 'ocean', 'retro', { k: 'Greetings from', h: 'Santorini', b: 'Wish you were here' }],
  ['Photo', 'Arch Portrait', 'port', 'arch', 'cream', 'luxe', { k: 'Portrait', h: 'Golden Hour' }],
  ['Photo', 'Circle Portrait', 'sq', 'circlePhoto', 'lilac', 'soft', { h: 'Hello, sunshine' }],
  ['Photo', 'Photo Quote', 'sq', 'photoFull', 'mono', 'elegant', { h: 'Collect moments,\nnot things' }],
  ['Photo', 'Year in Review', 'story', 'collage', 'navy', 'deco', { k: 'Year in review', h: 'Best of 2027' }],
  ['Photo', 'Pet Portrait', 'sq', 'circlePhoto', 'candy', 'fun', { k: 'Meet', h: 'Biscuit', b: 'Good boy since 2021' }, { mask: 'scallop12' }],
  ['Photo', 'Heart Photo', 'sq', 'circlePhoto', 'blush', 'sweet', { h: 'You & me' }, { mask: 'heart' }],
  ['Photo', 'Photo Poster', 'flyer', 'photoFull', 'sunset', 'bold', { k: 'Summer memories', h: 'BEACH DAYS', b: 'July 2027' }],
  ['Photo', 'Wide Photo Strip', 'cover', 'collage', 'mono', 'chic', { k: 'Portfolio', h: 'Selected\nWork', b: '2027' }],
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const GEN_TEMPLATES = D.map(([cat, name, size, layout, theme, fonts, copy, o = {}]) => {
  const [W, H] = SIZES[size];
  const wide = W / H > 1.9 || layout === 'bizcard';
  const c = { W, H, m: Math.min(W, H), u: (wide || W > H ? H : W) / 100, land: W > H * 1.15, th: TH[theme], f: FP[fonts], copy, o, bg: TH[theme].bg };
  const items = L[layout](c, c).map((it) => {
    const out = {};
    for (const [k, v] of Object.entries(it)) out[k] = typeof v === 'number' ? Math.round(v * 100) / 100 : v;
    return out;
  });
  return { id: `g-${slug(name)}`, cat, name, w: W, h: H, bg: c.bg, items };
});
