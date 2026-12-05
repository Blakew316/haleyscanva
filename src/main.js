import './style.css';
import { Editor, fillCss, renderTemplateThumb } from './editor.js';
import { PRESETS, FONTS, SWATCHES, GRADIENTS, SHAPES, STICKERS, TEXT_STYLES, TEXT_COMBOS, IMAGE_PRESETS, TEMPLATES } from './data.js';
import { icon } from './icons.js';
import { store } from './store.js';

// ---------- tiny DOM helper ----------
const h = (tag, attrs, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' || k.startsWith('aria-') || k.startsWith('data-') || !(k in el)) el.setAttribute(k, v === true ? '' : v);
    else el[k] = v;
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
};
const uid = () => Math.random().toString(36).slice(2, 10);
const app = document.getElementById('app');
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const CMD = isMac ? '⌘' : 'Ctrl+';

let ed = null; // the open Editor
let design = null; // { id, name, w, h }
let tab = 'templates';
let library = [];
let userName = 'Haley';
let saveTimer = null;
const thumbs = new Map();

const templateThumb = (t) => {
  if (!thumbs.has(t.id)) thumbs.set(t.id, renderTemplateThumb(t));
  return thumbs.get(t.id);
};
const lazyImg = (promise, alt) => {
  const img = h('img', { alt, draggable: false });
  promise.then((u) => (img.src = u));
  return img;
};

// ---------- sheets (modal dialogs that slide from the top, macOS style) ----------
function sheet(build) {
  return new Promise((resolve) => {
    const dlg = h('dialog', { class: 'sheet' });
    const close = (v) => { dlg.close(); dlg.remove(); resolve(v); };
    dlg.append(build(close));
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(null); });
    dlg.addEventListener('click', (e) => e.target === dlg && close(null));
    document.body.append(dlg);
    dlg.showModal();
  });
}

function sizeSheet({ title, sub, w = 1200, h: hh = 800, action = 'Create' }) {
  return sheet((close) => {
    const wi = h('input', { type: 'number', min: 50, max: 6000, value: w, id: 'sz-w' });
    const hi = h('input', { type: 'number', min: 50, max: 6000, value: hh, id: 'sz-h' });
    const err = h('p', { class: 'sheet-err', role: 'alert' });
    const submit = (e) => {
      e.preventDefault();
      const W = Math.round(+wi.value);
      const H = Math.round(+hi.value);
      if (!(W >= 50 && W <= 6000 && H >= 50 && H <= 6000)) { err.textContent = 'Use a width and height between 50 and 6000 pixels.'; return; }
      close({ w: W, h: H });
    };
    return h('form', { onsubmit: submit },
      h('h2', {}, title), sub && h('p', { class: 'sheet-sub' }, sub),
      h('div', { class: 'size-fields' },
        h('label', { for: 'sz-w' }, 'Width', wi), h('span', { class: 'times' }, '×'), h('label', { for: 'sz-h' }, 'Height', hi), h('span', { class: 'unit' }, 'px')),
      err,
      h('div', { class: 'sheet-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => close(null) }, 'Cancel'),
        h('button', { type: 'submit', class: 'btn primary' }, action)));
  });
}

function confirmSheet({ title, sub, action }) {
  return sheet((close) => h('div', {},
    h('h2', {}, title), h('p', { class: 'sheet-sub' }, sub),
    h('div', { class: 'sheet-actions' },
      h('button', { class: 'btn', onclick: () => close(false), autofocus: true }, 'Cancel'),
      h('button', { class: 'btn danger', onclick: () => close(true) }, action))));
}

// ---------- home ----------
async function showHome() {
  if (ed) { await saveNow(); ed.dispose(); ed = null; design = null; }
  document.title = 'Lilac Studio';
  const designs = await store.listDesigns();
  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  const nameEl = h('span', { class: 'hello-name', contentEditable: 'plaintext-only', spellcheck: false, title: 'Click to change your name',
    onblur: (e) => { userName = e.target.textContent.trim() || 'Haley'; e.target.textContent = userName; store.set('name', userName); },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } } }, userName);

  const presetCard = (p) => {
    const s = 58 / Math.max(p.w, p.h);
    return h('button', { class: 'preset', onclick: () => newDesign({ name: p.name, w: p.w, h: p.h }) },
      h('span', { class: 'preset-art' }, h('span', { class: 'preset-page', style: `width:${Math.max(14, p.w * s)}px;height:${Math.max(14, p.h * s)}px` })),
      h('span', { class: 'preset-name' }, p.name), h('span', { class: 'preset-size' }, `${p.w} × ${p.h}`));
  };

  const designCard = (d) => h('div', { class: 'design' },
    h('button', { class: 'design-open', onclick: () => openDesign(d.id), 'aria-label': `Open ${d.name}` },
      h('span', { class: 'design-thumb' }, d.thumb ? h('img', { src: d.thumb, alt: '', draggable: false }) : null)),
    h('div', { class: 'design-meta' },
      h('div', {}, h('div', { class: 'design-name' }, d.name), h('div', { class: 'design-sub' }, `${d.w} × ${d.h} · ${ago(d.updated)}`)),
      h('button', { class: 'icon-btn', title: 'Delete design', 'aria-label': `Delete ${d.name}`, html: icon('trash', 16),
        onclick: async () => {
          if (await confirmSheet({ title: `Delete “${d.name}”?`, sub: 'This design will be removed from this Mac. You can’t undo this.', action: 'Delete' })) { await store.deleteDesign(d.id); showHome(); }
        } })));

  app.replaceChildren(h('div', { class: 'home' },
    h('header', { class: 'home-bar' }, h('div', { class: 'brand' }, h('span', { class: 'logo', html: logo() }), 'Lilac Studio')),
    h('div', { class: 'home-scroll' }, h('div', { class: 'home-inner' },
      h('section', { class: 'hero' },
        h('h1', {}, `Good ${part}, `, nameEl, '.'),
        h('p', {}, 'What would you like to make today?')),
      h('section', {},
        h('h2', {}, 'Start a new design'),
        h('div', { class: 'presets' },
          PRESETS.map(presetCard),
          h('button', { class: 'preset custom', onclick: async () => { const s = await sizeSheet({ title: 'Custom size', sub: 'Choose the exact size of your design in pixels.' }); if (s) newDesign({ name: 'Untitled design', ...s }); } },
            h('span', { class: 'preset-art' }, h('span', { class: 'preset-plus', html: icon('plus', 22) })),
            h('span', { class: 'preset-name' }, 'Custom size'), h('span', { class: 'preset-size' }, 'Any width × height')))),
      h('section', {},
        h('h2', {}, 'Start from a template'),
        h('div', { class: 'tpl-row' }, TEMPLATES.map((t) => h('button', { class: 'tpl', onclick: () => newDesign({ name: t.name, w: t.w, h: t.h, template: t }) },
          h('span', { class: 'tpl-thumb' }, lazyImg(templateThumb(t), '')), h('span', { class: 'tpl-name' }, t.name))))),
      h('section', {},
        h('h2', {}, 'Your designs'),
        designs.length
          ? h('div', { class: 'designs' }, designs.map(designCard))
          : h('div', { class: 'empty' }, h('span', { class: 'empty-art', html: logo(44) }), h('p', {}, 'Your designs will appear here.'), h('p', { class: 'muted' }, 'Everything saves automatically on this Mac.')))))));
}

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} hr ago`;
  return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const logo = (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9b4f6"/><stop offset="1" stop-color="#8e6fe0"/></linearGradient></defs><rect width="32" height="32" rx="8" fill="url(#lg${s})"/><path d="M16 16c-4-5.500-3.500-10.500 0-11 3.500.500 4 5.500 0 11 5.500-4 10.500-3.500 11 0-.500 3.500-5.500 4-11 0 4 5.500 3.500 10.500 0 11-3.500-.500-4-5.500 0-11-5.500 4-10.500 3.500-11 0 .500-3.500 5.500-4 11 0Z" fill="#fff"/></svg>`;

