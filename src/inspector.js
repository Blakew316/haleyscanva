// The Format inspector on the right: tabs change with what is selected, as in Pages and Keynote.
import { h, CMD, isMac, toast, popover, closePopovers, pickFile } from './dom.js';
import { icon } from './icons.js';
import { fillSpecOf, fillCss } from './editor.js';
import { FONT_GROUPS, FONTS, WEIGHTS, TEXT_EFFECTS, IMAGE_PRESETS, IMAGE_ADJUST, MASKS, SHAPES, SWATCHES, PALETTES, BLEND_MODES } from './data.js';
import { S, noteFont } from './state.js';
import { onDevice } from './fonts.js';
import { section, row, ibtn, tbtn, slider, numField, segText, colorField, swatch } from './controls.js';
import { magic, autoBackground, fillVisible, hexToRgb } from './pixels.js';

const TABS = {
  text: ['Text', 'Style', 'Arrange'],
  shape: ['Style', 'Arrange'],
  line: ['Style', 'Arrange'],
  drawing: ['Style', 'Arrange'],
  image: ['Photo', 'Adjust', 'Style', 'Arrange'],
  frame: ['Frame', 'Arrange'],
};
const WEIGHT_NAMES = [['100', 'Thin'], ['200', 'Extra Light'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Heavy'], ['900', 'Black']];
const TITLES = { text: 'Text', shape: 'Shape', line: 'Line', drawing: 'Drawing', image: 'Photo', group: 'Group', frame: 'Frame' };

const ed = () => S.ed;
const again = () => renderInspector();

// ---------- pieces shared by several kinds ----------
const opacitySlider = (o) => slider('Opacity', 0, 100, 1, Math.round((o.opacity ?? 1) * 100), (v, f) => ed().set({ opacity: v / 100 }, f), (v) => `${v}%`);

const hexOf = (c) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : null);
const shadowSliders = (o, max = 120) => [
  colorField(hexOf(o.shadow.color), (c, f) => { if (c) ed().setShadowProp({ color: c }, f); }),
  slider('Blur', 0, max * 1.6, 1, Math.round(o.shadow.blur), (v, f) => ed().setShadowProp({ blur: v }, f)),
  slider('Across', -max, max, 1, Math.round(o.shadow.offsetX), (v, f) => ed().setShadowProp({ offsetX: v }, f)),
  slider('Down', -max, max, 1, Math.round(o.shadow.offsetY), (v, f) => ed().setShadowProp({ offsetY: v }, f)),
];

function shadowControls(o) {
  return [
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!o.shadow, 'data-k': 'shadow', onchange: (e) => { ed().setShadow(e.target.checked); again(); } }), 'Drop shadow'),
    o.shadow && shadowSliders(o),
  ];
}

const blendSelect = (o) => h('label', { class: 'numf blend' }, h('span', {}, 'Blend'),
  h('select', { class: 'select grow', 'aria-label': 'Blend mode', 'data-k': 'blend', onchange: (e) => { ed().set({ globalCompositeOperation: e.target.value }); } },
    BLEND_MODES.map(([v, l]) => h('option', { value: v, selected: (o.globalCompositeOperation || 'source-over') === v }, l))));

function borderControls(o, label = 'Border') {
  const has = !!(o.stroke && o.strokeWidth);
  const def = Math.max(2, Math.round(Math.min(ed().w, ed().h) / 150));
  return section(label,
    colorField(has ? o.stroke : null, (c, f) => ed().set(c ? { stroke: c, strokeWidth: has ? o.strokeWidth : def } : { stroke: null, strokeWidth: 0 }, f), { none: true }),
    has && slider('Width', 1, 80, 1, Math.round(o.strokeWidth), (v, f) => ed().set({ strokeWidth: v }, f)),
    has && segText([['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']], ed().dashOf(o), (v) => { ed().setDash(v); again(); }));
}

