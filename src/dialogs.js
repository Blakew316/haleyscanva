// Sheets: custom size, export, search (command palette), keyboard shortcuts, and backup.
import { h, sheet, toast, download, pickFile, CMD, isMac, isTouch, inApp } from './dom.js';
import { icon } from './icons.js';
import { exportDesign, maxPixels, EXT } from './exporter.js';
import { store } from './store.js';
import { S, savePrefs } from './state.js';
import { segText, slider } from './controls.js';

export function sizeSheet({ title, sub, w = 1200, h: hh = 800, action = 'Create' }) {
  return sheet((close) => {
    const wi = h('input', { type: 'number', min: 50, max: 8000, value: w, id: 'sz-w', inputMode: 'numeric' });
    const hi = h('input', { type: 'number', min: 50, max: 8000, value: hh, id: 'sz-h', inputMode: 'numeric' });
    const err = h('p', { class: 'sheet-err', role: 'alert' });
    const submit = (e) => {
      e.preventDefault();
      const W = Math.round(+wi.value);
      const H = Math.round(+hi.value);
      if (!(W >= 50 && W <= 8000 && H >= 50 && H <= 8000)) { err.textContent = 'Use a width and height between 50 and 8000 pixels.'; return; }
      close({ w: W, h: H });
    };
    return h('form', { onsubmit: submit, novalidate: true },
      h('h2', {}, title), sub && h('p', { class: 'sheet-sub' }, sub),
      h('div', { class: 'size-fields' },
        h('label', { for: 'sz-w' }, 'Width', wi), h('span', { class: 'times' }, '×'), h('label', { for: 'sz-h' }, 'Height', hi), h('span', { class: 'unit' }, 'px')),
      err,
      h('div', { class: 'sheet-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => close(null) }, 'Cancel'),
        h('button', { type: 'submit', class: 'btn primary' }, action)));
  });
}

// ---------- export ----------
const FORMATS = [['png', 'PNG'], ['jpeg', 'JPG'], ['pdf', 'PDF'], ['svg', 'SVG']];
const safeName = (n) => n.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'design';

export function exportSheet() {
  const ed = S.ed;
  const o = { ...S.prefs.export };
  let width = Math.round(ed.w * (o.scale || 1));
  const preview = ed.thumb();
  ed.deselect();
  return sheet((close) => {
    const root = h('div', { class: 'export' });
    const height = () => Math.round((width * ed.h) / ed.w);
    const cap = () => Math.floor(Math.sqrt((maxPixels() * ed.w) / ed.h));
    const clamp = (w) => Math.max(16, Math.min(Math.round(w), 12000, o.format === 'svg' ? 12000 : cap()));
    const settings = () => ({ format: o.format, width, dpi: o.dpi, transparent: o.transparent, quality: o.quality / 100, grey: o.grey, title: S.design.name });
    const remember = () => { o.scale = width / ed.w; S.prefs.export = { ...o }; savePrefs(); };
    const run = async (then) => {
      root.classList.add('busy');
      await new Promise((r) => setTimeout(r, 30));
      try { remember(); await then(await exportDesign(ed, settings())); } catch (err) { console.error(err); toast('Too large for this device'); }
      root.classList.remove('busy');
    };
    const name = () => `${safeName(S.design.name)}.${EXT[o.format]}`;
    const draw = () => {
      width = clamp(width);
      const raster = o.format !== 'svg';
      const inches = (px) => (px / o.dpi).toFixed(px / o.dpi >= 10 ? 1 : 2);
      const wIn = h('input', { type: 'number', class: 'num', id: 'ex-w', value: width, min: 16, inputMode: 'numeric', onchange: () => { width = clamp(+wIn.value || ed.w); draw(); } });
      const hIn = h('input', { type: 'number', class: 'num', id: 'ex-h', value: height(), min: 16, inputMode: 'numeric', onchange: () => { width = clamp(((+hIn.value || ed.h) * ed.w) / ed.h); draw(); } });
      const scale = width / ed.w;
      const canShare = !inApp() && !!navigator.canShare && (() => { try { return navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch { return false; } })();
      root.replaceChildren(
        h('h2', {}, 'Export'),
        h('div', { class: 'export-grid' },
          h('div', { class: 'export-preview' },
            h('div', { class: `export-thumb${o.transparent && (o.format === 'png' || o.format === 'svg') ? ' clear' : ''}` }, h('img', { src: preview, alt: 'Preview of the design', style: o.grey ? 'filter:grayscale(1)' : '' })),
            h('p', { class: 'export-info', 'data-k': 'export-info' }, `${width} × ${height()} px`, raster ? h('span', {}, `Prints at ${inches(width)} × ${inches(height())} in`) : h('span', {}, 'Scales to any size'))),
          h('div', { class: 'export-opts' },
            h('h4', {}, 'File type'), segText(FORMATS, o.format, (v) => { o.format = v; draw(); }),
            h('h4', {}, 'Size'),
            h('div', { class: 'chips' }, [0.5, 1, 2, 3, 4].map((s) => h('button', { class: 'chip', 'aria-pressed': String(Math.abs(scale - s) < 0.005), 'data-scale': s, onclick: () => { width = ed.w * s; draw(); } }, `${s}×`))),
            h('div', { class: 'size-fields compact' }, h('label', { for: 'ex-w' }, 'Width', wIn), h('span', { class: 'times' }, '×'), h('label', { for: 'ex-h' }, 'Height', hIn), h('span', { class: 'unit' }, 'px')),
            raster && width >= cap() ? h('p', { class: 'hint warn' }, 'Maximum size for this device') : null,
            raster && [h('h4', {}, 'Resolution'),
              h('select', { class: 'select', 'aria-label': 'Resolution', id: 'ex-dpi', onchange: (e) => { o.dpi = +e.target.value; draw(); } },
                [[72, '72 DPI'], [96, '96 DPI'], [150, '150 DPI'], [300, '300 DPI']].map(([v, l]) => h('option', { value: v, selected: v === o.dpi }, l))),],
            (o.format === 'jpeg' || o.format === 'pdf') && [h('h4', {}, 'Quality'), slider('Quality', 40, 100, 1, o.quality, (v) => { o.quality = v; }, (v) => `${v}%`)],
            h('h4', {}, 'Color'), segText([[false, 'Full color'], [true, 'Grayscale']], o.grey, (v) => { o.grey = v; draw(); }),
            (o.format === 'png' || o.format === 'svg') && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: o.transparent, id: 'ex-clear', onchange: (e) => { o.transparent = e.target.checked; draw(); } }), 'Transparent background'))),
        h('div', { class: 'sheet-actions' },
          h('button', { class: 'btn', onclick: () => { remember(); close(null); } }, 'Cancel'),
          o.format === 'png' && window.ClipboardItem && !inApp() && h('button', { class: 'btn', 'data-k': 'copy', onclick: () => run(async (blob) => { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast('Copied'); close(true); }) }, h('span', { html: icon('copy', 15) }), 'Copy'),
          canShare && h('button', { class: 'btn', onclick: () => run(async (blob) => { try { await navigator.share({ files: [new File([blob], name(), { type: blob.type })] }); close(true); } catch { /* she closed the share sheet */ } }) }, h('span', { html: icon('share', 15) }), 'Share'),
          h('button', { class: 'btn primary', 'data-k': 'download', onclick: () => run(async (blob) => { download(blob, name()); if (!inApp()) toast('Saved'); close(true); }) }, inApp() ? 'Save or Share…' : 'Download')));
    };
    draw();
    return root;
  }, 'wide');
}