async function newDesign({ name, w, h: hh, template }) {
  design = { id: uid(), name, w, h: hh };
  await showEditor({ w, h: hh, objects: null }, template);
  scheduleSave();
}

async function openDesign(id) {
  const d = await store.getDesign(id);
  if (!d) return showHome();
  design = { id: d.id, name: d.name, w: d.w, h: d.h };
  await showEditor(d);
}

// ---------- editor shell ----------
let $ = {};

async function showEditor(doc, template) {
  $ = {};
  const tabs = [['templates', 'Templates'], ['text', 'Text'], ['shapes', 'Elements'], ['photo', 'Photos'], ['sticker', 'Stickers'], ['layers', 'Layers']];
  $.rail = h('nav', { class: 'rail', 'aria-label': 'Tools' }, tabs.map(([id, label]) =>
    h('button', { class: 'rail-btn', 'data-tab': id, onclick: () => { tab = id; renderPanel(); } }, h('span', { html: icon(id, 20) }), h('span', {}, label))));
  $.panel = h('aside', { class: 'panel' });
  $.inspector = h('aside', { class: 'inspector', 'aria-label': 'Inspector' });
  $.canvas = h('canvas');
  $.shadow = h('div', { class: 'page-shadow' });
  $.cropbar = h('div', { class: 'cropbar', hidden: true },
    h('span', {}, 'Drag the handles to crop'),
    h('button', { class: 'btn small', onclick: () => ed.endCrop(false) }, 'Cancel'),
    h('button', { class: 'btn small primary', onclick: () => ed.endCrop(true) }, 'Done'));
  $.zoomLabel = h('button', { class: 'zoom-label', title: 'Fit to window', onclick: () => ed.fit() }, '100%');
  $.stage = h('main', { class: 'stage' }, $.shadow, $.canvas, $.cropbar,
    h('div', { class: 'zoomctl' },
      h('button', { class: 'icon-btn', title: `Zoom out (${CMD}−)`, 'aria-label': 'Zoom out', html: icon('minus', 16), onclick: () => ed.zoomBy(1 / 1.25) }),
      $.zoomLabel,
      h('button', { class: 'icon-btn', title: `Zoom in (${CMD}+)`, 'aria-label': 'Zoom in', html: icon('plus', 16), onclick: () => ed.zoomBy(1.25) })));
  $.name = h('input', { class: 'doc-name', value: design.name, spellcheck: false, 'aria-label': 'Design name',
    onchange: (e) => { design.name = e.target.value.trim() || 'Untitled design'; e.target.value = design.name; document.title = `${design.name} — Lilac Studio`; scheduleSave(); },
    onkeydown: (e) => e.key === 'Enter' && e.target.blur() });
  $.size = h('button', { class: 'doc-size', title: 'Resize design', onclick: resizeDesign });
  $.undo = h('button', { class: 'icon-btn', title: `Undo (${CMD}Z)`, 'aria-label': 'Undo', html: icon('undo'), onclick: () => ed.undo() });
  $.redo = h('button', { class: 'icon-btn', title: `Redo (⇧${CMD}Z)`, 'aria-label': 'Redo', html: icon('redo'), onclick: () => ed.redo() });
  $.status = h('span', { class: 'status', 'aria-live': 'polite' }, 'Saved');
  $.export = h('button', { class: 'btn primary', onclick: (e) => exportPopover(e.currentTarget) }, h('span', { html: icon('export', 16) }), 'Export');

  app.replaceChildren(h('div', { class: 'editor' },
    h('header', { class: 'toolbar' },
      h('div', { class: 'tb-left' },
        h('button', { class: 'icon-btn', title: 'All designs', 'aria-label': 'Back to all designs', html: icon('back'), onclick: showHome }),
        h('div', { class: 'doc-title' }, $.name, $.size)),
      h('div', { class: 'tb-mid' }, $.undo, $.redo),
      h('div', { class: 'tb-right' }, $.status, $.export)),
    h('div', { class: 'work' }, $.rail, $.panel, $.stage, $.inspector)));

  ed = new Editor($.canvas, $.stage, $.shadow, {
    selection: () => { renderInspector(); if (tab === 'layers') renderPanel(); },
    change: () => { refreshToolbar(); scheduleSave(); if (tab === 'layers') renderPanel(); },
    zoom: () => ($.zoomLabel.textContent = `${Math.round(ed.zoom() * 100)}%`),
    crop: (on) => { $.cropbar.hidden = !on; renderInspector(); },
  });
  ed.resize();
  await ed.load(doc);
  if (template) await ed.applyTemplate(template);
  ed.fit();
  ed.reset();
  document.title = `${design.name} — Lilac Studio`;
  wireStage();
  renderPanel();
  renderInspector();
  refreshToolbar();
}

