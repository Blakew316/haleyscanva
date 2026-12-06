/* Layout suite for Lilac Studio on iPad: nothing hides behind the keyboard, no label wraps onto a second
   line, and every window size (full screen, Split View, Slide Over, Stage Manager) keeps the app usable.
   Run with `npm test`, or alone with `node tests/layout.cjs` after a build. */
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const path = require('path');

const PORT = 4322;
const URL = `http://localhost:${PORT}/`;
const root = path.join(__dirname, '..');
const UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const results = [];
const errors = [];
let page;

const E = (fn, arg) => page.evaluate(fn, arg);
const settle = (ms = 120) => page.waitForTimeout(ms);
async function t(group, name, fn) {
  const before = errors.length;
  try {
    const problems = (await fn()) || [];
    if (errors.length > before) problems.push(`page error: ${errors.slice(before).join(' | ')}`);
    results.push({ group, name, pass: !problems.length, err: problems.slice(0, 8).join('\n      ') });
  } catch (e) {
    results.push({ group, name, pass: false, err: String(e.message || e).split('\n')[0].slice(0, 300) });
  }
  errors.length = before;
  await reset();
}

/** Close anything floating and put the keyboard away. */
async function reset() {
  await E(() => { window.__setKb(0); document.activeElement?.blur?.(); });
  for (let i = 0; i < 3 && (await page.$('dialog[open], .popover, .menu')); i++) { await page.keyboard.press('Escape'); await settle(60); }
  await E(() => document.querySelectorAll('.popover, .menu').forEach((n) => n.remove()));
}

// ---------- probes that run in the page ----------

/** Text that takes more than one line. Returns short descriptions. */
const wraps = () => E(() => {
  const out = [];
  const skip = 'script, style, canvas, textarea, [hidden], .toast';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const text = n.textContent.trim();
    const el = n.parentElement;
    if (!text || !el || el.closest(skip) || !el.getClientRects().length) continue;
    if (getComputedStyle(el).visibility === 'hidden') continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    const tops = [...new Set([...r.getClientRects()].filter((c) => c.width > 0.5).map((c) => Math.round(c.top / 4)))];
    if (tops.length > 1 && Math.max(...tops) - Math.min(...tops) > 1) out.push(`wraps: “${text.slice(0, 40)}” in .${el.className || el.tagName}`);
    else if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'visible' && getComputedStyle(el).display !== 'inline') out.push(`spills: “${text.slice(0, 40)}” in .${el.className || el.tagName}`);
  }
  return [...new Set(out)];
});

