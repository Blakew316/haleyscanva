// Export a design as PNG, JPG, PDF or SVG, with pixel size, DPI and colour options.

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return (bytes) => { let c = 0xffffffff; for (const b of bytes) c = t[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
})();

// Write the resolution into the PNG (pHYs chunk, right after the header).
function pngDpi(bytes, dpi) {
  const ppm = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const v = new DataView(chunk.buffer);
  v.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4);
  v.setUint32(8, ppm);
  v.setUint32(12, ppm);
  chunk[16] = 1;
  v.setUint32(17, CRC(chunk.subarray(4, 17)));
  const out = new Uint8Array(bytes.length + 21);
  out.set(bytes.subarray(0, 33));
  out.set(chunk, 33);
  out.set(bytes.subarray(33), 54);
  return out;
}

// Write the resolution into the JPEG's JFIF header.
function jpgDpi(bytes, dpi) {
  if (bytes[2] === 0xff && bytes[3] === 0xe0 && bytes[6] === 0x4a && bytes[7] === 0x46) {
    bytes[13] = 1;
    bytes[14] = dpi >> 8; bytes[15] = dpi & 255;
    bytes[16] = dpi >> 8; bytes[17] = dpi & 255;
  }
  return bytes;
}

function pdfFromJpeg(jpeg, pxW, pxH, ptW, ptH, title) {
  const enc = new TextEncoder();
  const parts = [];
  const offsets = [];
  let len = 0;
  const push = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const obj = (n, ...body) => { offsets[n] = len; push(`${n} 0 obj\n`); body.forEach(push); push('\nendobj\n'); };
  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW.toFixed(2)} ${ptH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream');
  const content = `q ${ptW.toFixed(2)} 0 0 ${ptH.toFixed(2)} 0 0 cm /Im0 Do Q`;
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  obj(6, `<< /Title (${title.replace(/[()\\]/g, ' ')}) /Creator (Lilac Studio) >>`);
  const xref = len;
  push(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`);
  push(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

const toBytes = (canvas, type, quality) => new Promise((res, rej) => canvas.toBlob((b) => (b ? b.arrayBuffer().then((a) => res(new Uint8Array(a))) : rej(new Error('too large'))), type, quality));

function greyscale(canvas) {
  const ctx = canvas.getContext('2d');
  const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) { const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = y; }
  ctx.putImageData(id, 0, 0);
}

// iPhone and iPad refuse canvases above roughly 16.7 million pixels.
export const maxPixels = () => (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)) ? 16_700_000 : 120_000_000);

export const EXT = { png: 'png', jpeg: 'jpg', pdf: 'pdf', svg: 'svg' };

/** @returns {Promise<Blob>} */
export async function exportDesign(ed, { format, width, dpi = 96, transparent = false, quality = 0.92, grey = false, title = 'Design' }) {
  if (format === 'svg') {
    let svg = ed.toSVG({ transparent, width, height: Math.round((width * ed.h) / ed.w) });
    if (grey) svg = svg.replace('<svg ', '<svg style="filter:grayscale(1)" ');
    return new Blob([svg], { type: 'image/svg+xml' });
  }
  const W = Math.max(1, Math.round(width));
  const H = Math.max(1, Math.round((W * ed.h) / ed.w));
  let canvas = ed.renderCanvas({ multiplier: W / ed.w, transparent: format === 'png' && transparent });
  if (canvas.width !== W || canvas.height !== H) {
    // The renderer rounds down; match the size shown in the Export sheet exactly.
    const exact = document.createElement('canvas');
    exact.width = W;
    exact.height = H;
    exact.getContext('2d').drawImage(canvas, 0, 0, W, H);
    canvas = exact;
  }
  if (grey) greyscale(canvas);
  if (format === 'png') return new Blob([pngDpi(await toBytes(canvas, 'image/png'), dpi)], { type: 'image/png' });
  const jpeg = jpgDpi(await toBytes(canvas, 'image/jpeg', quality), dpi);
  if (format === 'jpeg') return new Blob([jpeg], { type: 'image/jpeg' });
  return pdfFromJpeg(jpeg, canvas.width, canvas.height, (canvas.width / dpi) * 72, (canvas.height / dpi) * 72, title);
}