function refreshToolbar() {
  if (!ed) return;
  $.undo.disabled = !ed.canUndo();
  $.redo.disabled = !ed.canRedo();
  design.w = ed.w;
  design.h = ed.h;
  $.size.textContent = `${ed.w} × ${ed.h} px`;
}

function scheduleSave() {
  if (!ed) return;
  $.status.textContent = 'Saving…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 700);
}

async function saveNow() {
  clearTimeout(saveTimer);
  if (!ed || !design || ed.cropping) return;
  try {
    await store.putDesign({ ...design, w: ed.w, h: ed.h, objects: ed.serialize(), thumb: ed.thumb(), updated: Date.now() });
    if ($.status) $.status.textContent = 'Saved';
  } catch (err) {
    console.error(err);
    if ($.status) $.status.textContent = 'Couldn’t save';
  }
}

async function resizeDesign() {
  const s = await sizeSheet({ title: 'Resize design', sub: 'Your artwork is scaled and centred to fit the new size.', w: ed.w, h: ed.h, action: 'Resize' });
  if (s && (s.w !== ed.w || s.h !== ed.h)) ed.resizeDoc(s.w, s.h);
}

// ---------- photos ----------
function readImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * s);
      cv.height = Math.round(img.naturalHeight * s);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(/jpe?g/.test(file.type) ? cv.toDataURL('image/jpeg', 0.9) : cv.toDataURL('image/png'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
    img.src = url;
  });
}

async function addFiles(files, at) {
  const imgs = [...files].filter((f) => f.type.startsWith('image/'));
  if (!imgs.length) { toast('Only image files can be added.'); return; }
  for (const f of imgs) {
    try {
      const url = await readImage(f);
      library = [url, ...library.filter((u) => u !== url)].slice(0, 30);
      await ed.addImage(url, at);
    } catch { toast(`“${f.name}” couldn’t be opened. Try a JPG or PNG.`); }
  }
  store.set('library', library).catch(() => {});
  if (tab === 'photo') renderPanel();
}

function pickFiles() {
  const inp = h('input', { type: 'file', accept: 'image/*', multiple: true, onchange: () => addFiles(inp.files) });
  inp.click();
}

function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}