/** Things every window size must keep: no sideways scroll, controls on screen, nothing overlapping. */
const frame = (opt = {}) => E((o) => {
  const out = [];
  const vis = (el) => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const inView = (r) => r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5;
  const name = (el) => el.getAttribute('aria-label') || el.textContent.trim().slice(0, 24) || el.className;
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`page is ${document.documentElement.scrollWidth}px wide in a ${innerWidth}px window`);
  if (document.documentElement.scrollHeight > innerHeight + 1) out.push(`page is ${document.documentElement.scrollHeight}px tall in a ${innerHeight}px window`);
  const need = o.home
    ? ['.home-bar button', '.hero h1', '.presets .preset']
    : ['[aria-label="Back to all designs"]', '[aria-label="Undo"]', '[aria-label="Redo"]', '[data-k=search]', '[aria-label="Format panel"]', '[data-k=export]', '.zoomctl', '.stage canvas'];
  for (const sel of need) { const el = document.querySelector(sel); if (!vis(el)) out.push(`missing: ${sel}`); else if (!inView(el.getBoundingClientRect())) out.push(`off screen: ${sel}`); }
  if (o.home) return out;
  // toolbar: one straight row, nothing touching
  const tb = [...document.querySelectorAll('.toolbar button, .toolbar input, .toolbar .status')].filter(vis);
  const rs = tb.map((el) => [el, el.getBoundingClientRect()]);
  for (const [el, r] of rs) {
    if (!inView(r)) out.push(`toolbar item off screen: ${name(el)}`);
    if (r.width < 34 || r.height < 34) { if (!el.matches('.status')) out.push(`toolbar item too small to tap: ${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`); }
  }
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const [a, b] = [rs[i][1], rs[j][1]];
    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) out.push(`toolbar overlap: ${name(rs[i][0])} / ${name(rs[j][0])}`);
  }
  const mids = rs.map(([, r]) => r.top + r.height / 2);
  if (Math.max(...mids) - Math.min(...mids) > 1.5) out.push(`toolbar items are not on one line (${rs.map(([el, r]) => `${name(el)}@${Math.round(r.top + r.height / 2)}`).join(', ')})`);
  // rail: all eight tabs reachable
  const rail = document.querySelector('.rail');
  const tabs = [...rail.querySelectorAll('.rail-btn')];
  if (tabs.length !== 8) out.push(`rail has ${tabs.length} tabs`);
  for (const b of tabs) {
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = b.getBoundingClientRect();
    if (!inView(r)) out.push(`rail tab can’t be reached: ${name(b)}`);
    const lab = b.lastElementChild.getBoundingClientRect();
    if (lab.left < r.left - 0.5 || lab.right > r.right + 0.5) out.push(`rail label wider than its button: ${name(b)}`);
    if (Math.abs((lab.left + lab.right) / 2 - (r.left + r.right) / 2) > 1) out.push(`rail label not centered: ${name(b)}`);
  }
  rail.scrollTo(0, 0);
  // the page is whole and sits inside the stage
  const e = window.__lilac.ed;
  const st = document.querySelector('.stage').getBoundingClientRect();
  const v = e.c.viewportTransform;
  const pg = { left: st.left + v[4], top: st.top + v[5], right: st.left + v[4] + e.w * v[0], bottom: st.top + v[5] + e.h * v[3] };
  if (o.fitted !== false && (pg.left < st.left - 1 || pg.top < st.top - 1 || pg.right > st.right + 1 || pg.bottom > st.bottom + 1)) out.push(`page is cut off (${Math.round(pg.right - pg.left)}×${Math.round(pg.bottom - pg.top)} in a ${Math.round(st.width)}×${Math.round(st.height)} stage)`);
  if (st.width < 200 || st.height < 200) out.push(`stage is only ${Math.round(st.width)}×${Math.round(st.height)}`);
  for (const sel of ['.panel', '.inspector', 'dialog[open]', '.popover', '.menu', '.selbar', '.modebar']) {
    for (const el of document.querySelectorAll(sel)) if (vis(el) && !inView(el.getBoundingClientRect())) out.push(`${sel} runs off screen`);
  }
  return out;
}, opt);

/** Text-entry fields currently on screen (inside the open sheet or popover if there is one). */
const FIELD = 'input:not([type=range]):not([type=color]):not([type=file]):not([type=checkbox]):not([type=radio]), textarea:not([data-fabric]), [contenteditable]:not([contenteditable=false])';
const fieldCount = () => E((sel) => {
  const scope = document.querySelector('dialog[open]') || document.querySelector('.popover') || document.body;
  return [...scope.querySelectorAll(sel)].filter((el) => el.getClientRects().length && !el.disabled).length;
}, FIELD);