// ---------- search every tool ----------
export function palette() {
  const cmds = S.fn.commands().filter((c) => !c.off);
  return sheet((close) => {
    let idx = 0;
    let shown = cmds;
    const list = h('div', { class: 'pal-list', role: 'listbox' });
    const run = (c) => { close(null); setTimeout(() => c.run(), 0); };
    const draw = () => {
      let group = '';
      list.replaceChildren(...(shown.length ? shown.flatMap((c, i) => {
        const head = c.group !== group ? [h('div', { class: 'pal-group' }, (group = c.group))] : [];
        return [...head, h('button', { role: 'option', 'aria-selected': String(i === idx), class: 'pal-item', onclick: () => run(c), onpointermove: () => { if (idx !== i) { idx = i; mark(); } } }, h('span', {}, c.label), c.keys && !isTouch() && h('kbd', {}, c.keys))];
      }) : [h('p', { class: 'hint' }, 'No results')]));
    };
    const mark = () => [...list.querySelectorAll('.pal-item')].forEach((el, i) => { el.setAttribute('aria-selected', String(i === idx)); if (i === idx) el.scrollIntoView({ block: 'nearest' }); });
    const input = h('input', { class: 'field pal-input', type: 'search', placeholder: 'Search tools, templates and commands', 'aria-label': 'Search tools',
      oninput: () => { const q = input.value.toLowerCase().split(/\s+/).filter(Boolean); shown = cmds.filter((c) => q.every((w) => `${c.group} ${c.label} ${c.more || ''}`.toLowerCase().includes(w))); idx = 0; draw(); },
      onkeydown: (e) => {
        if (e.key === 'ArrowDown') { idx = Math.min(shown.length - 1, idx + 1); mark(); e.preventDefault(); }
        if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); mark(); e.preventDefault(); }
        if (e.key === 'Enter' && shown[idx]) { e.preventDefault(); run(shown[idx]); }
        if (e.key === 'Escape') { e.preventDefault(); close(null); }
      } });
    draw();
    setTimeout(() => input.focus());
    return h('div', { class: 'pal-body' }, input, list);
  }, 'palette');
}