// ---------- left panel ----------
function renderPanel() {
  for (const b of $.rail.children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  const P = {
    templates: () => [
      h('h3', {}, 'Templates'), h('p', { class: 'hint' }, 'Choosing a template replaces the current design. You can undo it.'),
      h('div', { class: 'grid2' }, TEMPLATES.map((t) => h('button', { class: 'tpl', onclick: () => ed.applyTemplate(t) },
        h('span', { class: 'tpl-thumb' }, lazyImg(templateThumb(t), '')), h('span', { class: 'tpl-name' }, t.name))))],
    text: () => [
      h('h3', {}, 'Text'),
      TEXT_STYLES.map((s) => h('button', { class: `text-add ${s.cls}`, onclick: () => ed.addText(s.spec) }, s.label)),
      h('h4', {}, 'Styles'),
      h('div', { class: 'grid2' }, TEXT_COMBOS.map((s) => h('button', { class: 'combo', onclick: () => ed.addText(s.spec) },
        h('span', { class: 'combo-sample', style: s.css }, s.sample), h('span', { class: 'combo-name' }, s.font)))),
      h('p', { class: 'hint' }, 'Double-click any text on the page to edit it.')],
    shapes: () => [
      h('h3', {}, 'Elements'),
      h('div', { class: 'grid4' }, SHAPES.map((s) => h('button', { class: 'shape', title: s.name, 'aria-label': `Add ${s.name}`, onclick: () => ed.addShape(s.id), html: shapeSvg(s) })))],
    photo: () => [
      h('h3', {}, 'Photos'),
      h('button', { class: 'btn primary wide', onclick: pickFiles }, h('span', { html: icon('upload', 16) }), 'Upload photos'),
      h('p', { class: 'hint' }, `You can also drag photos onto the page, or paste with ${CMD}V.`),
      library.length
        ? h('div', { class: 'grid2' }, library.map((u) => h('button', { class: 'lib', 'aria-label': 'Add photo to page', onclick: () => ed.addImage(u) }, h('img', { src: u, alt: '', draggable: false }))))
        : h('div', { class: 'drop' }, h('span', { html: icon('photo', 26) }), 'Photos you add will be kept here')],
    sticker: () => [
      h('h3', {}, 'Stickers'),
      h('div', { class: 'grid4' }, STICKERS.map((s) => h('button', { class: 'emoji', 'aria-label': `Add ${s}`, onclick: () => ed.addSticker(s) }, s)))],
    layers: () => {
      const objs = ed.objects().reverse();
      const sel = new Set(ed.targets());
      return [
        h('h3', {}, 'Layers'),
        objs.length ? h('ul', { class: 'layers' }, objs.map((o) => h('li', { class: `layer${sel.has(o) ? ' on' : ''}${o.visible ? '' : ' off'}` },
          h('button', { class: 'layer-main', onclick: () => ed.select(o) }, h('span', { class: 'layer-ic', html: icon({ text: 'text', image: 'photo', group: 'group' }[ed.kind(o)] || 'shapes', 15) }), h('span', { class: 'layer-name' }, layerName(o))),
          h('button', { class: 'icon-btn tiny', title: o.locked ? 'Unlock' : 'Lock', 'aria-label': o.locked ? 'Unlock layer' : 'Lock layer', 'aria-pressed': !!o.locked, html: icon(o.locked ? 'lock' : 'unlock', 14), onclick: () => ed.toggleLock(o) }),
          h('button', { class: 'icon-btn tiny', title: o.visible ? 'Hide' : 'Show', 'aria-label': o.visible ? 'Hide layer' : 'Show layer', html: icon(o.visible ? 'eye' : 'eyeOff', 14), onclick: () => ed.toggleVisible(o) }))))
          : h('p', { class: 'hint' }, 'Nothing on the page yet. Add text, a photo or an element to begin.')];
    },
  };
  $.panel.replaceChildren(...P[tab]().flat());
}

const layerName = (o) => (ed.kind(o) === 'text' && o.name !== 'Sticker' ? o.text.replace(/\s+/g, ' ').slice(0, 28) || 'Text' : o.name === 'Sticker' ? `${o.text} Sticker` : o.name || 'Shape');

function shapeSvg(s) {
  const body = s.kind === 'rect' ? `<rect x="8" y="8" width="84" height="84" rx="${s.rx || 0}"/>`
    : s.kind === 'ellipse' ? '<circle cx="50" cy="50" r="44"/>'
    : s.kind === 'line' ? '<rect x="6" y="46" width="88" height="8" rx="4"/>'
    : `<path d="${s.d}"/>`;
  return `<svg viewBox="0 0 100 100" width="36" height="36" fill="currentColor" aria-hidden="true">${body}</svg>`;
}

// ---------- inspector ----------
const section = (title, ...kids) => h('section', { class: 'insp-sec' }, title && h('h4', {}, title), kids);
const row = (...kids) => h('div', { class: 'row' }, kids);
const ibtn = (ic, label, onclick, pressed) => h('button', { class: 'icon-btn', title: label, 'aria-label': label, 'aria-pressed': pressed == null ? null : String(!!pressed), html: icon(ic, 17), onclick });

function slider(label, min, max, step, value, onInput, fmt = (v) => v) {
  const out = h('output', {}, fmt(value));
  const id = `s-${uid()}`;
  const inp = h('input', { type: 'range', id, min, max, step, value,
    oninput: () => { out.textContent = fmt(+inp.value); onInput(+inp.value, false); },
    onchange: () => onInput(+inp.value, true) });
  return h('div', { class: 'slider' }, h('label', { for: id }, label), inp, out);
}

function colors(current, onPick, { gradients = false, none = false } = {}) {
  const cur = typeof current === 'string' ? current.toLowerCase() : current ? fillCss(current) : '';
  const well = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/.test(cur) ? cur : '#8e6fe0', 'aria-label': 'Custom colour',
    oninput: () => onPick(well.value, false), onchange: () => { onPick(well.value, true); renderInspector(); } });
  const sw = (fill, label) => h('button', { class: 'sw', style: `background:${fillCss(fill)}`, title: label, 'aria-label': label,
    'aria-pressed': String((typeof fill === 'string' ? fill.toLowerCase() : fillCss(fill)) === cur), onclick: () => { onPick(fill, true); renderInspector(); } });
  return h('div', { class: 'colors' },
    h('div', { class: 'sw-grid' },
      none && h('button', { class: 'sw none', title: 'None', 'aria-label': 'No colour', 'aria-pressed': String(!current), onclick: () => { onPick(null, true); renderInspector(); } }),
      SWATCHES.slice(0, none ? 14 : 15).map((c) => sw(c, c)),
      h('label', { class: 'sw well', title: 'Custom colour' }, well)),
    gradients && h('div', { class: 'sw-grid grads' }, GRADIENTS.map((g, i) => sw(g, `Gradient ${i + 1}`))));
}

