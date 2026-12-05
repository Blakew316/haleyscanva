// The left-hand library panels, one per category in the tool rail.
import { h, CMD, toast, confirmSheet, popMenu, pickFile, uid } from './dom.js';
import { icon } from './icons.js';
import { renderTemplateThumb, fillSpecOf } from './editor.js';
import { TEMPLATES, TEMPLATE_CATS, TEXT_STYLES, TEXT_COMBOS, SHAPES, STICKER_GROUPS, BG_COLORS, BG_GRADIENTS, PATTERN_KINDS, PATTERN_PALETTES } from './data.js';
import { S, narrow, savePrefs } from './state.js';
import { store } from './store.js';
import { slider, segText, swatch, colorField, tbtn } from './controls.js';

const ed = () => S.ed;
const thumbs = new Map();

export const templateThumb = (t) => {
  if (!thumbs.has(t.id)) thumbs.set(t.id, renderTemplateThumb(t));
  return thumbs.get(t.id);
};

export const lazyImg = (promise, alt) => {
  const img = h('img', { alt, draggable: false });
  Promise.resolve(promise).then((u) => (img.src = u));
  return img;
};

export function shapeSvg(s, size = 36) {
  const body = s.kind === 'rect' ? (s.wide ? `<rect x="6" y="30" width="88" height="40" rx="${s.rx ? 20 : 0}"/>` : `<rect x="8" y="8" width="84" height="84" rx="${s.rx || 0}"/>`)
    : s.kind === 'ellipse' ? '<circle cx="50" cy="50" r="44"/>'
    : s.kind === 'line' ? `<path d="M8 50H92" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" ${s.dash === 'dashed' ? 'stroke-dasharray="20 16"' : s.dash === 'dotted' ? 'stroke-dasharray="0.1 17"' : ''}/>`
    : `<path d="${s.d}"/>`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${body}</svg>`;
}

// On a narrow screen the panel covers the page, so get out of the way once something is added.
const added = () => { if (narrow()) S.fn.setPanel(false); };
const add = (fn) => async (...a) => { await fn(...a); added(); };

/** Template tiles, shared with the home screen. `onPick(t)` receives a built-in or saved template. */
export function templateGrid(cat, onPick, cls = 'grid2') {
  const mine = S.myTemplates.map((t) => ({ ...t, mine: true }));
  const list = cat === 'Mine' ? mine : cat === 'All' ? [...mine, ...TEMPLATES] : TEMPLATES.filter((t) => t.cat === cat);
  if (!list.length) return h('p', { class: 'hint' }, 'Templates you save will appear here. Open a design and choose “Save as template”.');
  return h('div', { class: cls }, list.map((t) => h('div', { class: 'tpl-wrap' },
    h('button', { class: 'tpl', 'data-tpl': t.id, onclick: () => onPick(t) },
      h('span', { class: 'tpl-thumb' }, t.mine ? h('img', { src: t.thumb, alt: '', draggable: false }) : lazyImg(templateThumb(t), '')),
      h('span', { class: 'tpl-name' }, t.name, t.mine && h('em', {}, 'Mine'))),
    t.mine && h('button', { class: 'icon-btn tiny tpl-del', title: 'Delete template', 'aria-label': `Delete template ${t.name}`, html: icon('trash', 14),
      onclick: async () => {
        if (!(await confirmSheet({ title: `Delete the template “${t.name}”?`, sub: 'Designs you already made from it are not affected.', action: 'Delete' }))) return;
        await store.templates.delete(t.id);
        S.myTemplates = S.myTemplates.filter((x) => x.id !== t.id);
        S.fn.refreshLibraries();
      } }))));
}

export const catChips = (current, onPick) => h('div', { class: 'chips', role: 'group', 'aria-label': 'Template categories' },
  [...TEMPLATE_CATS, 'Mine'].map((c) => h('button', { class: 'chip', 'aria-pressed': String(c === current), onclick: () => onPick(c) }, c === 'Mine' ? 'My templates' : c)));

// ---------- background ----------
let patPalette = 0;

async function saveBackground() {
  const spec = fillSpecOf(ed().bg);
  if (!spec) return;
  const k = JSON.stringify(spec);
  if (S.myBackgrounds.some((b) => JSON.stringify(b) === k)) { toast('That background is already saved.'); return; }
  S.myBackgrounds = [spec, ...S.myBackgrounds].slice(0, 40);
  await store.set('myBackgrounds', S.myBackgrounds);
  toast('Saved to My backgrounds.');
  renderPanel();
}

function backgroundPanel() {
  const cur = fillSpecOf(ed().bg);
  const set = (f) => { ed().setBg(f); S.fn.rerender(); };
  const photo = ed().bgPhoto();
  const pal = PATTERN_PALETTES[patPalette];
  return [
    h('h3', {}, 'Background'),
    h('p', { class: 'hint' }, 'Applies to the whole page and keeps everything else in place. Works on any template.'),
    S.myBackgrounds.length ? [h('h4', {}, 'My backgrounds'),
      h('div', { class: 'sw-grid bgs' }, S.myBackgrounds.map((b, i) => h('div', { class: 'bg-wrap' },
        swatch(b, `Saved background ${i + 1}`, cur, () => set(b), 'tile'),
        h('button', { class: 'bg-del', title: 'Remove from My backgrounds', 'aria-label': `Remove saved background ${i + 1}`, html: icon('close', 10),
          onclick: async () => { S.myBackgrounds.splice(i, 1); await store.set('myBackgrounds', S.myBackgrounds); renderPanel(); } }))))] : null,
    tbtn('star', 'Save current background', saveBackground, { class: 'btn small wide', 'data-k': 'save-bg' }),
    h('h4', {}, 'Colors'),
    h('div', { class: 'sw-grid bgs', 'data-k': 'bg-colors' }, BG_COLORS.map((c) => swatch(c, c, cur, () => set(c), 'tile'))),
    h('h4', {}, 'Gradients'),
    h('div', { class: 'sw-grid bgs', 'data-k': 'bg-gradients' }, BG_GRADIENTS.map((g, i) => swatch(g, `Gradient ${i + 1}`, cur, () => set(g), 'tile'))),
    h('h4', {}, 'Patterns'),
    h('div', { class: 'pal-row', role: 'group', 'aria-label': 'Pattern colors' }, PATTERN_PALETTES.map((p, i) => h('button', { class: 'pal', 'aria-pressed': String(i === patPalette), 'aria-label': `Pattern colors ${i + 1}`, style: `background:linear-gradient(135deg, ${p[0]} 50%, ${p[1]} 50%)`, onclick: () => { patPalette = i; renderPanel(); } }))),
    h('div', { class: 'sw-grid bgs', 'data-k': 'bg-patterns' }, PATTERN_KINDS.map(([k, name]) => swatch({ p: k, c: pal }, name, cur, () => set({ p: k, c: pal }), 'tile'))),
    h('h4', {}, 'Custom color or gradient'),
    colorField(cur && !cur.p ? cur : null, (f, final) => ed().setBg(f, final), { gradients: false, after: () => S.fn.rerender() }),
    h('details', { class: 'custom-grad', open: true }, h('summary', {}, 'Two-color gradient'), (() => {
      const g = cur && cur.g ? { a: cur.g[0], b: cur.g[cur.g.length - 1], ang: cur.a } : { a: '#e6dbfb', b: '#fbd5e5', ang: 45 };
      const apply = (final) => { ed().setBg({ g: [g.a, g.b], a: g.ang }, final); if (final) S.fn.rerender(); };
      const well = (k, label) => { const w = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(g[k]) ? g[k] : '#e6dbfb', 'aria-label': label, oninput: () => { g[k] = w.value; apply(false); }, onchange: () => { g[k] = w.value; apply(true); } }); return h('label', { class: 'sw well solid', style: `background:${g[k]}`, title: label }, w); };
      return h('div', { class: 'row' }, well('a', 'Gradient start color'), well('b', 'Gradient end color'), slider('Angle', 0, 360, 5, g.ang, (v, f) => { g.ang = v; apply(f); }, (v) => `${v}°`));
    })()),
    h('h4', {}, 'Photo'),
    h('div', { class: 'row' },
      tbtn('upload', 'Upload a photo', async () => { const files = await pickFile('image/*'); if (files.length) { await S.fn.addFiles(files); ed().setAsBackground(); renderPanel(); } }),
      photo && tbtn('trash', 'Remove photo', () => { ed().removeBgPhoto(); renderPanel(); })),
    S.assets.length ? h('div', { class: 'grid3' }, S.assets.slice(0, 12).map((a) => h('button', { class: 'lib', 'aria-label': `Use ${a.name} as background`, onclick: async () => { await ed().addImage(a.url); ed().setAsBackground(); renderPanel(); } }, h('img', { src: a.url, alt: '', draggable: false, loading: 'lazy' })))) : null,
  ];
}

// ---------- draw ----------
const BRUSH = { pen: { alpha: 1, mult: 1, name: 'Pen' }, marker: { alpha: 1, mult: 3, name: 'Marker' }, highlighter: { alpha: 0.4, mult: 5, name: 'Highlighter' } };

export function applyDraw() {
  if (!ed()) return;
  if (S.tab !== 'draw' || !S.drawOn) { if (ed().drawing) { ed().setDraw(null); S.fn.modebar(null); } return; }
  const d = S.prefs.draw;
  const b = BRUSH[d.tool] || BRUSH.pen;
  const [r, g, bl] = [1, 3, 5].map((i) => parseInt(d.color.slice(i, i + 2), 16));
  const scale = Math.max(ed().w, ed().h) / 1000;
  ed().setDraw({ color: `rgba(${r},${g},${bl},${b.alpha})`, size: Math.max(1, d.size * b.mult * scale) });
  S.fn.modebar(`Drawing with the ${b.name.toLowerCase()}. Use two fingers to move the page.`, () => { S.drawOn = false; applyDraw(); renderPanel(); });
}

function drawPanel() {
  const d = S.prefs.draw;
  const upd = () => { savePrefs(); applyDraw(); renderPanel(); };
  return [
    h('h3', {}, 'Draw'),
    h('button', { class: `btn wide ${S.drawOn ? '' : 'primary'}`, 'data-k': 'draw-toggle', onclick: () => { S.drawOn = !S.drawOn; applyDraw(); renderPanel(); if (S.drawOn) added(); } }, h('span', { html: icon('draw', 16) }), S.drawOn ? 'Stop drawing' : 'Start drawing'),
    h('h4', {}, 'Tool'),
    segText(Object.entries(BRUSH).map(([k, v]) => [k, v.name]), d.tool, (v) => { d.tool = v; upd(); }),
    h('h4', {}, 'Color'),
    colorField(d.color, (c, final) => { if (c) { d.color = c; if (final) { savePrefs(); applyDraw(); } } }, { after: () => renderPanel() }),
    h('h4', {}, 'Size'),
    slider('Thickness', 1, 40, 1, d.size, (v, final) => { d.size = v; if (final) { savePrefs(); applyDraw(); } }),
    h('p', { class: 'hint' }, 'Each stroke becomes its own layer, so you can move, recolor or delete it afterwards.'),
  ];
}

// ---------- layers ----------
const layerName = (o) => (ed().kind(o) === 'text' && o.name !== 'Sticker' ? o.text.replace(/\s+/g, ' ').slice(0, 28) || 'Text' : o.name === 'Sticker' ? `${o.text} Sticker` : o.name || 'Shape');

function layersPanel() {
  const objs = ed().objects().reverse();
  const sel = new Set(ed().targets());
  let dragged = null;
  return [
    h('h3', {}, 'Layers'),
    objs.length ? h('ul', { class: 'layers' }, objs.map((o, i) => h('li', { class: `layer${sel.has(o) ? ' on' : ''}${o.visible ? '' : ' off'}`, draggable: true,
      ondragstart: (e) => { dragged = o; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'layer'); },
      ondragover: (e) => { if (dragged) { e.preventDefault(); e.currentTarget.classList.add('over'); } },
      ondragleave: (e) => e.currentTarget.classList.remove('over'),
      ondrop: (e) => { e.preventDefault(); if (dragged && dragged !== o) ed().moveLayer(dragged, i); dragged = null; } },
      h('button', { class: 'layer-main', onclick: () => ed().select(o) }, h('span', { class: 'layer-ic', html: icon({ text: 'text', image: 'photo', group: 'group', drawing: 'draw' }[ed().kind(o)] || 'shapes', 15) }), h('span', { class: 'layer-name' }, layerName(o))),
      h('button', { class: 'icon-btn tiny', title: 'Move up', 'aria-label': 'Move layer up', disabled: i === 0, html: icon('up', 13), onclick: () => ed().moveLayer(o, i - 1) }),
      h('button', { class: 'icon-btn tiny', title: 'Move down', 'aria-label': 'Move layer down', disabled: i === objs.length - 1, html: icon('down', 13), onclick: () => ed().moveLayer(o, i + 1) }),
      h('button', { class: 'icon-btn tiny keep', title: o.locked ? 'Unlock' : 'Lock', 'aria-label': o.locked ? 'Unlock layer' : 'Lock layer', 'aria-pressed': String(!!o.locked), html: icon(o.locked ? 'lock' : 'unlock', 14), onclick: () => ed().toggleLock(o) }),
      h('button', { class: 'icon-btn tiny keep', title: o.visible ? 'Hide' : 'Show', 'aria-label': o.visible ? 'Hide layer' : 'Show layer', html: icon(o.visible ? 'eye' : 'eyeOff', 14), onclick: () => ed().toggleVisible(o) }))))
      : h('p', { class: 'hint' }, 'Nothing on the page yet. Add text, a photo or an element to begin.'),
    objs.length > 1 ? h('p', { class: 'hint' }, 'The top of the list is the front of the page. Drag a row, or use the arrows, to reorder.') : null,
  ];
}

// ---------- uploads ----------
function uploadsPanel() {
  return [
    h('h3', {}, 'Uploads'),
    h('button', { class: 'btn primary wide', 'data-k': 'upload', onclick: async () => S.fn.addFiles(await pickFile('image/*', true), null, false) }, h('span', { html: icon('upload', 16) }), 'Upload photos'),
    h('p', { class: 'hint' }, `Everything you upload is kept here for all your designs. Tap one to add it to the page. You can also drag photos onto the page${matchMedia('(pointer: coarse)').matches ? '' : ` or paste with ${CMD}V`}.`),
    S.assets.length
      ? h('div', { class: 'grid2' }, S.assets.map((a) => h('div', { class: 'lib-wrap' },
        h('button', { class: 'lib', 'aria-label': `Add ${a.name} to the page`, title: a.name, 'data-asset': a.id, onclick: add(() => ed().addImage(a.url)) }, h('img', { src: a.url, alt: '', draggable: false, loading: 'lazy' })),
        h('button', { class: 'icon-btn tiny lib-more', title: 'More', 'aria-label': `Options for ${a.name}`, html: icon('more', 14), onclick: (e) => {
          const r = e.currentTarget.getBoundingClientRect();
          popMenu([
            ['Add to Page', '', add(() => ed().addImage(a.url))],
            ['Use as Background', '', async () => { await ed().addImage(a.url); ed().setAsBackground(); added(); }],
            null,
            ['Remove from Uploads', '', async () => {
              if (!(await confirmSheet({ title: 'Remove this photo from Uploads?', sub: 'Designs that already use it keep their copy.', action: 'Remove' }))) return;
              await store.assets.delete(a.id);
              S.assets = S.assets.filter((x) => x.id !== a.id);
              renderPanel();
            }],
          ], r.left, r.bottom + 4);
        } }))))
      : h('div', { class: 'drop' }, h('span', { html: icon('photo', 26) }), 'Photos you upload are saved here'),
  ];
}

export function renderPanel() {
  const $ = S.$;
  if (!ed() || !$.panel) return;
  for (const b of $.rail.querySelectorAll('.rail-btn')) b.setAttribute('aria-pressed', String(b.dataset.tab === S.tab && S.panelOpen));
  const P = {
    templates: () => [
      h('h3', {}, 'Templates'),
      catChips(S.prefs.tplCat, (c) => { S.prefs.tplCat = c; savePrefs(); renderPanel(); }),
      tbtn('star', 'Save this design as a template', () => S.fn.saveTemplate(), { class: 'btn small wide', 'data-k': 'save-template' }),
      h('p', { class: 'hint' }, 'Choosing a template replaces the current design. You can undo it.'),
      templateGrid(S.prefs.tplCat, add((t) => ed().applyTemplate(t)))],
    text: () => [
      h('h3', {}, 'Text'),
      TEXT_STYLES.map((s) => h('button', { class: `text-add ${s.cls}`, onclick: add(() => ed().addText(s.spec)) }, s.label)),
      h('h4', {}, 'Font styles'),
      h('div', { class: 'grid2' }, TEXT_COMBOS.map((s) => h('button', { class: 'combo', 'data-combo': s.label, onclick: add(() => ed().addText(s.spec)) },
        h('span', { class: 'combo-sample', style: s.css }, s.sample), h('span', { class: 'combo-name' }, s.font)))),
      h('p', { class: 'hint' }, 'Double-click text on the page to edit it. Fonts, effects and colors are in the Format panel on the right.')],
    shapes: () => [
      h('h3', {}, 'Elements'),
      h('h4', {}, 'Shapes'),
      h('div', { class: 'grid4' }, SHAPES.filter((s) => !s.group).map((s) => h('button', { class: 'shape', title: s.name, 'aria-label': `Add ${s.name}`, 'data-shape': s.id, onclick: add(() => ed().addShape(s.id)), html: shapeSvg(s) }))),
      h('h4', {}, 'Lines & arrows'),
      h('div', { class: 'grid4' }, SHAPES.filter((s) => s.group === 'lines').map((s) => h('button', { class: 'shape', title: s.name, 'aria-label': `Add ${s.name}`, 'data-shape': s.id, onclick: add(() => ed().addShape(s.id)), html: shapeSvg(s) }))),
      h('p', { class: 'hint' }, 'To put a photo inside a shape, select the photo and choose Cut to shape.')],
    photo: uploadsPanel,
    sticker: () => [
      h('h3', {}, 'Stickers'),
      STICKER_GROUPS.map((g) => [h('h4', {}, g.name), h('div', { class: 'grid5' }, g.items.map((s) => h('button', { class: 'emoji', 'aria-label': `Add ${s}`, onclick: add(() => ed().addSticker(s)) }, s)))])],
    draw: drawPanel,
    bg: backgroundPanel,
    layers: layersPanel,
  };
  const top = $.panel.dataset.tab === S.tab ? $.panel.scrollTop : 0;
  $.panel.dataset.tab = S.tab;
  $.panel.replaceChildren(...P[S.tab]().flat(9).filter(Boolean));
  $.panel.scrollTop = top;
}

export { uid };
