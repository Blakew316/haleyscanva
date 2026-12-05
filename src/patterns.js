// Repeating background patterns, drawn on a small tile. spec = { p: kind, c: [paper, ink] }.
import { SHAPES } from './data.js';

const cache = new Map();

export function patternTile(kind, [paper, ink], s = 120) {
  const key = `${kind}|${paper}|${ink}|${s}`;
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const x = cv.getContext('2d');
  x.fillStyle = paper;
  x.fillRect(0, 0, s, s);
  x.fillStyle = x.strokeStyle = ink;
  x.lineCap = x.lineJoin = 'round';
  const shape = (id, cx, cy, size) => {
    const d = SHAPES.find((q) => q.id === id).d;
    x.save();
    x.translate(cx - size / 2, cy - size / 2);
    x.scale(size / 100, size / 100);
    x.fill(new Path2D(d));
    x.restore();
  };
  const two = (id) => { shape(id, s * 0.25, s * 0.25, s * 0.26); shape(id, s * 0.75, s * 0.75, s * 0.26); };
  if (kind === 'dots') for (const [a, b] of [[0.25, 0.25], [0.75, 0.75]]) { x.beginPath(); x.arc(s * a, s * b, s * 0.09, 0, 7); x.fill(); }
  if (kind === 'stripes') x.fillRect(0, 0, s / 2, s);
  if (kind === 'diagonal') {
    x.lineWidth = s * 0.2;
    x.lineCap = 'butt';
    for (const o of [-1, 0, 1]) { x.beginPath(); x.moveTo(o * s - s * 0.2, s * 1.2); x.lineTo(o * s + s * 1.2, -s * 0.2); x.stroke(); }
  }
  if (kind === 'grid') { x.fillRect(0, 0, s, s * 0.05); x.fillRect(0, 0, s * 0.05, s); }
  if (kind === 'checks') { x.globalAlpha = 0.5; x.fillRect(0, 0, s, s / 2); x.fillRect(0, 0, s / 2, s); }
  if (kind === 'waves' || kind === 'zigzag') {
    x.lineWidth = s * 0.06;
    for (const y of [0.25, 0.75]) {
      x.beginPath();
      for (let i = -4; i <= s + 4; i += kind === 'waves' ? 2 : s / 4) {
        const v = kind === 'waves' ? Math.sin((i / s) * Math.PI * 2) : (Math.round(i / (s / 4)) % 2 ? -1 : 1);
        x.lineTo(i, s * y + v * s * 0.09);
      }
      x.stroke();
    }
  }
  if (kind === 'confetti') {
    [[0.18, 0.2, 0.5], [0.62, 0.14, 2.1], [0.82, 0.48, 1.2], [0.36, 0.56, 2.8], [0.14, 0.8, 1.7], [0.64, 0.82, 0.3]].forEach(([a, b, r], i) => {
      x.save(); x.translate(s * a, s * b); x.rotate(r); x.globalAlpha = i % 2 ? 0.55 : 1; x.fillRect(-s * 0.06, -s * 0.022, s * 0.12, s * 0.044); x.restore();
    });
  }
  if (kind === 'hearts') two('heart');
  if (kind === 'stars') two('star');
  if (kind === 'flowers') two('flower');
  if (kind === 'scallop') {
    x.lineWidth = s * 0.05;
    for (const [a, b] of [[0.5, 0], [0, 0.5], [1, 0.5], [0.5, 1], [0, 0], [1, 0]]) { x.beginPath(); x.arc(s * a, s * b, s * 0.5, 0, Math.PI); x.stroke(); }
  }
  cache.set(key, cv);
  return cv;
}

const urls = new Map();
export function patternCss(spec) {
  const key = spec.p + spec.c.join();
  if (!urls.has(key)) urls.set(key, patternTile(spec.p, spec.c, 48).toDataURL());
  return `url(${urls.get(key)}) 0 0 / 24px 24px`;
}