function arrangeSection(o) {
  return [
    section('Arrange',
      row(h('div', { class: 'seg' }, ibtn('pLeft', 'Align left', () => ed.align('left')), ibtn('pCenter', 'Align centre', () => ed.align('center')), ibtn('pRight', 'Align right', () => ed.align('right'))),
        h('div', { class: 'seg' }, ibtn('pTop', 'Align top', () => ed.align('top')), ibtn('pMiddle', 'Align middle', () => ed.align('middle')), ibtn('pBottom', 'Align bottom', () => ed.align('bottom')))),
      row(h('div', { class: 'seg' }, ibtn('front', `Bring to front (⌥${CMD}])`, () => ed.order('front')), ibtn('up', `Bring forward (${CMD}])`, () => ed.order('forward')), ibtn('down', `Send backward (${CMD}[)`, () => ed.order('backward')), ibtn('back2', `Send to back (⌥${CMD}[)`, () => ed.order('back'))),
        h('div', { class: 'seg' }, ibtn('flipH', 'Flip horizontally', () => ed.set({ flipX: !o.flipX })), ibtn('flipV', 'Flip vertically', () => ed.set({ flipY: !o.flipY }))))),
    section(null,
      row(h('button', { class: 'btn small', onclick: () => ed.duplicate() }, h('span', { html: icon('duplicate', 15) }), 'Duplicate'),
        h('button', { class: 'btn small', 'aria-pressed': String(!!o.locked), onclick: () => ed.toggleLock() }, h('span', { html: icon(o.locked ? 'lock' : 'unlock', 15) }), o.locked ? 'Unlock' : 'Lock'),
        h('button', { class: 'btn small danger-text', onclick: () => ed.remove() }, h('span', { html: icon('trash', 15) }), 'Delete')))];
}

const opacitySlider = (o) => slider('Opacity', 0, 100, 1, Math.round((o.opacity ?? 1) * 100), (v, f) => ed.set({ opacity: v / 100 }, f), (v) => `${v}%`);
const shadowToggle = (o) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!o.shadow, onchange: (e) => ed.setShadow(e.target.checked) }), 'Drop shadow');

