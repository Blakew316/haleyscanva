import './style.css';
import { Editor } from './editor.js';
import { PRESETS, PRESET_GROUPS, TEXT_STYLES, TEXT_EFFECTS, SHAPES, MASKS, PALETTES, TEMPLATES, IMAGE_PRESETS, CROP_RATIOS } from './data.js';
import { icon } from './icons.js';
import { store } from './store.js';
import { h, uid, CMD, isTouch, sheet, confirmSheet, promptSheet, toast, closePopovers, popMenu, download, pickFile } from './dom.js';
import { S, narrow, loadState } from './state.js';
import { renderInspector, stopPick } from './inspector.js';
import { renderPanel, templateGrid, catChips, shapeSvg, applyDraw } from './panels.js';
import { sizeSheet, exportSheet, palette, shortcutsSheet, backupSheet } from './dialogs.js';
import { autoBackground } from './pixels.js';
import { exportDesign } from './exporter.js';
import * as data from './data.js';

const app = document.getElementById('app');
let saveTimer = null;
let homeCat = 'All';
let homeSize = 'All';
const ed = () => S.ed;

const logo = (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9b4f6"/><stop offset="1" stop-color="#8e6fe0"/></linearGradient></defs><rect width="32" height="32" rx="8" fill="url(#lg${s})"/><path d="M16 16c-4-5.5-3.5-10.5 0-11 3.5.5 4 5.5 0 11 5.5-4 10.5-3.5 11 0-.5 3.5-5.5 4-11 0 4 5.5 3.5 10.5 0 11-3.5-.5-4-5.5 0-11-5.5 4-10.5 3.5-11 0 .5-3.5 5.5-4 11 0Z" fill="#fff"/></svg>`;

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} hr ago`;
  return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

// ---------- home ----------
async function showHome() {
  if (ed()) { await saveNow(); stopPick(); ed().dispose(); S.ed = null; S.design = null; S.$ = {}; }
  closePopovers();
  document.title = 'Lilac Studio';
  const designs = await store.designs.list();
  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  const nameEl = h('span', { class: 'hello-name', contentEditable: 'plaintext-only', spellcheck: false, title: 'Click to change your name',
    onblur: (e) => { S.userName = e.target.textContent.trim() || 'Haley'; e.target.textContent = S.userName; store.set('name', S.userName); },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } } }, S.userName);

  const presetCard = (p) => {
    const s = 58 / Math.max(p.w, p.h);
    return h('button', { class: 'preset', 'data-preset': p.id, onclick: () => newDesign({ name: p.name, w: p.w, h: p.h }) },
      h('span', { class: 'preset-art' }, h('span', { class: 'preset-page', style: `width:${Math.max(14, p.w * s)}px;height:${Math.max(14, p.h * s)}px` })),
      h('span', { class: 'preset-name' }, p.name), h('span', { class: 'preset-size' }, `${p.w} × ${p.h}`));
  };

  const designMenu = (d, e) => {
    const r = e.currentTarget.getBoundingClientRect();
    popMenu([
      ['Open', '', () => openDesign(d.id)],
      ['Rename…', '', async () => { const n = await promptSheet({ title: 'Rename design', value: d.name, action: 'Rename' }); if (n) { await store.designs.put({ ...d, name: n }); showHome(); } }],
      ['Duplicate', '', async () => { await store.designs.put({ ...d, id: uid(), name: `${d.name} copy`, updated: Date.now() }); showHome(); }],
      ['Save as Template', '', async () => { await store.templates.put({ id: uid(), name: d.name, w: d.w, h: d.h, objects: d.objects, thumb: d.thumb, created: Date.now() }); S.myTemplates = await store.templates.list(); toast('Saved'); showHome(); }],
      ['Save Design File…', '', () => download(new Blob([JSON.stringify({ app: 'lilac-studio', kind: 'design', name: d.name, w: d.w, h: d.h, objects: d.objects })], { type: 'application/json' }), `${d.name}.lilac`)],
      null,
      ['Delete…', '', async () => { if (await confirmSheet({ title: `Delete “${d.name}”?`, sub: 'This can’t be undone.', action: 'Delete' })) { await store.designs.delete(d.id); showHome(); } }],
    ], r.right - 200, r.bottom + 4);
  };

  const designCard = (d) => h('div', { class: 'design' },
    h('button', { class: 'design-open', onclick: () => openDesign(d.id), 'aria-label': `Open ${d.name}` },
      h('span', { class: 'design-thumb' }, d.thumb ? h('img', { src: d.thumb, alt: '', draggable: false }) : null)),
    h('div', { class: 'design-meta' },
      h('div', {}, h('div', { class: 'design-name' }, d.name), h('div', { class: 'design-sub' }, `${d.w} × ${d.h} · ${ago(d.updated)}`)),
      h('button', { class: 'icon-btn keep', title: 'More', 'aria-label': `Options for ${d.name}`, html: icon('more', 16), onclick: (e) => designMenu(d, e) })));

  const customCard = () => h('button', { class: 'preset custom', onclick: async () => { const sz = await sizeSheet({ title: 'Custom size' }); if (sz) newDesign({ name: 'Untitled design', ...sz }); } },
    h('span', { class: 'preset-art' }, h('span', { class: 'preset-plus', html: icon('plus', 22) })),
    h('span', { class: 'preset-name' }, 'Custom size'), h('span', { class: 'preset-size' }, 'Any width × height'));
  const sizeHost = h('div', { class: 'presets' });
  const sizeChips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Size groups' });
  const drawSizes = () => {
    sizeChips.replaceChildren(...PRESET_GROUPS.map((g) => h('button', { class: 'chip', 'aria-pressed': String(g === homeSize), 'data-size-group': g, onclick: () => { homeSize = g; drawSizes(); } }, g)));
    sizeHost.replaceChildren(customCard(), ...PRESETS.filter((p) => homeSize === 'All' || p.group === homeSize).map(presetCard));
  };
  drawSizes();
  const tplHost = h('div', {});
  const drawTpls = () => tplHost.replaceChildren(catChips(homeCat, (c) => { homeCat = c; drawTpls(); }), templateGrid(homeCat, (t) => newDesign({ name: t.name, w: t.w, h: t.h, template: t }), 'tpl-row'));
  drawTpls();
  S.fn.refreshLibraries = drawTpls;

  app.replaceChildren(h('div', { class: 'home' },
    h('header', { class: 'home-bar' },
      h('div', { class: 'brand' }, h('span', { class: 'logo', html: logo() }), 'Lilac Studio'),
      h('div', { class: 'row' },
        h('button', { class: 'btn', 'data-k': 'saved-work', onclick: backupSheet }, h('span', { html: icon('shield', 15) }), 'Saved work'),
        h('button', { class: 'icon-btn', title: 'Keyboard shortcuts', 'aria-label': 'Keyboard shortcuts', html: icon('help'), onclick: shortcutsSheet }))),
    h('div', { class: 'home-scroll' }, h('div', { class: 'home-inner' },
      h('section', { class: 'hero' },
        h('h1', {}, `Good ${part}, `, nameEl, '.')),
      h('section', {},
        h('h2', {}, 'Start a new design'),
        sizeChips,
        sizeHost),
      h('section', {}, h('h2', {}, 'Start from a template'), tplHost),
      h('section', {},
        h('div', { class: 'sec-head' }, h('h2', {}, 'Your designs'),
          h('button', { class: 'btn small', onclick: openDesignFile }, 'Open design file…')),
        designs.length
          ? h('div', { class: 'designs' }, designs.map(designCard))
          : h('div', { class: 'empty' }, h('span', { class: 'empty-art', html: logo(44) }), h('p', {}, 'No designs yet')))))));
}

async function openDesignFile() {
  const [f] = await pickFile('.lilac,.json,application/json');
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.app !== 'lilac-studio' || !d.objects) throw new Error('bad file');
    const id = uid();
    await store.designs.put({ id, name: d.name || 'Imported design', w: d.w, h: d.h, objects: d.objects, thumb: '', updated: Date.now() });
    openDesign(id);
  } catch { toast('That file isn’t a Lilac Studio design.'); }
}

async function newDesign({ name, w, h: hh, template }) {
  S.design = { id: uid(), name, w, h: hh };
  await showEditor({ w, h: hh, objects: null }, template);
  await saveNow();
}

async function openDesign(id) {
  const d = await store.designs.get(id);
  if (!d) return showHome();
  S.design = { id: d.id, name: d.name, w: d.w, h: d.h };
  await showEditor(d);
}

// ---------- editor shell ----------
const TABS = [['templates', 'Templates'], ['text', 'Text'], ['photo', 'Uploads'], ['shapes', 'Elements'], ['sticker', 'Stickers'], ['draw', 'Draw'], ['bg', 'Background'], ['layers', 'Layers']];

function setPanel(open) {
  S.panelOpen = open;
  S.$.work?.setAttribute('data-panel', open ? 'open' : 'closed');
  renderPanel();
}

function setInsp(open) {
  S.inspOpen = open;
  S.$.work?.setAttribute('data-insp', open ? 'open' : 'closed');
  S.$.format?.setAttribute('aria-pressed', String(open));
}

function openTab(id) {
  if (S.tab === 'draw' && id !== 'draw') S.drawOn = false;
  const same = S.tab === id && S.panelOpen;
  S.tab = id;
  setPanel(!same);
  applyDraw();
}

/** The bar at the bottom of the page for modes like crop, draw and tap-to-erase. */
function modebar(text, onDone, extra) {
  const bar = S.$.modebar;
  if (!bar) return;
  bar.hidden = !text;
  if (text) bar.replaceChildren(h('span', {}, text), ...(extra || []), h('button', { class: 'btn small primary', 'data-k': 'mode-done', onclick: onDone }, 'Done'));
  selbar();
}

/** Quick actions floating above the selection: essential on touch, handy with a mouse. */
function selbar() {
  const bar = S.$.selbar;
  if (!bar || !ed()) return;
  const o = ed().active();
  const kind = ed().kind(o);
  if (!o || ed().cropping || ed().drawing || S.cut.on) { bar.hidden = true; return; }
  const b = (ic, label, fn, pressed) => h('button', { class: 'icon-btn', title: label, 'aria-label': label, 'aria-pressed': pressed == null ? null : String(pressed), html: icon(ic, 17), onclick: fn });
  bar.replaceChildren(...[
    kind === 'text' && o.name !== 'Sticker' && !o.locked && h('button', { class: 'btn small flat', onclick: () => ed().editText() }, 'Edit'),
    kind === 'image' && !o.locked && h('button', { class: 'btn small flat', onclick: () => ed().startCrop() }, 'Crop'),
    kind === 'multi' && h('button', { class: 'btn small flat', onclick: () => ed().group() }, 'Group'),
    kind === 'group' && h('button', { class: 'btn small flat', onclick: () => ed().ungroup() }, 'Ungroup'),
    b('duplicate', 'Duplicate', () => ed().duplicate()),
    b(o.locked ? 'lock' : 'unlock', o.locked ? 'Unlock' : 'Lock', () => ed().toggleLock(), !!o.locked),
    b('trash', 'Delete', () => ed().remove()),
    b('more', 'More options', (e) => { const r = e.currentTarget.getBoundingClientRect(); contextMenu(r.left, r.bottom + 6); })].filter(Boolean));
  placeSelbar();
}

function placeSelbar() {
  const bar = S.$.selbar;
  if (!bar || !ed()) return;
  const box = ed().active() && !ed().cropping && !ed().drawing && !S.cut.on ? ed().selBox() : null;
  bar.hidden = !box;
  if (!box) return;
  const sw = S.$.stage.clientWidth;
  const sh = S.$.stage.clientHeight;
  const w = bar.offsetWidth;
  const hgt = bar.offsetHeight;
  let top = box.top - hgt - 52;
  if (top < 8) top = box.top + box.height + 16;
  if (top > sh - hgt - 8) top = Math.max(8, sh - hgt - 60);
  bar.style.left = `${Math.max(8, Math.min(sw - w - 8, box.left + box.width / 2 - w / 2))}px`;
  bar.style.top = `${top}px`;
}

async function showEditor(doc, template) {
  const $ = (S.$ = {});
  S.cut.on = false;
  S.drawOn = false;
  if (S.tab === 'draw') S.tab = 'templates';
  S.panelOpen = !narrow();
  S.inspOpen = !narrow();
  $.rail = h('nav', { class: 'rail', 'aria-label': 'Library' }, TABS.map(([id, label]) =>
    h('button', { class: 'rail-btn', 'data-tab': id, onclick: () => openTab(id) }, h('span', { html: icon(id, 20) }), h('span', {}, label))));
  $.panel = h('aside', { class: 'panel', 'aria-label': 'Library panel' });
  $.inspector = h('aside', { class: 'inspector', 'aria-label': 'Format' });
  $.canvas = h('canvas');
  $.shadow = h('div', { class: 'page-shadow' });
  $.modebar = h('div', { class: 'modebar', hidden: true });
  $.selbar = h('div', { class: 'selbar', hidden: true, role: 'toolbar', 'aria-label': 'Selection' });
  $.zoomLabel = h('button', { class: 'zoom-label', title: 'Zoom', 'aria-label': 'Zoom options', onclick: (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    popMenu([['Fit Page', `${CMD}0`, () => ed().fit()], ['50%', '', () => ed().zoomTo(0.5)], ['100%', `${CMD}1`, () => ed().zoomTo(1)], ['200%', '', () => ed().zoomTo(2)]], r.left - 60, r.top - 150);
  } }, '100%');
  $.stage = h('main', { class: 'stage' }, $.shadow, $.canvas, $.selbar, $.modebar,
    h('div', { class: 'zoomctl' },
      h('button', { class: 'icon-btn', title: `Zoom out (${CMD}−)`, 'aria-label': 'Zoom out', html: icon('minus', 16), onclick: () => ed().zoomBy(1 / 1.25) }),
      $.zoomLabel,
      h('button', { class: 'icon-btn', title: `Zoom in (${CMD}+)`, 'aria-label': 'Zoom in', html: icon('plus', 16), onclick: () => ed().zoomBy(1.25) })));
  $.name = h('input', { class: 'doc-name', value: S.design.name, spellcheck: false, 'aria-label': 'Design name',
    onchange: (e) => { S.design.name = e.target.value.trim() || 'Untitled design'; e.target.value = S.design.name; document.title = `${S.design.name} — Lilac Studio`; scheduleSave(); },
    onkeydown: (e) => e.key === 'Enter' && e.target.blur() });
  $.size = h('button', { class: 'doc-size', title: 'Resize design', onclick: resizeDesign });
  $.undo = h('button', { class: 'icon-btn', title: `Undo (${CMD}Z)`, 'aria-label': 'Undo', html: icon('undo'), onclick: () => ed().undo() });
  $.redo = h('button', { class: 'icon-btn', title: `Redo (⇧${CMD}Z)`, 'aria-label': 'Redo', html: icon('redo'), onclick: () => ed().redo() });
  $.status = h('span', { class: 'status', 'aria-live': 'polite' }, 'Saved');
  $.format = h('button', { class: 'icon-btn tb-labelled', title: 'Show or hide the Format panel', 'aria-label': 'Format panel', 'aria-pressed': String(S.inspOpen), onclick: () => setInsp(!S.inspOpen) }, h('span', { html: icon('format') }), h('span', {}, 'Format'));
  $.export = h('button', { class: 'btn primary', 'data-k': 'export', onclick: exportSheet }, h('span', { html: icon('export', 16) }), h('span', {}, 'Export'));
  $.work = h('div', { class: 'work', 'data-panel': S.panelOpen ? 'open' : 'closed', 'data-insp': S.inspOpen ? 'open' : 'closed' }, $.rail, $.panel, $.stage, $.inspector);

  app.replaceChildren(h('div', { class: 'editor' },
    h('header', { class: 'toolbar' },
      h('div', { class: 'tb-left' },
        h('button', { class: 'icon-btn', title: 'All designs', 'aria-label': 'Back to all designs', html: icon('back'), onclick: showHome }),
        h('div', { class: 'doc-title' }, $.name, $.size)),
      h('div', { class: 'tb-mid' }, $.undo, $.redo),
      h('div', { class: 'tb-right' }, $.status,
        h('button', { class: 'search-btn', 'data-k': 'search', title: `Search every tool (${CMD}K)`, onclick: palette }, h('span', { html: icon('search', 15) }), h('span', {}, 'Search tools'), !isTouch() && h('kbd', {}, `${CMD}K`)),
        h('button', { class: 'icon-btn', title: `Keyboard shortcuts (${CMD}/)`, 'aria-label': 'Help and keyboard shortcuts', html: icon('help'), onclick: shortcutsSheet }),
        $.format, $.export)),
    $.work));

  Object.assign(S.fn, {
    inspector: renderInspector, panel: renderPanel, modebar, selbar, setPanel, openTab, resizeDesign, saveTemplate, addFiles, readImage, shapeSvg, commands,
    rerender: () => { renderInspector(); if (S.tab === 'bg' || S.tab === 'layers') renderPanel(); },
    refreshLibraries: () => renderPanel(),
  });

  S.ed = new Editor($.canvas, $.stage, $.shadow, {
    selection: () => { renderInspector(); if (S.tab === 'layers' || S.tab === 'text') renderPanel(); },
    change: () => { refreshToolbar(); scheduleSave(); if (S.tab === 'layers') renderPanel(); },
    zoom: () => ($.zoomLabel.textContent = `${Math.round(ed().zoom() * 100)}%`),
    move: placeSelbar,
    crop: (on) => {
      if (on) {
        let ratio = 0;
        const chips = () => h('div', { class: 'chips' }, CROP_RATIOS.map(([l, r]) => h('button', { class: 'chip', 'aria-pressed': String(r === ratio), onclick: () => { ratio = r; ed().setCropRatio(r); show(); } }, l)));
        const show = () => { modebar('Crop', () => ed().endCrop(true), [chips(), h('button', { class: 'btn small', onclick: () => ed().endCrop(false) }, 'Cancel')]); };
        show();
      } else modebar(null);
      renderInspector();
    },
  });
  ed().resize();
  await ed().load(doc);
  if (template) await ed().applyTemplate(template);
  ed().fit();
  ed().reset();
  document.title = `${S.design.name} — Lilac Studio`;
  wireStage();
  renderPanel();
  renderInspector();
  refreshToolbar();
}

function refreshToolbar() {
  if (!ed()) return;
  const $ = S.$;
  $.undo.disabled = !ed().canUndo();
  $.redo.disabled = !ed().canRedo();
  S.design.w = ed().w;
  S.design.h = ed().h;
  $.size.textContent = `${ed().w} × ${ed().h} px`;
}

// ---------- saving ----------
function scheduleSave() {
  if (!ed()) return;
  S.$.status.textContent = 'Saving…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 500);
}

async function saveNow() {
  clearTimeout(saveTimer);
  if (!ed() || !S.design || ed().cropping) return;
  try {
    await store.designs.put({ ...S.design, w: ed().w, h: ed().h, objects: ed().serialize(), thumb: ed().thumb(), updated: Date.now() });
    if (S.$.status) S.$.status.textContent = 'Saved';
  } catch (err) {
    console.error(err);
    if (S.$.status) S.$.status.textContent = 'Couldn’t save';
    toast('Couldn’t save');
  }
}

async function resizeDesign() {
  const s = await sizeSheet({ title: 'Resize design', w: ed().w, h: ed().h, action: 'Resize' });
  if (s && (s.w !== ed().w || s.h !== ed().h)) ed().resizeDoc(s.w, s.h);
}

async function saveTemplate() {
  const name = await promptSheet({ title: 'Save as template', value: S.design.name, action: 'Save' });
  if (!name) return;
  ed().deselect();
  await store.templates.put({ id: uid(), name, w: ed().w, h: ed().h, objects: ed().serialize(), thumb: ed().thumb(), created: Date.now() });
  S.myTemplates = await store.templates.list();
  S.prefs.tplCat = 'Mine';
  S.tab = 'templates';
  setPanel(true);
  toast('Saved');
}

// ---------- photos ----------
function readImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const svg = /svg/.test(file.type) || /\.svg$/i.test(file.name);
      // Drawings (SVG) have no pixels of their own, so give them plenty; photos are capped to keep saving fast.
      const s = svg ? 1600 / Math.max(img.naturalWidth || 1200, img.naturalHeight || 1200) : Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round((img.naturalWidth || 1200) * s));
      cv.height = Math.max(1, Math.round((img.naturalHeight || 1200) * s));
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(/jpe?g|heic|heif/.test(file.type) ? cv.toDataURL('image/jpeg', 0.9) : cv.toDataURL('image/png'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
    img.src = url;
  });
}

/** Save files to the Uploads library, and (unless place is false) put them on the page. */
async function addFiles(files, at, place = true) {
  const imgs = [...files].filter((f) => f.type.startsWith('image/') || /\.(heic|heif|svg|png|jpe?g|gif|webp|avif|bmp|tiff?)$/i.test(f.name));
  if (!imgs.length) { if (files.length) toast('Only image files can be added.'); return; }
  let n = 0;
  for (const f of imgs) {
    try {
      const url = await readImage(f);
      let asset = S.assets.find((a) => a.url === url);
      if (!asset) {
        asset = { id: uid(), url, name: f.name.replace(/\.[^.]+$/, '') || 'Photo', added: Date.now() + n };
        await store.assets.put(asset);
        S.assets.unshift(asset);
      }
      n++;
      if (place) await ed().addImage(url, at);
    } catch (err) {
      if (err?.name === 'QuotaExceededError') { toast('This device is out of space for more photos.'); break; }
      toast(`“${f.name}” couldn’t be opened. Try a JPG or PNG.`);
    }
  }
  store.protect();
  if (n && !place) toast(`${n} added`);
  if (S.tab === 'photo' || S.tab === 'bg') renderPanel();
}

// ---------- every command, for search and menus ----------
function commands() {
  const o = ed().active();
  const kind = ed().kind(o);
  const none = !o;
  const text = kind !== 'text';
  const image = kind !== 'image';
  const c = (group, label, run, keys = '', off = false, more = '') => ({ group, label, run, keys, off, more });
  const setText = (p) => { ed().set(p); renderInspector(); };
  return [
    c('Add', 'Heading', () => ed().addText(TEXT_STYLES[0].spec), 'T', false, 'text title'),
    c('Add', 'Subheading', () => ed().addText(TEXT_STYLES[1].spec), '', false, 'text'),
    c('Add', 'Body text', () => ed().addText(TEXT_STYLES[2].spec), '', false, 'paragraph'),
    c('Add', 'Photo from this device…', async () => addFiles(await pickFile('image/*,.heic,.heif,.svg', true)), '', false, 'upload image picture'),
    ...MASKS.map((m) => c('Add', `Photo Frame: ${SHAPES.find((x) => x.id === m).name}`, () => ed().addFrame(m), '', false, 'picture placeholder holder')),
    c('Add', 'Icon…', () => { S.tab = 'shapes'; setPanel(true); S.$.panel.querySelector('[data-el=Icons]')?.click(); }, '', false, 'symbol pictogram'),
    ...SHAPES.map((s) => c('Add', `Shape: ${s.name}`, () => ed().addShape(s.id), '', false, 'element')),
    ...TABS.map(([id, label]) => c('Go to', label, () => { S.tab = id; if (id !== 'draw') S.drawOn = false; setPanel(true); applyDraw(); }, '', false, id === 'photo' ? 'photos images assets library' : id === 'bg' ? 'color gradient pattern' : id === 'draw' ? 'pen brush marker' : '')),
    c('Edit', 'Undo', () => ed().undo(), `${CMD}Z`, !ed().canUndo()),
    c('Edit', 'Redo', () => ed().redo(), `⇧${CMD}Z`, !ed().canRedo()),
    c('Edit', 'Copy', () => ed().copy(), `${CMD}C`, none),
    c('Edit', 'Cut', async () => { await ed().copy(); ed().remove(); }, `${CMD}X`, none),
    c('Edit', 'Paste', () => ed().paste(), `${CMD}V`, !ed().clipboard),
    c('Edit', 'Duplicate', () => ed().duplicate(), `${CMD}D`, none),
    c('Edit', 'Delete', () => ed().remove(), '⌫', none),
    c('Edit', 'Select All', () => ed().selectAll(), `${CMD}A`),
    c('Edit', 'Copy Style', () => ed().copyStyle(), `⌥${CMD}C`, none, 'format painter'),
    c('Edit', 'Paste Style', () => ed().pasteStyle(), `⌥${CMD}V`, none || !ed().style, 'format painter'),
    c('Text', 'Edit Text', () => ed().editText(), '', text),
    c('Text', 'Bold', () => setText({ fontWeight: +o.fontWeight >= 600 ? '400' : '700' }), `${CMD}B`, text),
    c('Text', 'Italic', () => setText({ fontStyle: o.fontStyle === 'italic' ? 'normal' : 'italic' }), `${CMD}I`, text),
    c('Text', 'Underline', () => setText({ underline: !o.underline }), `${CMD}U`, text),
    c('Text', 'Strikethrough', () => setText({ linethrough: !o.linethrough }), '', text),
    c('Text', 'UPPERCASE', () => ed().setTextCase('upper'), '', text, 'capitals'),
    c('Text', 'lowercase', () => ed().setTextCase('lower'), '', text),
    c('Text', 'Title Case', () => ed().setTextCase('title'), '', text, 'capitals'),
    c('Text', 'Curve Text', () => { ed().setCurve(o.curve ? -o.curve : 50); renderInspector(); }, '', text, 'arc bend circle'),
    c('Text', 'Straighten Text', () => { ed().setCurve(0); renderInspector(); }, '', text || !o.curve, 'curve'),
    c('Text', 'Change Font…', () => { S.inspTab.text = 'Text'; setInsp(true); renderInspector(); S.$.inspector.querySelector('.font-btn')?.click(); }, '', text, 'typeface'),
    ...TEXT_EFFECTS.map(([id, l]) => c('Text', `Effect: ${l}`, () => { ed().setEffect(id); renderInspector(); }, '', text, 'shadow outline glow')),
    c('Photo', 'Crop', () => ed().startCrop(), '', image, 'cut trim'),
    c('Photo', 'Remove Background', async () => { const n = await ed().bake(o, (d, w, hh) => autoBackground(d, w, hh, S.cut.tol / 100)); if (!n) toast('No plain background found'); }, '', image, 'cut out cutout erase'),
    c('Photo', 'Erase or Fill an Area…', () => { S.inspTab.image = 'Photo'; setInsp(true); renderInspector(); }, '', image, 'cut out cutout paint bucket recolor magic'),
    c('Photo', 'Cut to Shape…', () => { S.inspTab.image = 'Photo'; setInsp(true); renderInspector(); }, '', image, 'mask frame circle heart'),
    c('Photo', 'Adjust Brightness, Contrast and Color…', () => { S.inspTab.image = 'Adjust'; setInsp(true); renderInspector(); }, '', image, 'edit saturation blur sharpen'),
    c('Photo', 'Set as Background', () => ed().setAsBackground(), '', image),
    ...IMAGE_PRESETS.map((p) => c('Photo', `Filter: ${p.name}`, () => { ed().setFx(p.fx, true, true); renderInspector(); }, '', image)),
    c('Arrange', 'Bring to Front', () => ed().order('front'), `⌥${CMD}]`, none, 'layer'),
    c('Arrange', 'Bring Forward', () => ed().order('forward'), `${CMD}]`, none, 'layer'),
    c('Arrange', 'Send Backward', () => ed().order('backward'), `${CMD}[`, none, 'layer'),
    c('Arrange', 'Send to Back', () => ed().order('back'), `⌥${CMD}[`, none, 'layer'),
    ...[['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']].map(([k, l]) => c('Arrange', `Align ${l}`, () => ed().align(k), '', none)),
    c('Arrange', 'Space Evenly Across', () => ed().distribute('h'), '', kind !== 'multi', 'distribute'),
    c('Arrange', 'Space Evenly Down', () => ed().distribute('v'), '', kind !== 'multi', 'distribute'),
    c('Arrange', 'Group', () => ed().group(), `${CMD}G`, kind !== 'multi'),
    c('Arrange', 'Ungroup', () => ed().ungroup(), `⇧${CMD}G`, kind !== 'group'),
    c('Arrange', o?.locked ? 'Unlock' : 'Lock', () => ed().toggleLock(), `${CMD}L`, none),
    c('Arrange', 'Rotate Left 90°', () => ed().rotate90(-1), '', none),
    c('Arrange', 'Rotate Right 90°', () => ed().rotate90(1), '', none),
    c('Arrange', 'Flip Horizontally', () => ed().set({ flipX: !o.flipX }), '', none, 'mirror'),
    c('Arrange', 'Flip Vertically', () => ed().set({ flipY: !o.flipY }), '', none, 'mirror'),
    c('Arrange', 'Fit to Page', () => ed().fitPage('fit'), '', none),
    c('Arrange', 'Fill Page', () => ed().fitPage('fill'), '', none),
    c('Design', 'Export…', exportSheet, `${CMD}E`, false, 'download save png jpg jpeg pdf svg print share'),
    c('Design', 'Resize Design…', resizeDesign, '', false, 'size dimensions'),
    c('Design', 'Change Background', () => { S.tab = 'bg'; setPanel(true); }, '', false, 'color gradient pattern'),
    c('Design', 'Save as Template', saveTemplate, '', false, 'reuse'),
    ...PALETTES.map((p) => c('Design', `Color Theme: ${p.name}`, () => ed().applyPalette(p.c), '', false, 'palette recolor colors')),
    c('Design', 'Saved Work and Backup…', backupSheet, '', false, 'storage restore'),
    c('Design', 'All Designs', showHome, '', false, 'home close'),
    ...[...S.myTemplates, ...TEMPLATES].map((t) => c('Templates', t.name, () => ed().applyTemplate(t), '', false, `template ${t.cat || 'mine'}`)),
    c('View', 'Zoom In', () => ed().zoomBy(1.25), `${CMD}+`),
    c('View', 'Zoom Out', () => ed().zoomBy(0.8), `${CMD}−`),
    c('View', 'Fit Page', () => ed().fit(), `${CMD}0`),
    c('View', 'Actual Size', () => ed().zoomTo(1), `${CMD}1`, false, '100%'),
    c('View', S.inspOpen ? 'Hide Format Panel' : 'Show Format Panel', () => setInsp(!S.inspOpen), '', false, 'inspector'),
    c('View', S.panelOpen ? 'Hide Library' : 'Show Library', () => setPanel(!S.panelOpen), '', false, 'sidebar'),
    c('Help', 'Keyboard Shortcuts', shortcutsSheet, `${CMD}/`),
  ];
}

function contextMenu(x, y) {
  const o = ed().active();
  const kind = ed().kind(o);
  popMenu(o ? [
    kind === 'text' && o.name !== 'Sticker' && ['Edit Text', '', () => ed().editText(), o.locked],
    ['Cut', `${CMD}X`, async () => { await ed().copy(); ed().remove(); }],
    ['Copy', `${CMD}C`, () => ed().copy()],
    ['Paste', `${CMD}V`, () => ed().paste(), !ed().clipboard],
    ['Duplicate', `${CMD}D`, () => ed().duplicate()], null,
    ['Copy Style', `⌥${CMD}C`, () => ed().copyStyle()],
    ['Paste Style', `⌥${CMD}V`, () => ed().pasteStyle(), !ed().style], null,
    ['Bring to Front', `⌥${CMD}]`, () => ed().order('front')],
    ['Bring Forward', `${CMD}]`, () => ed().order('forward')],
    ['Send Backward', `${CMD}[`, () => ed().order('backward')],
    ['Send to Back', `⌥${CMD}[`, () => ed().order('back')], null,
    kind === 'multi' && ['Group', `${CMD}G`, () => ed().group()],
    kind === 'group' && ['Ungroup', `⇧${CMD}G`, () => ed().ungroup()],
    kind === 'image' && ['Crop…', '', () => ed().startCrop(), o.locked],
    kind === 'image' && ['Set as Background', '', () => ed().setAsBackground()],
    [o.locked ? 'Unlock' : 'Lock', `${CMD}L`, () => ed().toggleLock()],
    ['Format…', '', () => setInsp(true)], null,
    ['Delete', '⌫', () => ed().remove()],
  ] : [
    ['Paste', `${CMD}V`, () => ed().paste(), !ed().clipboard],
    ['Select All', `${CMD}A`, () => ed().selectAll()], null,
    ['Add Text', 'T', () => ed().addText(TEXT_STYLES[0].spec)],
    ['Add Photo…', '', async () => addFiles(await pickFile('image/*', true))],
    ['Change Background', '', () => { S.tab = 'bg'; setPanel(true); }], null,
    ['Zoom to Fit', `${CMD}0`, () => ed().fit()],
    ['Search Tools…', `${CMD}K`, palette],
  ], x, y);
}

function wireStage() {
  const st = S.$.stage;
  const menuAt = (e, x, y) => {
    if (ed().cropping || ed().drawing || S.cut.on) return;
    const t = ed().c.findTarget(e);
    const hit = t && !t.isBg ? t : null;
    if (hit && !ed().targets().includes(hit) && hit !== ed().active()) ed().select(hit);
    else if (!hit) ed().deselect();
    contextMenu(x, y);
  };
  st.addEventListener('contextmenu', (e) => { e.preventDefault(); menuAt(e, e.clientX, e.clientY); });
  // Touch and hold stands in for right-click on iPad.
  let hold = null;
  st.addEventListener('touchstart', (e) => {
    clearTimeout(hold?.t);
    if (e.touches.length !== 1 || e.target.closest('.selbar, .modebar, .zoomctl')) { hold = null; return; }
    const p = e.touches[0];
    hold = { x: p.clientX, y: p.clientY, t: setTimeout(() => { if (!ed().moving && !ed().gesturing) menuAt(e, hold.x, hold.y); hold = null; }, 600) };
  }, { passive: true });
  const cancel = (e) => { if (hold && (e.type !== 'touchmove' || Math.hypot(e.touches[0].clientX - hold.x, e.touches[0].clientY - hold.y) > 10)) { clearTimeout(hold.t); hold = null; } };
  st.addEventListener('touchmove', cancel, { passive: true });
  st.addEventListener('touchend', cancel);
  st.addEventListener('touchcancel', cancel);
  st.addEventListener('pointerdown', (e) => { if (narrow() && S.panelOpen && !e.target.closest('.selbar, .modebar')) setPanel(false); });
  st.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); st.classList.add('dropping'); } });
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
  if (!e.target.closest('.popover, .menu, .font-btn')) closePopovers();
}, true);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePopovers();
  if (!ed() || document.querySelector('dialog[open]')) return;
  const mod = e.metaKey || e.ctrlKey;
  const k = e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : e.key;
  const done = () => e.preventDefault();
  if (mod && k === 's') { done(); saveNow(); return; }
  if (mod && k === 'k') { done(); palette(); return; }
  if (mod && e.key === '/') { done(); shortcutsSheet(); return; }
  if (typing(e)) return;

  if (ed().cropping) {
    if (e.key === 'Enter') { ed().endCrop(true); done(); }
    if (e.key === 'Escape') { ed().endCrop(false); done(); }
    return;
  }
  if (e.key === 'Escape' && (S.cut.on || ed().drawing)) { if (S.cut.on) stopPick(); else { S.drawOn = false; applyDraw(); renderPanel(); } return; }
  if (e.code === 'Space' && !mod) { if (!e.repeat) ed().setPan(true); done(); return; }

  if (mod) {
    if (k === 'z') { e.shiftKey ? ed().redo() : ed().undo(); done(); }
    else if (k === 'y') { ed().redo(); done(); }
    else if (k === 'c') { e.altKey ? ed().copyStyle() : ed().copy(); done(); }
    else if (k === 'v' && e.altKey) { ed().pasteStyle(); done(); }
    else if (k === 'x') { ed().copy().then(() => ed().remove()); done(); }
    else if (k === 'd') { ed().duplicate(); done(); }
    else if (k === 'a') { ed().selectAll(); done(); }
    else if (k === 'g') { e.shiftKey ? ed().ungroup() : ed().group(); done(); }
    else if (k === 'l') { ed().toggleLock(); done(); }
    else if (k === 'e') { exportSheet(); done(); }
    else if (k === 'b' && ed().kind() === 'text') { const o = ed().active(); ed().set({ fontWeight: +o.fontWeight >= 600 ? '400' : '700' }); renderInspector(); done(); }
    else if (k === 'i' && ed().kind() === 'text') { ed().set({ fontStyle: ed().active().fontStyle === 'italic' ? 'normal' : 'italic' }); renderInspector(); done(); }
    else if (k === 'u' && ed().kind() === 'text') { ed().set({ underline: !ed().active().underline }); renderInspector(); done(); }
    else if (e.code === 'BracketRight') { ed().order(e.altKey ? 'front' : 'forward'); done(); }
    else if (e.code === 'BracketLeft') { ed().order(e.altKey ? 'back' : 'backward'); done(); }
    else if (e.key === '=' || e.key === '+') { ed().zoomBy(1.25); done(); }
    else if (e.key === '-') { ed().zoomBy(1 / 1.25); done(); }
    else if (e.key === '0') { ed().fit(); done(); }
    else if (e.key === '1') { ed().zoomTo(1); done(); }
    return;
  }
  if (e.key === 'Backspace' || e.key === 'Delete') { ed().remove(); done(); }
  else if (e.key === 'Escape') ed().deselect();
  else if (e.key === 'Enter' && ed().kind() === 'text') { ed().editText(); done(); }
  else if (e.key.startsWith('Arrow')) {
    const d = e.shiftKey ? 10 : 1;
    ed().nudge(e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0, e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0);
    done();
  } else if (k === 't') { ed().addText(TEXT_STYLES[0].spec); done(); }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && ed()) ed().setPan(false);
});

document.addEventListener('paste', (e) => {
  if (!ed() || typing(e) || ed().cropping || document.querySelector('dialog[open]')) return;
  const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
  e.preventDefault();
  if (files.length) addFiles(files);
  else ed().paste();
});

let wasNarrow = narrow();
window.addEventListener('resize', () => {
  closePopovers();
  if (!ed() || narrow() === wasNarrow) return;
  wasNarrow = narrow();
  setPanel(!wasNarrow);
  setInsp(!wasNarrow);
});
window.addEventListener('pagehide', () => { saveNow(); });
window.addEventListener('beforeunload', () => { saveNow(); });
document.addEventListener('visibilitychange', () => document.hidden && saveNow());

// Keep fields, sheets, popovers and the text being typed above the on-screen keyboard.
const vv = window.visualViewport;
let nativeKb = null;
const keyboard = () => (nativeKb !== null ? nativeKb : vv ? Math.max(0, Math.round(innerHeight - vv.height)) : 0);
function showField() {
  const kb = keyboard();
  const up = kb > 40;
  document.documentElement.style.setProperty('--kb', `${up ? kb : 0}px`);
  if (!up) { if (ed()?.revealed) { ed().revealed = false; ed().fit(); } return; }
  window.scrollTo(0, 0);
  const limit = innerHeight - kb;
  for (const pop of document.querySelectorAll('.popover')) {
    const r = pop.getBoundingClientRect();
    if (r.bottom > limit - 8) pop.style.top = `${Math.max(8, limit - 8 - r.height)}px`;
    pop.style.maxHeight = `${limit - 16}px`;
  }
  const a = document.activeElement;
  if (!a || a === document.body) return;
  if (a.dataset.fabric !== undefined || a === ed()?.active()?.hiddenTextarea) { setTimeout(() => ed()?.reveal(), 60); return; }
  requestAnimationFrame(() => { a.scrollIntoView({ block: 'center', inline: 'nearest' }); window.scrollTo(0, 0); });
}
/** The iPad app reports the keyboard itself: how much of the window it covers, and the window's height. */
window.lilacKeyboard = (overlap, height) => { nativeKb = Math.max(0, Math.round(innerHeight - (height - overlap))); showField(); };
if (vv) {
  vv.addEventListener('resize', showField);
  vv.addEventListener('scroll', () => { if (vv.offsetTop) window.scrollTo(0, 0); });
}
document.addEventListener('focusin', () => setTimeout(showField, 0));

// ---------- start ----------
S.fn.reload = async () => { await loadState(); await showHome(); };
window.__lilac = { get ed() { return S.ed; }, S, store, data, exportDesign };

(async () => {
  await loadState();
  store.protect();
  showHome();
})();
