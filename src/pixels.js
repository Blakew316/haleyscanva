// Pixel tools for photos: magic erase, magic fill and automatic background removal.
// All work on RGBA data in place and return how many pixels changed.

const matcher = (d, i, tol) => {
  const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
  const t = tol * 255;
  return (j) => Math.abs(d[j] - r) <= t && Math.abs(d[j + 1] - g) <= t && Math.abs(d[j + 2] - b) <= t && Math.abs(d[j + 3] - a) <= t + 40;
};

function region(d, w, h, x, y, tol, contiguous) {
  const start = (y * w + x) * 4;
  const ok = matcher(d, start, tol);
  const mask = new Uint8Array(w * h);
  if (!contiguous) {
    for (let p = 0; p < w * h; p++) if (ok(p * 4)) mask[p] = 1;
    return mask;
  }
  const stack = [x, y];
  while (stack.length) {
    const cy = stack.pop();
    const cx = stack.pop();
    let l = cx;
    while (l >= 0 && !mask[cy * w + l] && ok((cy * w + l) * 4)) l--;
    l++;
    let r = cx;
    while (r < w && !mask[cy * w + r] && ok((cy * w + r) * 4)) r++;
    if (r <= l) continue;
    for (let i = l; i < r; i++) mask[cy * w + i] = 1;
    for (const ny of [cy - 1, cy + 1]) {
      if (ny < 0 || ny >= h) continue;
      let open = false;
      for (let i = l; i < r; i++) {
        const free = !mask[ny * w + i] && ok((ny * w + i) * 4);
        if (free && !open) stack.push(i, ny);
        open = free;
      }
    }
  }
  return mask;
}

function paint(d, mask, fill) {
  let n = 0;
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue;
    const i = p * 4;
    if (fill) { d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; d[i + 3] = 255; }
    else d[i + 3] = 0;
    n++;
  }
  return n;
}

export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Erase (fill = null) or recolour (fill = [r,g,b]) the area matching the tapped pixel. */
export function magic(d, w, h, { x, y, tol = 0.18, contiguous = true, fill = null }) {
  if (x < 0 || y < 0 || x >= w || y >= h) return 0;
  if (!fill && d[(y * w + x) * 4 + 3] === 0) return 0;
  return paint(d, region(d, w, h, x, y, tol, contiguous), fill);
}

/** Remove a plain backdrop by flooding in from the four corners. */
export function autoBackground(d, w, h, tol = 0.14, fill = null) {
  let n = 0;
  for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) n += magic(d, w, h, { x, y, tol, contiguous: true, fill });
  return n;
}

/** Recolour everything that is still visible (a silhouette of the cut-out). */
export function fillVisible(d, w, h, fill) {
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) { d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; n++; }
  return n;
}