function renderInspector() {
  if (!ed) return;
  if (ed.cropping) {
    $.inspector.replaceChildren(h('div', { class: 'insp-head' }, 'Crop'), section(null, h('p', { class: 'hint' }, 'Drag the handles to choose what to keep, or drag inside the box to move it. Press Return when you’re done.')));
    return;
  }
  const o = ed.active();
  const kind = ed.kind(o);
  const out = [];

  if (kind === 'none') {
    out.push(h('div', { class: 'insp-head' }, 'Design'),
      section('Background', colors(ed.bg?.fill, (c, f) => ed.setBg(c, f), { gradients: true })),
      section('Page', row(h('span', { class: 'kv' }, `${ed.w} × ${ed.h} px`), h('button', { class: 'btn small', onclick: resizeDesign }, 'Resize…'))),
      section('Tips', h('ul', { class: 'tips' },
        h('li', {}, 'Scroll to move around. Pinch or hold ', h('kbd', {}, isMac ? '⌘' : 'Ctrl'), ' and scroll to zoom.'),
        h('li', {}, 'Hold ', h('kbd', {}, 'Space'), ' and drag to pan.'),
        h('li', {}, 'Hold ', h('kbd', {}, '⇧'), ' and click to select several things.'),
        h('li', {}, 'Right-click anything for more options.'))));
  }

  if (kind === 'text') {
    const sticker = o.name === 'Sticker';
    const bold = +o.fontWeight >= 600 || o.fontWeight === 'bold';
    out.push(h('div', { class: 'insp-head' }, sticker ? 'Sticker' : 'Text'));
    if (!sticker) {
      const known = FONTS.some((f) => f.family === o.fontFamily);
      const sel = h('select', { class: 'select', 'aria-label': 'Font', onchange: (e) => ed.set({ fontFamily: e.target.value }) },
        !known && h('option', { value: o.fontFamily, selected: true }, o.fontFamily),
        FONTS.map((f) => h('option', { value: f.family, selected: f.family === o.fontFamily, style: `font-family:${f.family}` }, f.label)));
      const size = h('input', { type: 'number', class: 'num', min: 6, max: 2000, value: Math.round(o.fontSize * o.scaleY), 'aria-label': 'Font size',
        onchange: (e) => { const v = Math.min(2000, Math.max(6, +e.target.value || 12)); ed.set({ fontSize: v / o.scaleY }); } });
      out.push(
        section('Font', sel,
          row(size,
            h('div', { class: 'seg' }, ibtn('bold', `Bold (${CMD}B)`, () => { ed.set({ fontWeight: bold ? '400' : '700' }); renderInspector(); }, bold),
              ibtn('italic', `Italic (${CMD}I)`, () => { ed.set({ fontStyle: o.fontStyle === 'italic' ? 'normal' : 'italic' }); renderInspector(); }, o.fontStyle === 'italic'),
              ibtn('underline', `Underline (${CMD}U)`, () => { ed.set({ underline: !o.underline }); renderInspector(); }, o.underline))),
          row(h('div', { class: 'seg grow' }, ['left', 'center', 'right'].map((a, i) => ibtn(['alignL', 'alignC', 'alignR'][i], `Align ${a}`, () => { ed.set({ textAlign: a }); renderInspector(); }, o.textAlign === a))))),
        section('Colour', colors(o.fill, (c, f) => ed.set({ fill: c }, f), { gradients: true })),
        section('Spacing',
          slider('Letters', -100, 800, 10, o.charSpacing || 0, (v, f) => ed.set({ charSpacing: v }, f), (v) => v / 10),
          slider('Lines', 0.7, 2.5, 0.05, o.lineHeight, (v, f) => ed.set({ lineHeight: v }, f), (v) => v.toFixed(2))));
    }
    out.push(section('Appearance', opacitySlider(o), !sticker && shadowToggle(o)), ...arrangeSection(o));
  }

  if (kind === 'shape') {
    out.push(h('div', { class: 'insp-head' }, o.name || 'Shape'),
      section('Fill', colors(o.fill, (c, f) => ed.set({ fill: c ?? 'rgba(0,0,0,0)' }, f), { gradients: true })),
      section('Border',
        colors(o.stroke && o.strokeWidth ? o.stroke : null, (c, f) => ed.set(c ? { stroke: c, strokeWidth: (o.stroke && o.strokeWidth) || Math.max(2, Math.round(Math.min(ed.w, ed.h) / 150)) } : { stroke: null, strokeWidth: 0 }, f), { none: true }),
        o.stroke && o.strokeWidth ? slider('Width', 1, 60, 1, o.strokeWidth, (v, f) => ed.set({ strokeWidth: v }, f)) : null),
      section('Appearance',
        o.type === 'rect' && slider('Corners', 0, 100, 1, ed.radiusOf(o), (v, f) => ed.setRadius(v, f), (v) => `${v}%`),
        opacitySlider(o), shadowToggle(o)),
      ...arrangeSection(o));
  }

  if (kind === 'image') {
    const fx = o.fx || {};
    const same = (a, b) => JSON.stringify(Object.entries(a).filter(([, v]) => v).sort()) === JSON.stringify(Object.entries(b).filter(([, v]) => v).sort());
    out.push(h('div', { class: 'insp-head' }, 'Photo'),
      section(null, row(
        h('button', { class: 'btn small', disabled: !!o.locked, onclick: () => ed.startCrop() }, h('span', { html: icon('crop', 15) }), 'Crop'),
        h('button', { class: 'btn small', onclick: () => ed.setAsBackground() }, h('span', { html: icon('bg', 15) }), 'Set as background'))),
      section('Filters', h('div', { class: 'presets-fx' }, IMAGE_PRESETS.map((p) => h('button', { class: 'fx', 'aria-pressed': String(same(p.fx, fx)), onclick: () => { ed.setFx(p.fx, true, true); renderInspector(); } },
        h('span', { class: `fx-dot fx-${p.name.toLowerCase()}` }), p.name)))),
      section('Adjust',
        slider('Brightness', -50, 50, 1, Math.round((fx.brightness || 0) * 100), (v, f) => ed.setFx({ brightness: v / 100 }, f)),
        slider('Contrast', -50, 50, 1, Math.round((fx.contrast || 0) * 100), (v, f) => ed.setFx({ contrast: v / 100 }, f)),
        slider('Saturation', -100, 100, 1, Math.round((fx.saturation || 0) * 100), (v, f) => ed.setFx({ saturation: v / 100 }, f)),
        slider('Warmth', -100, 100, 1, Math.round((fx.warmth || 0) * 100), (v, f) => ed.setFx({ warmth: v / 100 }, f)),
        slider('Blur', 0, 100, 1, Math.round((fx.blur || 0) * 200), (v, f) => ed.setFx({ blur: v / 200 }, f))),
      section('Appearance', slider('Corners', 0, 100, 1, ed.radiusOf(o), (v, f) => ed.setRadius(v, f), (v) => `${v}%`), opacitySlider(o), shadowToggle(o)),
      ...arrangeSection(o));
  }

  if (kind === 'multi' || kind === 'group') {
    out.push(h('div', { class: 'insp-head' }, kind === 'multi' ? `${o.getObjects().length} items selected` : 'Group'),
      section(null, kind === 'multi'
        ? h('button', { class: 'btn small', onclick: () => ed.group() }, h('span', { html: icon('group', 15) }), `Group  ${CMD}G`)
        : h('button', { class: 'btn small', onclick: () => ed.ungroup() }, h('span', { html: icon('group', 15) }), `Ungroup  ⇧${CMD}G`)),
      kind === 'group' && section('Appearance', opacitySlider(o)),
      ...arrangeSection(o));
  }
  $.inspector.replaceChildren(...out.flat().filter(Boolean));
}

