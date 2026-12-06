// Reusable inspector and panel controls.
import { h, uid } from './dom.js';
import { icon } from './icons.js';
import { fillCss } from './editor.js';
import { SWATCHES, BG_GRADIENTS, COLOR_GRID, PALETTES } from './data.js';
import { store } from './store.js';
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

const isHex = (c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const fold = (title, open, body, k) => h('details', { class: 'fold', open, 'data-k': k, ontoggle: (e) => { S.folds[k] = e.currentTarget.open; } }, h('summary', {}, title), body);

/**
 * Color chooser: swatches, colors already in the design, recent and saved colors, a hex box, the system
 * picker, a grid of every hue, named palettes and (optionally) gradients with a builder.
 * onPick(fill, final) — final is false while dragging in the picker.
 */
export function colorField(current, onPick, { gradients = false, none = false, after = () => S.fn.rerender() } = {}) {
  const cur = key(current);
  const hex = isHex(current) ? current.toLowerCase() : '';
  const pick = (f) => { onPick(f, true); after(); };
  const custom = (c) => { noteColor(c); pick(c); };
  const well = h('input', { type: 'color', value: hex || '#8e6fe0', 'aria-label': 'Custom color',
    oninput: () => onPick(well.value, false), onchange: () => custom(well.value) });
  const hexIn = h('input', { class: 'hex', value: hex, placeholder: '#', maxLength: 7, spellcheck: false, 'aria-label': 'Hex color',
    onchange: () => { let v = hexIn.value.trim(); if (!v.startsWith('#')) v = `#${v}`; if (/^#[0-9a-f]{3}$/i.test(v)) v = `#${[...v.slice(1)].map((ch) => ch + ch).join('')}`; if (/^#[0-9a-f]{6}$/i.test(v)) custom(v.toLowerCase()); else hexIn.value = hex; },
    onkeydown: (e) => e.key === 'Enter' && hexIn.blur() });
  const used = S.ed ? S.ed.docColors().filter((c) => !SWATCHES.includes(c)).slice(0, 8) : [];
  const recent = S.recentColors.filter((c) => !SWATCHES.includes(c) && !used.includes(c)).slice(0, 8);
  const saveMine = async () => { if (!hex || S.myColors.includes(hex)) return; S.myColors = [hex, ...S.myColors].slice(0, 32); await store.set('myColors', S.myColors); after(); };
  const dropMine = async (c) => { S.myColors = S.myColors.filter((x) => x !== c); await store.set('myColors', S.myColors); after(); };

  // gradient builder: two or three colors, straight or round
  const g = current && current.g ? current : { g: ['#cdb9f5', '#f6a5c0'], a: 45 };
  const gEdit = { stops: [...g.g], ang: g.a || 0, round: !!g.r };
  const gSpec = () => ({ g: [...gEdit.stops], a: gEdit.ang, ...(gEdit.round ? { r: 1 } : {}) });
  const gApply = (final) => { onPick(gSpec(), final); if (final) after(); };
  const gWell = (i) => { const w = h('input', { type: 'color', value: isHex(gEdit.stops[i]) ? gEdit.stops[i] : '#cdb9f5', 'aria-label': `Gradient color ${i + 1}`, oninput: () => { gEdit.stops[i] = w.value; gApply(false); }, onchange: () => { gEdit.stops[i] = w.value; gApply(true); } }); return h('label', { class: 'sw well solid', style: `background:${gEdit.stops[i]}`, title: `Gradient color ${i + 1}` }, w); };

  return h('div', { class: 'colors' },
    h('div', { class: 'sw-grid' },
      none && h('button', { class: 'sw none', title: 'None', 'aria-label': 'No color', 'aria-pressed': String(!current), onclick: () => pick(null) }),
      SWATCHES.slice(0, none ? 14 : 15).map((c) => swatch(c, c, current, () => pick(c))),
      h('label', { class: 'sw well', title: 'More colors…' }, well)),
    (used.length || recent.length) ? h('div', { class: 'sw-grid used' },
      used.map((c) => swatch(c, `${c} (in this design)`, current, () => pick(c))),
      recent.map((c) => swatch(c, `${c} (recent)`, current, () => pick(c)))) : null,
    h('div', { class: 'hex-row' }, h('span', { class: 'hex-chip', style: `background:${fillCss(current)}` }), hexIn,
      hex && !S.myColors.includes(hex) && h('button', { class: 'btn small', 'data-k': 'save-color', title: 'Save to My colors', 'aria-label': 'Save to My colors', onclick: saveMine }, h('span', { html: icon('star', 14) }), 'Save'),
      window.EyeDropper && h('button', { class: 'btn small', title: 'Pick a color from the screen', onclick: () => new window.EyeDropper().open().then((r) => custom(r.sRGBHex.toLowerCase())).catch(() => {}) }, 'Pick')),
    S.myColors.length ? fold('My colors', S.folds.mine !== false, h('div', { class: 'sw-grid mine' }, S.myColors.map((c) => h('div', { class: 'bg-wrap' }, swatch(c, `${c} (saved)`, current, () => pick(c)),
      h('button', { class: 'bg-del', title: 'Remove from My colors', 'aria-label': `Remove ${c} from My colors`, html: icon('close', 10), onclick: () => dropMine(c) })))), 'mine') : null,
    fold('All colors', !!S.folds.all, h('div', { class: 'hue-grid', 'data-k': 'all-colors' }, COLOR_GRID.map((rowc) => h('div', { class: 'hue-row' }, rowc.map((c) => h('button', { class: 'hue', style: `background:${c}`, title: c, 'aria-label': c, 'aria-pressed': String(c === hex), onclick: () => custom(c) }))))), 'all'),
    fold('Palettes', !!S.folds.palettes, h('div', { class: 'pal-list2' }, PALETTES.map((p) => h('div', { class: 'pal-line' }, h('span', { class: 'pal-name' }, p.name),
      h('div', { class: 'pal-chips' }, p.c.map((c) => h('button', { class: 'hue', style: `background:${c}`, title: c, 'aria-label': `${p.name} ${c}`, 'aria-pressed': String(c === hex), onclick: () => custom(c) })))))), 'palettes'),
    gradients && fold('Gradients', S.folds.grads !== false, [
      h('div', { class: 'sw-grid grads' }, BG_GRADIENTS.map((gr, i) => swatch(gr, `Gradient ${i + 1}`, current, () => pick(gr)))),
      h('div', { class: 'grad-build', 'data-k': 'grad-build' },
        h('div', { class: 'row' }, gEdit.stops.map((_, i) => gWell(i)),
          gEdit.stops.length < 3
            ? h('button', { class: 'btn small', 'data-k': 'grad-add', onclick: () => { gEdit.stops.splice(1, 0, '#ffffff'); gApply(true); } }, '+ Color')
            : h('button', { class: 'btn small', 'data-k': 'grad-less', onclick: () => { gEdit.stops.splice(1, 1); gApply(true); } }, '− Color'),
          segText([['line', 'Straight'], ['round', 'Round']], gEdit.round ? 'round' : 'line', (v) => { gEdit.round = v === 'round'; gApply(true); })),
        !gEdit.round && slider('Angle', 0, 360, 5, gEdit.ang, (v, f) => { gEdit.ang = v; gApply(f); }, (v) => `${v}°`))], 'grads'));
}