export function shortcutsSheet() {
  const M = isMac ? '⌘' : 'Ctrl+';
  const groups = [
    ['Essentials', [[`${M}K`, 'Search every tool'], [`${M}Z`, 'Undo'], [`⇧${M}Z`, 'Redo'], [`${M}S`, 'Save now'], [`${M}E`, 'Export'], [`${M}/`, 'This list']]],
    ['Edit', [[`${M}C  ${M}X  ${M}V`, 'Copy, cut, paste'], [`${M}D`, 'Duplicate'], [`⌥${M}C  ⌥${M}V`, 'Copy and paste style'], [`${M}A`, 'Select all'], ['⌫', 'Delete'], ['Esc', 'Deselect or finish']]],
    ['Arrange', [['Arrows', 'Nudge 1 px (⇧ for 10)'], [`${M}]  ${M}[`, 'Forward, backward'], [`⌥${M}]  ⌥${M}[`, 'Front, back'], [`${M}G  ⇧${M}G`, 'Group, ungroup'], [`${M}L`, 'Lock or unlock']]],
    ['Text', [['T', 'Add text'], ['Double-click', 'Edit text'], [`${M}B  ${M}I  ${M}U`, 'Bold, italic, underline']]],
    ['View', [[`${M}+  ${M}−`, 'Zoom in, out'], [`${M}0`, 'Fit page'], [`${M}1`, 'Actual size'], ['Space + drag', 'Move the page'], ['Pinch', 'Zoom (trackpad or touch)']]],
  ];
  return sheet((close) => h('div', {},
    h('h2', {}, 'Keyboard shortcuts'),
    h('div', { class: 'keys' }, groups.map(([name, rows]) => h('section', {}, h('h4', {}, name), h('dl', {}, rows.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]))))),
    h('div', { class: 'sheet-actions' }, h('button', { class: 'btn primary', onclick: () => close(null), autofocus: true }, 'Done'))), 'wide');
}

// ---------- safekeeping ----------
export async function backupSheet() {
  const app = inApp();
  store.protect();
  const counts = { designs: (await store.designs.list()).length, templates: S.myTemplates.length, assets: S.assets.length };
  const n = (c, w) => `${c} ${w}${c === 1 ? '' : 's'}`;
  const res = await sheet((close) => h('div', {},
    h('h2', {}, 'Saved work'),
    h('p', { class: 'sheet-sub' }, `${n(counts.designs, 'design')} · ${n(counts.templates, 'template')} · ${n(counts.assets, 'photo')}`),
    h('div', { class: 'sheet-actions' },
      h('button', { class: 'btn', onclick: () => close(null) }, 'Done'),
      h('button', { class: 'btn', 'data-k': 'restore', onclick: () => close('restore') }, 'Restore backup'),
      h('button', { class: 'btn primary', 'data-k': 'backup', onclick: () => close('backup') }, 'Save backup'))), 'backup');
  if (res === 'backup') {
    download(new Blob([JSON.stringify(await store.backup())], { type: 'application/json' }), `Lilac Studio backup ${new Date().toISOString().slice(0, 10)}.lilacbackup`);
    if (!app) toast('Backup saved');
  }
  if (res === 'restore') {
    const [f] = await pickFile('.lilacbackup,.json,application/json');
    if (!f) return;
    try {
      const n = await store.restore(JSON.parse(await f.text()));
      toast(`Restored ${n} item${n === 1 ? '' : 's'}.`);
      await S.fn.reload();
    } catch { toast('That file isn’t a Lilac Studio backup.'); }
  }
}

export { CMD };