// ---------- export ----------
function closePopovers() { document.querySelectorAll('.popover, .menu').forEach((p) => p.remove()); }

function exportPopover(anchor) {
  if (document.querySelector('.popover')) return closePopovers();
  let format = 'png';
  let scale = 1;
  let transparent = false;
  const pop = h('div', { class: 'popover', role: 'dialog', 'aria-label': 'Export' });
  const draw = () => {
    pop.replaceChildren(
      h('h4', {}, 'Format'),
      h('div', { class: 'seg text grow' }, [['png', 'PNG'], ['jpeg', 'JPG']].map(([f, l]) => h('button', { 'aria-pressed': String(format === f), onclick: () => { format = f; draw(); } }, l))),
      h('p', { class: 'hint' }, format === 'png' ? 'Best for graphics, banners and anything with text.' : 'Smaller files. Best for photos.'),
      h('h4', {}, 'Size'),
      h('div', { class: 'seg text grow' }, [1, 2, 3].map((s) => h('button', { 'aria-pressed': String(scale === s), onclick: () => { scale = s; draw(); } }, `${s}×`))),
      h('p', { class: 'hint' }, `${ed.w * scale} × ${ed.h * scale} pixels`),
      format === 'png' && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: transparent, onchange: (e) => (transparent = e.target.checked) }), 'Transparent background'),
      h('button', { class: 'btn primary wide', onclick: async () => {
        ed.deselect();
        const url = ed.render({ format, multiplier: scale, transparent: format === 'png' && transparent, quality: 0.94 });
        const blob = await (await fetch(url)).blob();
        const a = h('a', { href: URL.createObjectURL(blob), download: `${design.name.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'design'}.${format === 'png' ? 'png' : 'jpg'}` });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        closePopovers();
        toast('Saved to your Downloads folder.');
      } }, 'Download'));
  };
  draw();
  document.body.append(pop);
  const r = anchor.getBoundingClientRect();
  pop.style.top = `${r.bottom + 8}px`;
  pop.style.right = `${Math.max(8, innerWidth - r.right)}px`;
}