function arrangeTab(o, kind) {
  const g = ed().geom();
  const multi = kind === 'multi';
  const keep = h('input', { type: 'checkbox', checked: S.keepRatio !== false, onchange: (e) => (S.keepRatio = e.target.checked) });
  const ratio = () => S.keepRatio !== false;
  return [
    section('Position & size',
      h('div', { class: 'num-grid' },
        numField('X', g.x, (v) => ed().setGeom({ x: v })), numField('Y', g.y, (v) => ed().setGeom({ y: v })),
        numField('W', g.w, (v) => ed().setGeom({ w: v }, ratio()), { min: 1 }), numField('H', g.h, (v) => ed().setGeom({ h: v }, ratio()), { min: 1 })),
      h('label', { class: 'check' }, keep, 'Keep proportions'),
      row(numField('Rotate', g.angle, (v) => ed().setGeom({ angle: v }), { min: -360, max: 360, unit: '°' }),
        h('div', { class: 'seg' }, ibtn('rotateL', 'Rotate left 90°', () => ed().rotate90(-1)), ibtn('rotateR', 'Rotate right 90°', () => ed().rotate90(1))),
        h('div', { class: 'seg' }, ibtn('flipH', 'Flip horizontally', () => ed().set({ flipX: !o.flipX })), ibtn('flipV', 'Flip vertically', () => ed().set({ flipY: !o.flipY }))))),
    section(multi ? 'Align to each other' : 'Align on page',
      row(h('div', { class: 'seg' }, ibtn('pLeft', 'Align left', () => ed().align('left')), ibtn('pCenter', 'Align center', () => ed().align('center')), ibtn('pRight', 'Align right', () => ed().align('right'))),
        h('div', { class: 'seg' }, ibtn('pTop', 'Align top', () => ed().align('top')), ibtn('pMiddle', 'Align middle', () => ed().align('middle')), ibtn('pBottom', 'Align bottom', () => ed().align('bottom')))),
      multi && o.getObjects().length > 2 && row(tbtn('distH', 'Space evenly across', () => ed().distribute('h')), tbtn('distV', 'Space evenly down', () => ed().distribute('v'))),
      !multi && row(tbtn('fit', 'Fit page', () => ed().fitPage('fit')), tbtn('fill', 'Fill page', () => ed().fitPage('fill')))),
    section('Layer',
      row(h('div', { class: 'seg' }, ibtn('front', `Bring to front (⌥${CMD}])`, () => ed().order('front')), ibtn('up', `Bring forward (${CMD}])`, () => ed().order('forward')), ibtn('down', `Send backward (${CMD}[)`, () => ed().order('backward')), ibtn('back2', `Send to back (⌥${CMD}[)`, () => ed().order('back'))),
        multi && tbtn('group', 'Group', () => ed().group()), kind === 'group' && tbtn('group', 'Ungroup', () => ed().ungroup()))),
    section(null,
      row(tbtn('duplicate', 'Duplicate', () => ed().duplicate()),
        tbtn(o.locked ? 'lock' : 'unlock', o.locked ? 'Unlock' : 'Lock', () => ed().toggleLock(), { 'aria-pressed': String(!!o.locked) }),
        h('button', { class: 'btn small danger-text', onclick: () => ed().remove() }, h('span', { html: icon('trash', 15) }), 'Delete')),
      row(tbtn('copy', 'Copy style', () => { ed().copyStyle(); toast('Style copied'); again(); }),
        tbtn(null, 'Paste style', () => ed().pasteStyle(), { disabled: !ed().style }))),
  ];
}