/** Focus each field in turn, raise the keyboard, and report any field it covers. */
async function keyboardOver(where, kb) {
  const out = [];
  const n = await fieldCount();
  for (let i = 0; i < n; i++) {
    const label = await E(([sel, idx]) => {
      const scope = document.querySelector('dialog[open]') || document.querySelector('.popover') || document.body;
      const el = [...scope.querySelectorAll(sel)].filter((x) => x.getClientRects().length && !x.disabled)[idx];
      if (!el) return null;
      el.focus({ preventScroll: true });
      return el.getAttribute('aria-label') || el.id || el.placeholder || el.className || el.tagName;
    }, [FIELD, i]);
    if (label === null) continue;
    await E((k) => window.__setKb(k), kb);
    await settle(180);
    const bad = await E((k) => {
      const el = document.activeElement;
      if (!el || el === document.body) return 'lost focus';
      const r = el.getBoundingClientRect();
      const limit = innerHeight - k;
      if (r.bottom > limit + 0.5) return `bottom at ${Math.round(r.bottom)}, keyboard starts at ${limit}`;
      if (r.top < -0.5) return `pushed off the top (${Math.round(r.top)})`;
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (hit && hit !== el && !el.contains(hit) && !hit.contains(el)) return `covered by .${hit.className || hit.tagName}`;
      if (window.scrollY || document.scrollingElement.scrollTop) return 'the whole page scrolled';
      return '';
    }, kb);
    if (bad) out.push(`${where} › ${label}: ${bad}`);
    await E(() => window.__setKb(0));
    await settle(60);
  }
  return [out, n];
}

// ---------- driving the app ----------
const tap = (sel) => page.tap(sel, { timeout: 4000 }).then(() => settle(120), (e) => { throw new Error(`could not tap ${sel}: ${String(e.message).split('\n').slice(0, 6).join(' ').slice(0, 260)}`); });
const act = (fn, arg) => E(fn, arg).then(() => settle(120));
const openTab = async (id) => { await E((i) => window.__lilac.S.fn.openTab(i), id); await settle(160); if (await E(() => window.__lilac.S.$.work.dataset.panel !== 'open')) await E((i) => window.__lilac.S.fn.openTab(i), id); await settle(160); };
const setInsp = async (on) => { if ((await E(() => window.__lilac.S.inspOpen)) !== on) await tap('[aria-label="Format panel"]'); };
const setPanel = (on) => act((v) => window.__lilac.S.fn.setPanel(v), on);
const select = (kind) => act((k) => { const e = window.__lilac.ed; if (k) e.select(e.objects().find((x) => e.kind(x) === k)); else e.c.discardActiveObject(); e.c.requestRenderAll(); }, kind);
const size = async (w, h) => { await page.setViewportSize({ width: w, height: h }); await settle(350); };

async function goHome() { if (await page.$('.editor')) { await tap('[aria-label="Back to all designs"]'); await page.waitForSelector('.presets'); await settle(200); } }
async function openDesign() {
  await goHome();
  if (await page.$('.design')) await tap('.design .design-open, .design');
  else await tap('[data-preset="ig-story"]');
  await page.waitForSelector('.stage canvas');
  await settle(400);
}
async function seed() {
  await tap('[data-preset="ig-story"]');
  await page.waitForSelector('.stage canvas');
  await settle(300);
  await E(async () => {
    const { ed, S } = window.__lilac;
    ed.addText({ ...window.__lilac.data.TEXT_STYLES[0].spec, text: 'Hello Haley' });
    ed.addShape('rect');
    ed.addFrame('heart');
    ed.addIcon('M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5', 'heart');
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 300;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 300); g.fillStyle = '#7a4fd0'; g.fillRect(60, 60, 180, 180);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    await S.fn.addFiles([new File([blob], 'square.png', { type: 'image/png' })]);
  });
  await settle(900);
}

const KINDS = [[null, 'page'], ['text', 'text'], ['shape', 'shape'], ['image', 'photo'], ['frame', 'frame'], ['drawing', 'icon']];
const TABS = ['templates', 'text', 'photo', 'shapes', 'sticker', 'draw', 'bg', 'layers'];
const SHEETS = [
  ['search', () => tap('[data-k=search]')],
  ['export', () => tap('[data-k=export]')],
  ['resize', () => act(() => { window.__lilac.S.fn.resizeDesign(); })],
  ['save as template', () => act(() => { window.__lilac.S.fn.saveTemplate(); })],
  ['shortcuts', () => tap('[aria-label="Help and keyboard shortcuts"]').catch(() => {})],
];