// ---------- context menu ----------
function contextMenu(x, y) {
  closePopovers();
  const o = ed.active();
  const kind = ed.kind(o);
  const item = (label, key, fn, off) => h('button', { role: 'menuitem', disabled: !!off, onclick: () => { closePopovers(); fn(); } }, h('span', {}, label), key && h('kbd', {}, key));
  const sep = () => h('hr');
  const items = o ? [
    item('Cut', `${CMD}X`, async () => { await ed.copy(); ed.remove(); }),
    item('Copy', `${CMD}C`, () => ed.copy()),
    item('Paste', `${CMD}V`, () => ed.paste(), !ed.clipboard),
    item('Duplicate', `${CMD}D`, () => ed.duplicate()), sep(),
    item('Bring to Front', `⌥${CMD}]`, () => ed.order('front')),
    item('Bring Forward', `${CMD}]`, () => ed.order('forward')),
    item('Send Backward', `${CMD}[`, () => ed.order('backward')),
    item('Send to Back', `⌥${CMD}[`, () => ed.order('back')), sep(),
    kind === 'multi' && item('Group', `${CMD}G`, () => ed.group()),
    kind === 'group' && item('Ungroup', `⇧${CMD}G`, () => ed.ungroup()),
    kind === 'image' && item('Crop…', '', () => ed.startCrop(), o.locked),
    kind === 'image' && item('Set as Background', '', () => ed.setAsBackground()),
    item(o.locked ? 'Unlock' : 'Lock', `${CMD}L`, () => ed.toggleLock()), sep(),
    item('Delete', '⌫', () => ed.remove()),
  ] : [
    item('Paste', `${CMD}V`, () => ed.paste(), !ed.clipboard),
    item('Select All', `${CMD}A`, () => ed.selectAll()), sep(),
    item('Add Text', 'T', () => ed.addText(TEXT_STYLES[0].spec)),
    item('Add Photo…', '', pickFiles),
    item('Zoom to Fit', `${CMD}0`, () => ed.fit()),
  ];
  const menu = h('div', { class: 'menu', role: 'menu' }, items.filter(Boolean));
  document.body.append(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = `${Math.min(x, innerWidth - r.width - 8)}px`;
  menu.style.top = `${Math.min(y, innerHeight - r.height - 8)}px`;
}

function wireStage() {
  const st = $.stage;
  st.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (ed.cropping) return;
    const t = ed.c.findTarget(e);
    const hit = t && !t.isBg ? t : null;
    if (hit && !ed.targets().includes(hit) && hit !== ed.active()) ed.select(hit);
    else if (!hit) ed.deselect();
    contextMenu(e.clientX, e.clientY);
  });
  st.addEventListener('dragover', (e) => { e.preventDefault(); st.classList.add('dropping'); });
  st.addEventListener('dragleave', () => st.classList.remove('dropping'));
  st.addEventListener('drop', (e) => {
    e.preventDefault();
    st.classList.remove('dropping');
    const r = st.getBoundingClientRect();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files, { x: e.clientX - r.left, y: e.clientY - r.top });
  });
}

// ---------- global input ----------
const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;

document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.popover, .menu') && !e.target.closest('.toolbar .btn.primary')) closePopovers();
}, true);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePopovers();
  if (!ed || document.querySelector('dialog[open]')) return;
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveNow(); return; }
  if (typing(e)) return;
  const k = e.key.toLowerCase();
  const done = () => e.preventDefault();

  if (ed.cropping) {
    if (e.key === 'Enter') { ed.endCrop(true); done(); }
    if (e.key === 'Escape') { ed.endCrop(false); done(); }
    return;
  }
  if (e.code === 'Space' && !mod) { if (!e.repeat) ed.setPan(true); done(); return; }

  if (mod) {
    if (k === 'z') { e.shiftKey ? ed.redo() : ed.undo(); done(); }
    else if (k === 'y') { ed.redo(); done(); }
    else if (k === 'c') { ed.copy(); done(); }
    else if (k === 'x') { ed.copy().then(() => ed.remove()); done(); }
    else if (k === 'd') { ed.duplicate(); done(); }
    else if (k === 'a') { ed.selectAll(); done(); }
    else if (k === 'g') { e.shiftKey ? ed.ungroup() : ed.group(); done(); }
    else if (k === 'l') { ed.toggleLock(); done(); }
    else if (k === 'e') { exportPopover($.export); done(); }
    else if (k === 'b' && ed.kind() === 'text') { const o = ed.active(); ed.set({ fontWeight: +o.fontWeight >= 600 ? '400' : '700' }); renderInspector(); done(); }
    else if (k === 'i' && ed.kind() === 'text') { ed.set({ fontStyle: ed.active().fontStyle === 'italic' ? 'normal' : 'italic' }); renderInspector(); done(); }
    else if (k === 'u' && ed.kind() === 'text') { ed.set({ underline: !ed.active().underline }); renderInspector(); done(); }
    else if (e.key === ']') { ed.order(e.altKey ? 'front' : 'forward'); done(); }
    else if (e.key === '[') { ed.order(e.altKey ? 'back' : 'backward'); done(); }
    else if (e.key === '=' || e.key === '+') { ed.zoomBy(1.25); done(); }
    else if (e.key === '-') { ed.zoomBy(1 / 1.25); done(); }
    else if (e.key === '0') { ed.fit(); done(); }
    else if (e.key === '1') { ed.zoomBy(1 / ed.zoom()); done(); }
    return;
  }
  if (e.key === 'Backspace' || e.key === 'Delete') { ed.remove(); done(); }
  else if (e.key === 'Escape') ed.deselect();
  else if (e.key.startsWith('Arrow')) {
    const d = e.shiftKey ? 10 : 1;
    ed.nudge(e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0, e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0);
    done();
  } else if (k === 't') { ed.addText(TEXT_STYLES[0].spec); done(); }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && ed) ed.setPan(false);
});

document.addEventListener('paste', (e) => {
  if (!ed || typing(e) || ed.cropping) return;
  const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
  e.preventDefault();
  if (files.length) addFiles(files);
  else ed.paste();
});

window.addEventListener('beforeunload', () => { saveNow(); });
document.addEventListener('visibilitychange', () => document.hidden && saveNow());

// ---------- start ----------
(async () => {
  try {
    userName = (await store.get('name')) || userName;
    library = (await store.get('library')) || [];
  } catch (err) { console.error(err); }
  showHome();
})();