// ---------- text ----------
const firstFamily = (f) => String(f || '').split(',')[0].trim().replace(/^["']|["']$/g, '');
const fontOf = (o) => FONTS.find((f) => f.family === o.fontFamily) || FONTS.find((f) => firstFamily(f.family) === firstFamily(o.fontFamily));
const shownFonts = (g) => g.fonts.filter((f) => !f.system || onDevice(f.family));

function fontPicker(o) {
  const current = fontOf(o)?.label || firstFamily(o.fontFamily);
  const btn = h('button', { class: 'select font-btn', 'aria-label': 'Font', 'aria-haspopup': 'listbox', style: `font-family:${o.fontFamily}`, onclick: () => {
    const list = h('div', { class: 'font-list', role: 'listbox' });
    let cat = S.fontCat || 'All';
    const chips = h('div', { class: 'chips font-cats', role: 'group', 'aria-label': 'Font categories' });
    const search = h('input', { class: 'field', type: 'search', placeholder: 'Search fonts', 'aria-label': 'Search fonts', oninput: () => fill() });
    const pick = (f) => { ed().set({ fontFamily: f.family, ...(f.weights && !f.weights.includes(+weightOf(o)) ? { fontWeight: String(f.weights.includes(400) ? 400 : f.weights[0]) } : {}) }); noteFont(f.label); closePopovers(); again(); };
    const item = (f) => h('button', { role: 'option', 'aria-selected': String(f.family === o.fontFamily), style: `font-family:${f.family}`, 'data-font': f.label, onclick: () => pick(f) }, f.label);
    const fill = () => {
      const q = search.value.trim().toLowerCase();
      chips.replaceChildren(...['All', ...FONT_GROUPS.map((g) => g.name)].map((c) => h('button', { class: 'chip', 'aria-pressed': String(c === cat), onclick: () => { cat = S.fontCat = c; fill(); list.scrollTop = 0; } }, c)));
      const recent = !q && cat === 'All' ? S.recentFonts.map((l) => FONTS.find((f) => f.label === l)).filter(Boolean) : [];
      list.replaceChildren(...(recent.length ? [h('div', { class: 'font-group' }, 'Recent'), ...recent.map(item)] : []), ...FONT_GROUPS.filter((g) => q || cat === 'All' || g.name === cat).flatMap((g) => {
        const fonts = shownFonts(g).filter((f) => f.label.toLowerCase().includes(q));
        return fonts.length ? [h('div', { class: 'font-group' }, g.name), ...fonts.map(item)] : [];
      }));
    };
    fill();
    popover(btn, [search, chips, list], 'font-pop');
    list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center' });
    if (!matchMedia('(pointer: coarse)').matches) search.focus();
  } }, current);
  return btn;
}

const weightOf = (o) => String(o.fontWeight === 'bold' ? 700 : o.fontWeight === 'normal' ? 400 : o.fontWeight);

function textTab(o) {
  const w = weightOf(o);
  const bold = +w >= 600;
  const own = fontOf(o)?.weights;
  const weights = own ? WEIGHT_NAMES.filter(([v]) => own.includes(+v)) : WEIGHTS;
  const tog = (label, ic, prop, on, val) => ibtn(ic, label, () => { ed().set({ [prop]: val }); again(); }, on);
  return [
    section('Font', fontPicker(o),
      row(h('select', { class: 'select grow', 'aria-label': 'Font weight', onchange: (e) => { ed().set({ fontWeight: e.target.value }); again(); } },
        weights.map(([v, l]) => h('option', { value: v, selected: v === w }, l)), !weights.some(([v]) => v === w) && h('option', { value: w, selected: true }, WEIGHTS.find(([v]) => v === w)?.[1] || w)),
      numField('Size', Math.round(o.fontSize * o.scaleY), (v) => ed().set({ fontSize: v / o.scaleY }), { min: 6, max: 2000 })),
      row(h('div', { class: 'seg' },
        tog(`Bold (${CMD}B)`, 'bold', 'fontWeight', bold, bold ? '400' : '700'),
        tog(`Italic (${CMD}I)`, 'italic', 'fontStyle', o.fontStyle === 'italic', o.fontStyle === 'italic' ? 'normal' : 'italic'),
        tog(`Underline (${CMD}U)`, 'underline', 'underline', o.underline, !o.underline),
        tog('Strikethrough', 'strike', 'linethrough', o.linethrough, !o.linethrough)),
      h('div', { class: 'seg' }, ['left', 'center', 'right', 'justify'].map((a, i) => tog(`Align ${a}`, ['alignL', 'alignC', 'alignR', 'justify'][i], 'textAlign', o.textAlign === a, a))))),
    section('Capitals', segText([['upper', 'AB'], ['lower', 'ab'], ['title', 'Ab']], null, (v) => ed().setTextCase(v))),
    section('Spacing',
      slider('Letters', -100, 800, 10, o.charSpacing || 0, (v, f) => ed().set({ charSpacing: v }, f), (v) => v / 10),
      slider('Lines', 0.7, 2.5, 0.05, o.lineHeight, (v, f) => ed().set({ lineHeight: v }, f), (v) => v.toFixed(2))),
    section(null, tbtn('edit', 'Edit text', () => ed().editText())),
  ];
}

function textStyleTab(o) {
  const eff = o.effect || 'none';
  const hollow = eff === 'hollow' || eff === 'splice';
  const stroked = !!(o.stroke && o.strokeWidth);
  const fs = Math.max(20, Math.round(o.fontSize));
  return [
    section(hollow ? 'Outline color' : 'Color', hollow
      ? colorField(o.stroke, (c, f) => ed().set({ stroke: c }, f))
      : colorField(fillSpecOf(o), (c, f) => ed().set({ fill: c }, f), { gradients: true })),
    section('Effect',
      h('div', { class: 'fx-grid' }, TEXT_EFFECTS.map(([id, label]) => h('button', { class: `tfx tfx-${id}`, 'aria-pressed': String(eff === id), 'data-effect': id, onclick: () => { ed().setEffect(id); again(); } }, h('span', {}, 'Ag'), label)))),
    stroked && section('Outline',
      !hollow && colorField(hexOf(o.stroke), (c, f) => { if (c) ed().set({ stroke: c }, f); }),
      slider('Thickness', 1, Math.round(fs * 0.4), 1, Math.round(o.strokeWidth), (v, f) => ed().set({ strokeWidth: v }, f))),
    !stroked && section('Outline', tbtn(null, 'Add outline', () => { ed().set({ stroke: '#2a2438', strokeWidth: Math.max(1, Math.round(fs * 0.05)), paintFirst: 'stroke', strokeLineJoin: 'round' }); again(); }, { 'data-k': 'add-outline' })),
    eff === 'highlight' && section('Highlight', colorField(o.textBackgroundColor, (c, f) => ed().set({ textBackgroundColor: c }, f))),
    o.shadow ? section('Shadow', shadowSliders(o, Math.round(fs * 0.5)), tbtn(null, 'Remove shadow', () => { ed().set({ shadow: null }); again(); }))
      : section('Shadow', tbtn(null, 'Add shadow', () => { ed().setShadow(true); again(); }, { 'data-k': 'add-shadow' })),
    section('Curve', slider('Bend', -100, 100, 1, o.curve || 0, (v, f) => ed().setCurve(v, f)), o.curve ? tbtn(null, 'Straighten', () => { ed().setCurve(0); again(); }) : null),
    section('Appearance', opacitySlider(o), blendSelect(o)),
  ];
}

// ---------- photos ----------
const miniColors = (current, onPick) => {
  const well = h('input', { type: 'color', value: current, 'aria-label': 'Custom color', oninput: () => onPick(well.value, false), onchange: () => { onPick(well.value, true); again(); } });
  return h('div', { class: 'sw-grid' }, ['#ffffff', '#000000', '#8e6fe0', '#f6a5c0', '#e0569b', '#ffd9b8', '#fff1b8', '#cdeccf', '#bfe3f7', '#3f2a7a', '#6a4bc4', '#a98ee8', '#f7b267', '#7fbde8', '#2a2438']
    .map((c) => swatch(c, c, current, () => { onPick(c, true); again(); })), h('label', { class: 'sw well', title: 'More colors…' }, well));
};

export function stopPick() {
  if (!S.cut.on) return;
  S.cut.on = false;
  ed()?.setPick(null);
  S.fn.modebar(null);
  again();
}

function startPick(img) {
  S.cut.on = true;
  const fill = S.cut.mode === 'fill';
  ed().setPick(async (pt) => {
    const px = ed().toPixel(img, pt);
    if (!px) { toast('Tap inside the photo.'); return; }
    const n = await ed().bake(img, (d, w, hh) => magic(d, w, hh, { ...px, tol: S.cut.tol / 100, contiguous: S.cut.contiguous, fill: fill ? hexToRgb(S.cut.color) : null }));
    if (!n) toast('Nothing to change there.');
  }, img);
  S.fn.modebar(fill ? 'Tap to fill' : 'Tap to erase', stopPick);
  again();
}

function photoTab(o) {
  const c = S.cut;
  const bake = async (fn, none) => { const n = await ed().bake(o, fn); if (!n) toast(none); again(); };
  const tint = o.fx?.tint || { color: '#8e6fe0', alpha: 0 };
  return [
    section(null,
      row(tbtn('crop', 'Crop', () => ed().startCrop(), { disabled: !!o.locked }),
        tbtn('swap', 'Replace', async () => { const [f] = await pickFile('image/*'); if (f) { try { await ed().replaceImage(await S.fn.readImage(f)); } catch { toast('That file couldn’t be opened.'); } } }),
        tbtn('bg', 'Set as background', () => ed().setAsBackground()))),
    section('Cut to shape',
      h('div', { class: 'mask-grid' },
        h('button', { class: 'mask', title: 'No shape', 'aria-label': 'No shape', 'aria-pressed': String(!o.mask), 'data-mask': 'none', onclick: () => ed().setMask(null), html: '<svg viewBox="0 0 100 100" width="26" height="26" fill="none" stroke="currentColor" stroke-width="7"><rect x="10" y="10" width="80" height="80" rx="4"/><path d="M14 86 86 14"/></svg>' }),
        MASKS.map((id) => { const s = SHAPES.find((q) => q.id === id); return h('button', { class: 'mask', title: s.name, 'aria-label': `Cut to ${s.name}`, 'aria-pressed': String(o.mask === id), 'data-mask': id, onclick: () => ed().setMask(id), html: S.fn.shapeSvg(s, 26) }); })),
      !o.mask && slider('Corners', 0, 100, 1, ed().radiusOf(o), (v, f) => ed().setRadius(v, f), (v) => `${v}%`)),
    section('Cut out & recolor',
      tbtn('wand', 'Remove background', () => bake((d, w, hh) => autoBackground(d, w, hh, c.tol / 100), 'No plain background found'), { class: 'btn small wide', 'data-k': 'auto-bg' }),
      segText([['erase', 'Erase'], ['fill', 'Fill with color']], c.mode, (v) => { c.mode = v; if (c.on) { stopPick(); startPick(o); } again(); }),
      c.mode === 'fill' && miniColors(c.color, (v) => { c.color = v; }),
      slider('Tolerance', 1, 60, 1, c.tol, (v) => { c.tol = v; }, (v) => `${v}%`),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: c.contiguous, onchange: (e) => (c.contiguous = e.target.checked) }), 'Only the area I tap'),
      h('button', { class: `btn small wide ${c.on ? 'primary' : ''}`, 'data-k': 'pick', onclick: () => (c.on ? stopPick() : startPick(o)) }, h('span', { html: icon(c.mode === 'fill' ? 'bucket' : 'eraser', 15) }), c.on ? 'Done' : c.mode === 'fill' ? 'Tap photo to fill' : 'Tap photo to erase'),
    ),
    section('Color the whole photo',
      miniColors(tint.color, (v, f) => ed().setFx({ tint: { color: v, alpha: tint.alpha || 0.5 } }, f)),
      slider('Strength', 0, 100, 1, Math.round(tint.alpha * 100), (v, f) => ed().setFx({ tint: { color: tint.color, alpha: v / 100 } }, f), (v) => `${v}%`),
      tbtn('bucket', 'Fill cut-out with solid color', () => bake((d, w, hh) => fillVisible(d, w, hh, hexToRgb(tint.color)), 'Nothing to fill.'), { class: 'btn small wide', 'data-k': 'silhouette' })),
  ];
}

