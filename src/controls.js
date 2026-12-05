// Reusable inspector and panel controls.
import { h, uid } from './dom.js';
import { icon } from './icons.js';
import { fillCss } from './editor.js';
import { SWATCHES, GRADIENTS } from './data.js';
import { S, noteColor } from './state.js';

export const section = (title, ...kids) => h('section', { class: 'insp-sec' }, title && h('h4', {}, title), kids);
export const row = (...kids) => h('div', { class: 'row' }, kids);
export const ibtn = (ic, label, onclick, pressed, extra = {}) => h('button', { class: 'icon-btn', title: label, 'aria-label': label, 'aria-pressed': pressed == null ? null : String(!!pressed), html: icon(ic, 17), onclick, ...extra });
export const tbtn = (ic, label, onclick, extra = {}) => h('button', { class: 'btn small', onclick, ...extra }, ic && h('span', { html: icon(ic, 15) }), label);

export function slider(label, min, max, step, value, onInput, fmt = (v) => v) {
  const out = h('output', {}, fmt(value));
  const id = `s-${uid()}`;
  const inp = h('input', { type: 'range', id, min, max, step, value, 'data-k': label,
    oninput: () => { out.textContent = fmt(+inp.value); onInput(+inp.value, false); },
    onchange: () => onInput(+inp.value, true) });
  return h('div', { class: 'slider' }, h('label', { for: id }, label), inp, out);
}

export function numField(label, value, onChange, { min = -99999, max = 99999, unit = '' } = {}) {
  const id = `n-${uid()}`;
  const inp = h('input', { type: 'number', class: 'num', id, value, min, max, inputMode: 'numeric', 'data-k': label,
    onchange: () => { const v = Math.min(max, Math.max(min, +inp.value || 0)); inp.value = v; onChange(v); },
    onkeydown: (e) => e.key === 'Enter' && inp.blur() });
  return h('label', { class: 'numf', for: id }, h('span', {}, label), inp, unit && h('em', {}, unit));
}

/** Segmented control with text labels. options: [value, label]. */
export const segText = (options, current, onPick, cls = '') => h('div', { class: `seg text grow ${cls}`, role: 'group' },
  options.map(([v, l]) => h('button', { 'aria-pressed': String(v === current), 'data-v': String(v), onclick: () => onPick(v) }, l)));

const key = (f) => (typeof f === 'string' ? f.toLowerCase() : f ? JSON.stringify(f) : '');

export function swatch(fill, label, current, onclick, cls = '') {
  return h('button', { class: `sw ${cls}`, style: `background:${fillCss(fill)}`, title: label, 'aria-label': label, 'aria-pressed': String(key(fill) === key(current)), onclick });
}

/**
 * Colour chooser: swatches, colours already in the design, recent picks, a hex box,
 * the system colour picker and (optionally) gradients with a custom builder.
 * onPick(fill, final) — final is false while dragging in the picker.
 */
export function colorField(current, onPick, { gradients = false, none = false, after = () => S.fn.rerender() } = {}) {
  const cur = key(current);
  const hex = typeof current === 'string' && /^#[0-9a-f]{6}$/i.test(current) ? current.toLowerCase() : '';
  const pick = (f) => { onPick(f, true); after(); };
  const custom = (c) => { noteColor(c); pick(c); };
  const well = h('input', { type: 'color', value: hex || '#8e6fe0', 'aria-label': 'Custom color',
    oninput: () => onPick(well.value, false), onchange: () => custom(well.value) });
  const hexIn = h('input', { class: 'hex', value: hex, placeholder: '#', maxLength: 7, spellcheck: false, 'aria-label': 'Hex color',
    onchange: () => { let v = hexIn.value.trim(); if (!v.startsWith('#')) v = `#${v}`; if (/^#[0-9a-f]{3}$/i.test(v)) v = `#${[...v.slice(1)].map((ch) => ch + ch).join('')}`; if (/^#[0-9a-f]{6}$/i.test(v)) custom(v.toLowerCase()); else hexIn.value = hex; },
    onkeydown: (e) => e.key === 'Enter' && hexIn.blur() });
  const used = S.ed ? S.ed.docColors().filter((c) => !SWATCHES.includes(c)).slice(0, 8) : [];
  const recent = S.recentColors.filter((c) => !SWATCHES.includes(c) && !used.includes(c)).slice(0, 8);
  const g = current && current.g ? current : { g: ['#cdb9f5', '#f6a5c0'], a: 45 };
  const gEdit = { a: g.g[0], b: g.g[g.g.length - 1], ang: g.a };
  const gApply = (final) => { onPick({ g: [gEdit.a, gEdit.b], a: gEdit.ang }, final); if (final) after(); };
  const gWell = (k, label) => { const w = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(gEdit[k]) ? gEdit[k] : '#cdb9f5', 'aria-label': label, oninput: () => { gEdit[k] = w.value; gApply(false); }, onchange: () => { gEdit[k] = w.value; gApply(true); } }); return h('label', { class: 'sw well solid', style: `background:${gEdit[k]}`, title: label }, w); };

  return h('div', { class: 'colors' },
    h('div', { class: 'sw-grid' },
      none && h('button', { class: 'sw none', title: 'None', 'aria-label': 'No color', 'aria-pressed': String(!current), onclick: () => pick(null) }),
      SWATCHES.slice(0, none ? 14 : 15).map((c) => swatch(c, c, current, () => pick(c))),
      h('label', { class: 'sw well', title: 'More colors…' }, well)),
    (used.length || recent.length) ? h('div', { class: 'sw-grid used' },
      used.map((c) => swatch(c, `${c} (in this design)`, current, () => pick(c))),
      recent.map((c) => swatch(c, `${c} (recent)`, current, () => pick(c)))) : null,
    h('div', { class: 'hex-row' }, h('span', { class: 'hex-chip', style: `background:${fillCss(current)}` }), hexIn,
      window.EyeDropper && h('button', { class: 'btn small', title: 'Pick a color from the screen', onclick: () => new window.EyeDropper().open().then((r) => custom(r.sRGBHex.toLowerCase())).catch(() => {}) }, 'Pick')),
    gradients && h('div', { class: 'sw-grid grads' }, GRADIENTS.map((gr, i) => swatch(gr, `Gradient ${i + 1}`, current, () => pick(gr)))),
    gradients && h('details', { class: 'custom-grad', open: !!(current && current.g && !GRADIENTS.some((x) => key(x) === cur)) },
      h('summary', {}, 'Custom gradient'),
      h('div', { class: 'row' }, gWell('a', 'Gradient start color'), gWell('b', 'Gradient end color'),
        slider('Angle', 0, 360, 5, gEdit.ang, (v, f) => { gEdit.ang = v; gApply(f); }, (v) => `${v}°`))));
}
