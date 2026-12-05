// Small DOM helpers shared by the interface.
export const h = (tag, attrs, ...kids) => {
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

export const uid = () => Math.random().toString(36).slice(2, 10);
export const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
export const isTouch = () => matchMedia('(pointer: coarse)').matches;
export const CMD = isMac ? '⌘' : 'Ctrl+';

/** A modal sheet. `build(close)` returns its content; resolves with whatever close() is given. */
export function sheet(build, cls = '') {
  return new Promise((resolve) => {
    const dlg = h('dialog', { class: `sheet ${cls}` });
    const close = (v) => { dlg.close(); dlg.remove(); resolve(v); };
    dlg.append(build(close));
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(null); });
    dlg.addEventListener('pointerdown', (e) => e.target === dlg && close(null));
    document.body.append(dlg);
    dlg.showModal();
  });
}

export function confirmSheet({ title, sub, action, danger = true }) {
  return sheet((close) => h('div', {},
    h('h2', {}, title), sub && h('p', { class: 'sheet-sub' }, sub),
    h('div', { class: 'sheet-actions' },
      h('button', { class: 'btn', onclick: () => close(false), autofocus: true }, 'Cancel'),
      h('button', { class: `btn ${danger ? 'danger' : 'primary'}`, onclick: () => close(true) }, action))));
}

export function promptSheet({ title, sub, value = '', action = 'Save', placeholder = '' }) {
  return sheet((close) => {
    const inp = h('input', { class: 'field', value, placeholder, 'aria-label': title, maxLength: 80 });
    setTimeout(() => inp.select());
    return h('form', { onsubmit: (e) => { e.preventDefault(); close(inp.value.trim() || null); } },
      h('h2', {}, title), sub && h('p', { class: 'sheet-sub' }, sub), inp,
      h('div', { class: 'sheet-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => close(null) }, 'Cancel'),
        h('button', { type: 'submit', class: 'btn primary' }, action)));
  });
}

export function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 3400);
}

export const closePopovers = () => document.querySelectorAll('.popover, .menu').forEach((p) => p.remove());

/** A pop-up menu. items: [label, keys, fn, disabled] or null for a separator. */
export function popMenu(items, x, y) {
  closePopovers();
  const menu = h('div', { class: 'menu', role: 'menu' }, items.filter((i) => i !== false).map((it) => it == null
    ? h('hr')
    : h('button', { role: 'menuitem', disabled: !!it[3], onclick: () => { closePopovers(); it[2](); } }, h('span', {}, it[0]), it[1] && !isTouch() && h('kbd', {}, it[1]))));
  document.body.append(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(x, innerWidth - r.width - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(y, innerHeight - r.height - 8))}px`;
  return menu;
}

/** A floating panel anchored under an element. */
export function popover(anchor, content, cls = '') {
  closePopovers();
  const pop = h('div', { class: `popover ${cls}`, role: 'dialog' }, content);
  document.body.append(pop);
  const a = anchor.getBoundingClientRect();
  const r = pop.getBoundingClientRect();
  pop.style.left = `${Math.max(8, Math.min(a.left, innerWidth - r.width - 8))}px`;
  pop.style.top = `${a.bottom + 6 + r.height > innerHeight ? Math.max(8, a.top - r.height - 6) : a.bottom + 6}px`;
  return pop;
}

/** True inside the iPad app, which saves files through the system share sheet. */
export const inApp = () => !!window.webkit?.messageHandlers?.lilacSave;

export function download(blob, name) {
  if (inApp()) {
    const r = new FileReader();
    r.onload = () => window.webkit.messageHandlers.lilacSave.postMessage({ name, mime: blob.type, data: String(r.result).split(',')[1] || '' });
    r.readAsDataURL(blob);
    return;
  }
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export const pickFile = (accept, multiple = false) => new Promise((resolve) => {
  const inp = h('input', { type: 'file', accept, multiple, onchange: () => resolve([...inp.files]) });
  inp.click();
});