function adjustTab(o) {
  const fx = o.fx || {};
  const look = (f) => JSON.stringify(Object.entries(f).filter(([, v]) => v && !(v.alpha === 0)).sort());
  const ownTint = fx.tint && !IMAGE_PRESETS.some((p) => p.fx.tint && JSON.stringify(p.fx.tint) === JSON.stringify(fx.tint));
  const src = o.getSrc();
  return [
    section('Filters', h('div', { class: 'presets-fx' }, IMAGE_PRESETS.map((p) => h('button', { class: 'fx', 'aria-pressed': String(look(p.fx) === look(fx) || (!p.fx.tint && ownTint && look(p.fx) === look({ ...fx, tint: null }))), 'data-fx': p.name, onclick: () => { ed().setFx(p.fx, true, true); again(); } },
      h('span', { class: 'fx-dot', style: `background-image:url(${src});filter:${p.css}` }), p.name)))),
    section('Adjust',
      IMAGE_ADJUST.map(([k, label, min, max, div]) => slider(label, min, max, 1, Math.round((fx[k] || 0) * div), (v, f) => ed().setFx({ [k]: v / div }, f))),
      tbtn(null, 'Reset adjustments', () => { ed().setFx({}, true, true); again(); })),
  ];
}

const imageStyleTab = (o) => [borderControls(o), section('Appearance', opacitySlider(o), blendSelect(o), shadowControls(o))];