/** Walk every screen of the editor, calling `check(where)` on each. */
async function everywhere(check) {
  await reset();
  await select(null);
  await check('toolbar');
  for (const id of TABS) {
    await openTab(id); await check(`${id} panel`);
    // the chips inside Elements and Text swap what the panel shows
    const chips = id === 'shapes' ? '.panel [data-el]' : id === 'text' ? '.panel .chips .chip' : null;
    const n = chips ? await page.locator(chips).count() : 0;
    for (let i = 1; i < n; i++) { await page.locator(chips).nth(i).tap(); await settle(id === 'shapes' ? 350 : 120); await check(`${id} panel › ${await page.locator(chips).nth(i).textContent()}`); }
    if (n) { await page.locator(chips).first().tap(); await settle(100); }
  }
  if (await E(() => innerWidth < 1000)) await setPanel(false);
  for (const [kind, label] of KINDS) {
    await select(kind);
    await setInsp(true);
    const tabs = await E(() => [...document.querySelectorAll('.insp-tabs button')].map((b) => b.dataset.v));
    for (const tb of tabs.length ? tabs : [null]) {
      if (tb) await tap(`.insp-tabs button[data-v="${tb}"]`);
      // open every folded section (all colors, palettes, gradients) so it is checked too
      await E(() => document.querySelectorAll('.inspector details:not([open])').forEach((d) => { d.open = true; })); await settle(80);
      await check(`format › ${label}${tb ? ` › ${tb}` : ''}`);
    }
    if (kind === 'text') { await tap('.insp-tabs button[data-v="Text"]'); await tap('.inspector .font-btn'); await check('font list'); await reset(); }
    if (!kind) { const sw = await page.$('.inspector .doc-colors button, .inspector [data-color]'); if (sw) { await sw.tap(); await settle(120); await check('color popover'); await reset(); } }
  }
  await select(null);
  if (await E(() => innerWidth < 1000)) await setInsp(false);
  for (const [label, open] of SHEETS) { await open(); if (await page.$('dialog[open]')) await check(`${label} sheet`); await reset(); }
}

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
  await ctx.addInitScript(() => {
    window.__kb = 0;
    Object.defineProperty(window.visualViewport, 'height', { configurable: true, get: () => innerHeight - window.__kb });
    window.__setKb = (k) => { window.__kb = k; window.visualViewport.dispatchEvent(new Event('resize')); };
  });
  page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  await page.waitForSelector('.presets');
  await seed();
  await settle(800);

  const SCREENS = [
    ['iPad mini landscape', 1133, 744, 400],
    ['iPad mini portrait', 744, 1133, 330],
    ['iPad 11" landscape', 1180, 820, 420],
    ['iPad 11" portrait', 820, 1180, 340],
  ];

  // ================= KEYBOARD =================
  for (const [name, w, h, kb] of SCREENS) {
    await goHome();
    await size(w, h);
    await t('Keyboard', `${name}: home screen fields stay above the keyboard`, async () => {
      const out = []; let n = 0;
      const add = async (where) => { const [o, c] = await keyboardOver(where, kb); out.push(...o); n += c; };
      await add('home');
      await tap('.preset.custom'); await add('custom size sheet'); await reset();
      await tap('.design .icon-btn'); await page.tap('.menu button:has-text("Rename")'); await settle(150); await add('rename sheet'); await reset();
      if (n < 4) out.push(`only ${n} fields were found`);
      return out;
    });
    await openDesign();
    await t('Keyboard', `${name}: every editor field stays above the keyboard`, async () => {
      const out = []; let n = 0;
      await everywhere(async (where) => { const [o, c] = await keyboardOver(where, kb); out.push(...o); n += c; });
      if (n < 25) out.push(`only ${n} fields were found`);
      return out;
    });
    await t('Keyboard', `${name}: sheets fit in the space above the keyboard`, async () => {
      const out = [];
      for (const [label, open] of SHEETS) {
        await open();
        if (!(await page.$('dialog[open]'))) continue;
        await E((k) => window.__setKb(k), kb); await settle(150);
        const bad = await E((k) => { const r = document.querySelector('dialog[open]').getBoundingClientRect(); const b = [...document.querySelectorAll('dialog[open] .sheet-actions .btn')].map((x) => x.getBoundingClientRect()); return r.top < 0 || r.bottom > innerHeight - k + 0.5 ? `sheet spans ${Math.round(r.top)}–${Math.round(r.bottom)}, keyboard at ${innerHeight - k}` : b.some((x) => x.bottom > innerHeight - k + 0.5) ? 'buttons are behind the keyboard' : ''; }, kb);
        if (bad) out.push(`${label}: ${bad}`);
        await reset();
      }
      return out;
    });
    await t('Keyboard', `${name}: text being typed on the page stays above the keyboard`, async () => {
      const out = [];
      for (const pos of ['top', 'middle', 'bottom', 'zoomed']) {
        await act((p) => { const e = window.__lilac.ed; const o = e.objects().find((x) => e.kind(x) === 'text'); o.set({ top: p === 'top' ? 40 : p === 'middle' ? e.h / 2 : p === 'zoomed' ? e.h * 0.8 : e.h - o.getScaledHeight() - 40, left: 80 }); o.setCoords(); e.fit(); if (p === 'zoomed') e.zoomTo(1); e.select(o); o.enterEditing(); o.hiddenTextarea?.focus(); }, pos);
        await E((k) => window.__setKb(k), kb); await settle(350);
        const bad = await E((k) => { const e = window.__lilac.ed; const o = e.active(); const st = document.querySelector('.stage').getBoundingClientRect(); const v = e.c.viewportTransform; const b = o.getBoundingRect(); const top = st.top + b.top * v[3] + v[5]; const bottom = st.top + (b.top + b.height) * v[3] + v[5]; return bottom > innerHeight - k + 0.5 || top < st.top - 0.5 ? `text spans ${Math.round(top)}–${Math.round(bottom)}, visible area is ${Math.round(st.top)}–${innerHeight - k}` : ''; }, kb);
        if (bad) out.push(`text at the ${pos} of the page: ${bad}`);
        await act(() => { const e = window.__lilac.ed; e.active()?.exitEditing?.(); window.__setKb(0); });
      }
      await act(() => window.__lilac.ed.fit());
      const whole = await frame();
      return out.concat(whole.map((x) => `after the keyboard closes: ${x}`));
    });
  }

  // ================= ONE LINE =================
  for (const [name, w, h] of SCREENS) {
    await goHome();
    await size(w, h);
    await t('One line', `${name}: home screen and its sheets`, async () => {
      const out = [...await wraps()];
      await tap('.preset.custom'); out.push(...await wraps()); await reset();
      await tap('[data-k=saved-work]'); out.push(...await wraps());
      const rows = await E(() => new Set([...document.querySelectorAll('dialog[open] .sheet-actions .btn')].map((b) => Math.round(b.getBoundingClientRect().top))).size);
      if (rows !== 1) out.push(`Saved work buttons sit on ${rows} rows`);
      await reset();
      await tap('.design .icon-btn'); out.push(...await wraps()); await reset();
      return [...new Set(out)];
    });
    await openDesign();
    await t('One line', `${name}: every editor panel, tab and sheet`, async () => {
      const out = [];
      await everywhere(async (where) => { for (const x of await wraps()) out.push(`${where} › ${x}`); });
      await select('text'); out.push(...(await wraps()).map((x) => `action bar › ${x}`));
      const p = await E(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await E((q) => { document.querySelector('.upper-canvas').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: q.x, clientY: q.y })); }, p); await settle(150);
      out.push(...(await wraps()).map((x) => `options menu › ${x}`));
      return [...new Set(out)];
    });
    await t('One line', `${name}: buttons in a row share one baseline`, async () => E(() => {
      const out = [];
      for (const row of document.querySelectorAll('.toolbar .tb-left, .toolbar .tb-mid, .toolbar .tb-right, .zoomctl, .selbar, .insp-tabs, .seg, .sheet-actions')) {
        const kids = [...row.children].filter((k) => k.getClientRects().length);
        if (kids.length < 2 || getComputedStyle(row).flexWrap === 'wrap') continue;
        const mids = kids.map((k) => { const r = k.getBoundingClientRect(); return r.top + r.height / 2; });
        if (Math.max(...mids) - Math.min(...mids) > 1.5) out.push(`.${row.className}: items sit at ${mids.map(Math.round).join(', ')}`);
      }
      return out;
    }));
  }

  // ================= WINDOW SIZES =================
  const WINDOWS = [
    ['Slide Over', 320, 700], ['Slide Over tall', 375, 1000], ['Split View ⅓ (mini)', 369, 744], ['Split View ½ (mini)', 561, 744], ['Split View ⅔ (mini)', 754, 744],
    ['Split View ½ (11")', 585, 820], ['Split View ⅔ (11")', 785, 820], ['Split View ½ portrait', 405, 1180], ['Stage Manager small', 700, 520], ['Stage Manager medium', 900, 650],
    ['Stage Manager wide', 1050, 600], ['iPad mini portrait', 744, 1133], ['iPad mini landscape', 1133, 744], ['iPad 11" portrait', 820, 1180], ['iPad 11" landscape', 1180, 820], ['iPad 13" landscape', 1366, 1024],
  ];
  await goHome();
  for (const [name, w, h] of WINDOWS) {
    await size(w, h);
    await t('Window size', `${name} ${w}×${h}: home`, async () => [...await frame({ home: true }), ...await wraps()]);
  }
  await openDesign();
  for (const [name, w, h] of WINDOWS) {
    await size(w, h); // resized live, the way dragging a Split View divider does
    await t('Window size', `${name} ${w}×${h}: editor`, async () => {
      const out = [...await frame(), ...await wraps()];
      for (const id of TABS) {
        await openTab(id);
        const bad = await E(() => { const p = document.querySelector('.panel'); const r = p.getBoundingClientRect(); const st = document.querySelector('.stage').getBoundingClientRect(); return !p.getClientRects().length ? 'did not open' : r.width < 200 || r.height < 160 ? `only ${Math.round(r.width)}×${Math.round(r.height)}` : r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5 ? 'runs off screen' : !p.querySelector('button, input') ? 'is empty' : st.width < 1 ? 'hides the page' : ''; });
        if (bad) out.push(`${id} panel ${bad}`);
        out.push(...(await wraps()).map((x) => `${id} panel › ${x}`));
      }
      if (await E(() => innerWidth < 1000)) { await setPanel(false); if (await E(() => document.querySelector('.panel').getClientRects().length)) out.push('panel can’t be closed'); }
      await select('text'); await setInsp(true);
      const insp = await E(() => { const p = document.querySelector('.inspector'); const r = p.getBoundingClientRect(); return !p.getClientRects().length ? 'did not open' : r.width < 220 || r.height < 160 ? `only ${Math.round(r.width)}×${Math.round(r.height)}` : r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5 ? 'runs off screen' : ''; });
      if (insp) out.push(`format panel ${insp}`);
      out.push(...(await frame({ fitted: false })).map((x) => `with text selected › ${x}`), ...(await wraps()).map((x) => `format › ${x}`));
      if (await E(() => innerWidth < 1000)) await setInsp(false);
      await select(null);
      for (const [label, open] of SHEETS) { await open(); if (await page.$('dialog[open]')) { const bad = await E(() => { const r = document.querySelector('dialog[open]').getBoundingClientRect(); return r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5; }); if (bad) out.push(`${label} sheet runs off screen`); out.push(...(await wraps()).map((x) => `${label} sheet › ${x}`)); } await reset(); }
      return [...new Set(out)];
    });
  }
  await t('Window size', 'growing from Slide Over to full screen brings the side panels back', async () => {
    await size(320, 700); await size(1133, 744);
    return E(() => ['.panel', '.inspector'].filter((s) => !document.querySelector(s).getClientRects().length).map((s) => `${s} did not come back`));
  });
  await t('Window size', 'shrinking to Slide Over tucks the side panels away and keeps the page whole', async () => {
    await size(1180, 820); await size(320, 700);
    const out = await E(() => ['.panel', '.inspector'].filter((s) => document.querySelector(s).getClientRects().length).map((s) => `${s} is still covering the page`));
    return out.concat(await frame());
  });
  await t('Window size', 'a sheet left open stays on screen while the window is resized', async () => {
    await size(1133, 744); await tap('[data-k=export]'); const out = [];
    for (const [w, h] of [[561, 744], [320, 700], [900, 520], [1133, 744]]) { await size(w, h); if (await E(() => { const r = document.querySelector('dialog[open]').getBoundingClientRect(); return r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5; })) out.push(`export sheet runs off a ${w}×${h} window`); }
    return out;
  });
  await t('Window size', 'search opens full width, filters as she types and runs what she taps', async () => {
    const out = [];
    for (const [w, h] of [[320, 700], [561, 744], [1133, 744]]) {
      await size(w, h); await tap('[data-k=search]');
      const m = await E(() => { const d = document.querySelector('dialog[open]'); const i = d.querySelector('input'); return { input: i.getBoundingClientRect().width, sheet: d.getBoundingClientRect().width, rows: [...d.querySelectorAll('.pal-item')].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 150 && r.top >= 0 && r.bottom <= innerHeight; }).length }; });
      if (m.input < m.sheet - 40) out.push(`${w}px: search field is ${Math.round(m.input)}px in a ${Math.round(m.sheet)}px sheet`);
      if (m.rows < 4) out.push(`${w}px: only ${m.rows} results visible`);
      await page.fill('dialog[open] input', 'subheading'); await settle(120);
      const n = await E(() => window.__lilac.ed.objects().length);
      if ((await page.locator('.pal-item').count()) !== 1) out.push(`${w}px: typing did not filter`);
      else { await tap('.pal-item'); await settle(200); if ((await E(() => window.__lilac.ed.objects().length)) !== n + 1) out.push(`${w}px: tapping a result did nothing`); else await tap('[aria-label="Undo"]'); }
      await reset();
    }
    return out;
  });
  await t('Window size', 'work still happens after all that resizing', async () => {
    await size(561, 744); const n = await E(() => window.__lilac.ed.objects().length);
    await openTab('text'); await tap('.panel .text-add'); const out = [];
    if ((await E(() => window.__lilac.ed.objects().length)) !== n + 1) out.push('adding text did nothing');
    await tap('[aria-label="Undo"]'); if ((await E(() => window.__lilac.ed.objects().length)) !== n) out.push('undo did nothing');
    const px = await E(async () => { const b = await window.__lilac.exportDesign(window.__lilac.ed, { format: 'png', width: 540 }); return (await createImageBitmap(b)).width; });
    if (px !== 540) out.push(`export came out ${px}px wide`);
    return out;
  });
  await browser.close();
}

(async () => {
  if (!process.env.SKIP_BUILD) execSync('npx vite build', { cwd: root, stdio: 'ignore' });
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
  for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 500)); try { if ((await fetch(URL)).ok) break; } catch { /* not up yet */ } }
  let crash = null;
  try { await run(); } catch (e) { crash = e; }
  try { process.kill(-server.pid); } catch { /* already gone */ }
  console.log('\nLilac Studio layout\n');
  for (const g of [...new Set(results.map((r) => r.group))]) {
    const rs = results.filter((r) => r.group === g); const f = rs.filter((r) => !r.pass);
    console.log(`${f.length ? '✗' : '✓'} ${g.padEnd(13)} ${rs.length - f.length}/${rs.length}`);
    for (const r of f) console.log(`    ✗ ${r.name}\n      ${r.err}`);
  }
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n${results.length - failed} passed, ${failed} failed, ${results.length} total`);
  if (crash) console.log(`\nSuite stopped early: ${crash.stack}`);
  process.exit(failed || crash ? 1 : 0);
})();