// ---------- photo frames ----------
function frameTab(o) {
  const put = async (url) => { try { await ed().fillFrame(o, url); } catch { toast('That file couldn’t be opened.'); } again(); };
  return [
    section(null, h('button', { class: 'btn primary wide', 'data-k': 'frame-photo', onclick: async () => { const [f] = await pickFile('image/*,.heic,.heif,.svg'); if (f) { await S.fn.addFiles([f], null, false); if (S.assets[0]) await put(S.assets[0].url); } } }, h('span', { html: icon('upload', 16) }), 'Add photo')),
    S.assets.length ? section('Uploads', h('div', { class: 'grid3' }, S.assets.slice(0, 30).map((a) => h('button', { class: 'lib', 'aria-label': `Put ${a.name} in the frame`, 'data-frame-asset': a.id, onclick: () => put(a.url) }, h('img', { src: a.url, alt: '', draggable: false, loading: 'lazy' }))))) : null,
    section('Frame color', colorField(fillSpecOf(o), (c, f) => ed().set({ fill: c ?? '#e6dbfb' }, f))),
  ];
}

// ---------- nothing selected ----------
function designInspector() {
  const cols = ed().docColors();
  return [
    h('div', { class: 'insp-head' }, 'Design'),
    section('Page', row(h('span', { class: 'kv' }, `${ed().w} × ${ed().h} px`), tbtn(null, 'Resize…', () => S.fn.resizeDesign())),
      row(tbtn('bg', 'Change background', () => S.fn.openTab('bg')), tbtn('star', 'Save as template', () => S.fn.saveTemplate()))),
    section('Colors in this design',
      cols.length ? h('div', { class: 'sw-grid doc-colors' }, cols.slice(0, 16).map((c) => h('button', { class: 'sw', style: `background:${c}`, title: `Change ${c} everywhere`, 'aria-label': `Change ${c} everywhere`, 'data-color': c,
        onclick: (e) => popover(e.currentTarget, [colorField(c, (to, final) => { if (final && to && to !== c) { const n = ed().replaceColor(c, to); closePopovers(); toast(`Changed in ${n} place${n === 1 ? '' : 's'}.`); } }, { after: () => {} })], 'color-pop') })))
        : null),
    section('Color themes', h('div', { class: 'themes', 'data-k': 'themes' }, PALETTES.map((p) => h('button', { class: 'theme', title: p.name, 'aria-label': `${p.name} colors`, 'data-theme': p.name, onclick: () => { ed().applyPalette(p.c); } },
      h('span', { class: 'theme-chips' }, p.c.map((c) => h('i', { style: `background:${c}` }))), h('span', { class: 'theme-name' }, p.name))))),
  ];
}

export function renderInspector() {
  const $ = S.$;
  if (!ed() || !$.inspector) return;
  S.fn.selbar?.();
  if (ed().cropping) {
    $.inspector.replaceChildren(h('div', { class: 'insp-head' }, 'Crop'));
    return;
  }
  const o = ed().active();
  const kind = ed().kind(o);
  if (S.cut.on && kind !== 'image') { S.cut.on = false; ed().setPick(null); S.fn.modebar(null); }
  let out;
  if (kind === 'none') out = designInspector();
  else if (kind === 'multi' || kind === 'group') {
    out = [h('div', { class: 'insp-head' }, kind === 'multi' ? `${o.getObjects().length} items selected` : 'Group'),
      kind === 'group' && section('Appearance', opacitySlider(o)), ...arrangeTab(o, kind)];
  } else {
    const sticker = kind === 'text' && o.name === 'Sticker';
    const tabs = sticker ? ['Style', 'Arrange'] : TABS[kind];
    const tab = tabs.includes(S.inspTab[kind]) ? S.inspTab[kind] : tabs[0];
    let body;
    if (tab === 'Arrange') body = arrangeTab(o, kind);
    else if (kind === 'text') body = sticker ? [section('Appearance', opacitySlider(o))] : tab === 'Text' ? textTab(o) : textStyleTab(o);
    else if (kind === 'image') body = tab === 'Photo' ? photoTab(o) : tab === 'Adjust' ? adjustTab(o) : imageStyleTab(o);
    else if (kind === 'frame') body = frameTab(o);
    else if (kind === 'shape') {
      body = [section('Fill', colorField(fillSpecOf(o), (c, f) => ed().set({ fill: c ?? 'rgba(0,0,0,0)' }, f), { gradients: true, none: true })), borderControls(o),
        section('Appearance', o.type === 'rect' && slider('Corners', 0, 100, 1, ed().radiusOf(o), (v, f) => ed().setRadius(v, f), (v) => `${v}%`), opacitySlider(o), blendSelect(o), shadowControls(o))];
    } else {
      body = [section('Color', colorField(o.stroke, (c, f) => ed().set({ stroke: c }, f))),
        section('Stroke', slider('Thickness', 1, 120, 1, Math.round(o.strokeWidth), (v, f) => ed().set({ strokeWidth: v }, f)),
          kind === 'line' && segText([['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']], ed().dashOf(o), (v) => { ed().setDash(v); again(); })),
        section('Appearance', opacitySlider(o), blendSelect(o), shadowControls(o))];
    }
    out = [h('div', { class: 'insp-head' }, sticker ? 'Sticker' : kind === 'shape' ? o.name || 'Shape' : o.name === 'Icon' ? 'Icon' : TITLES[kind]),
      h('div', { class: 'insp-tabs' }, segText(tabs.map((t) => [t, t]), tab, (t) => { S.inspTab[kind] = t; again(); })),
      ...body];
  }
  const top = $.inspector.scrollTop;
  $.inspector.replaceChildren(...out.flat(9).filter(Boolean));
  $.inspector.scrollTop = top;
}

export { fillCss, SWATCHES };
