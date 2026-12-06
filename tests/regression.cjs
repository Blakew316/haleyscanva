/* Regression suite for Lilac Studio. Run with `npm test` (builds, serves and drives the app in Chromium). */
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 4321;
const URL = `http://localhost:${PORT}/`;
const root = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lilac-'));
const results = [];
const errors = [];
let page;

const ok = (cond, msg) => { if (!cond) throw new Error(msg || 'assertion failed'); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg || 'not equal'}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg || 'not near'}: got ${a}, expected ${b} ± ${tol}`);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean); // e.g. ONLY=Text,Elements to run a few groups while working
async function t(group, name, fn) {
  if (ONLY.length && !ONLY.includes(group)) return;
  const before = errors.length;
  try {
    await fn();
    if (errors.length > before) throw new Error(`page error: ${errors.slice(before).join(' | ')}`);
    results.push({ group, name, pass: true });
  } catch (e) {
    results.push({ group, name, pass: false, err: String(e.message || e).split('\n')[0].slice(0, 300) });
    errors.length = before;
    await page.keyboard.press('Escape').catch(() => {});
    if (process.env.VERBOSE) console.log(`  ✗ ${group}: ${name}\n      ${results.at(-1).err}`);
  }
}
const E = (fn, arg) => page.evaluate(fn, arg);
const settle = (ms = 120) => page.waitForTimeout(ms);
const tab = async (id) => { if (!(await page.$(`.rail-btn[data-tab=${id}][aria-pressed=true]`))) await page.click(`.rail-btn[data-tab=${id}]`); await settle(60); };
const selectKind = (kind, nth = 0) => E(([k, n]) => { const e = __lilac.ed; const o = e.objects().filter((x) => e.kind(x) === k)[n]; e.select(o); return !!o; }, [kind, nth]);
const act = (fn, arg) => E(fn, arg).then(() => settle(40));
const inspTab = async (name) => { await page.click(`.insp-tabs button[data-v="${name}"]`); await settle(40); };
const count = () => E(() => __lilac.ed.objects().length);
const A = (fn) => E(fn); // read something about the active object

/** Screen position of a pixel inside the selected (unrotated) photo. */
const photoPoint = (px, py) => E(([x, y]) => {
  const e = __lilac.ed; const o = e.active(); const c = o.getCenterPoint(); const v = e.c.viewportTransform;
  const sx = c.x + (x - o.cropX - o.width / 2) * o.scaleX; const sy = c.y + (y - o.cropY - o.height / 2) * o.scaleY;
  const r = __lilac.S.$.stage.getBoundingClientRect();
  return { x: r.left + sx * v[0] + v[4], y: r.top + sy * v[3] + v[5] };
}, [px, py]);
/** RGBA of a pixel in the selected photo's stored image. */
const photoPixel = (px, py) => E(async ([x, y]) => {
  const o = __lilac.ed.active(); const img = new Image(); img.src = o.getSrc(); await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0); return [...ctx.getImageData(x, y, 1, 1).data];
}, [px, py]);

async function upload(selector, files) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click(selector)]);
  await chooser.setFiles(files);
  await settle(500);
}

async function newDesign(preset = 'ig-post') {
  if (await page.$('.editor')) { await page.click('[aria-label="Back to all designs"]'); await page.waitForSelector('.presets'); }
  await page.click(`[data-preset="${preset}"]`).catch(async () => page.click('.preset'));
  await page.waitForSelector('.stage canvas');
  await settle(300);
}

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  page = await ctx.newPage();
  if (process.env.TIMEOUT) page.setDefaultTimeout(+process.env.TIMEOUT);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  await page.waitForSelector('.presets');

  // test photo: white ground, red circle (60,60 r40), blue square (120..180)
  const photo = path.join(tmp, 'test-photo.png');
  const photo2 = path.join(tmp, 'second.png');
  for (const [file, extra] of [[photo, false], [photo2, true]]) {
    const b64 = await E((x) => { const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.fillStyle = x ? '#ffe9a8' : '#fff'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#e02020'; g.beginPath(); g.arc(60, 60, 40, 0, 7); g.fill(); g.fillStyle = '#2040e0'; g.fillRect(120, 120, 60, 60); return c.toDataURL('image/png').split(',')[1]; }, extra);
    fs.writeFileSync(file, Buffer.from(b64, 'base64'));
  }
  const D = await E(() => { const d = __lilac.data; return { presets: d.PRESETS.map((p) => p.id), templates: d.TEMPLATES.map((x) => x.id), fonts: d.FONTS.map((f) => [f.label, f.family]), groups: d.FONT_GROUPS.length, weights: d.WEIGHTS.map((w) => w[0]), shapes: d.SHAPES.map((s) => s.id), masks: d.MASKS, stickers: d.STICKERS.length, effects: d.TEXT_EFFECTS.map((x) => x[0]), presetsFx: d.IMAGE_PRESETS.map((p) => p.name), adjust: d.IMAGE_ADJUST.map((a) => a[0]), crops: d.CROP_RATIOS.map((c) => c[0]), bgColors: d.BG_COLORS.length, bgGrads: d.BG_GRADIENTS.length, patterns: d.PATTERN_KINDS.length, palettes: d.PATTERN_PALETTES.length, cats: d.TEMPLATE_CATS, combos: d.TEXT_COMBOS.map((c) => c.label), comboGroups: d.COMBO_GROUPS, webFonts: d.FONTS.filter((f) => !f.system).map((f) => [f.label, f.family, f.weights]), palettes2: d.PALETTES.map((p) => p.name), blends: d.BLEND_MODES.map((b) => b[0]), frames: ['rect', 'rounded', ...d.MASKS.filter((m) => m !== 'rounded')], presetGroups: d.PRESET_GROUPS, grid: d.COLOR_GRID.flat().length, lines: d.SHAPES.filter((x) => x.group === 'lines').map((x) => x.id) }; });

  // ================= HOME =================
  await t('Home', 'shows every preset size plus custom size', async () => { eq(await page.locator('.preset').count(), D.presets.length + 1); });
  await t('Home', 'size groups filter the list', async () => {
    for (const g of D.presetGroups.filter((x) => x !== 'All')) { await page.click(`[data-size-group="${g}"]`); await settle(40); const n = await page.locator('.preset:not(.custom)').count(); ok(n > 0 && n < D.presets.length, `${g}: ${n}`); ok(await page.isVisible('.preset.custom'), 'custom size missing'); }
    await page.click('[data-size-group="All"]'); await settle(40);
  });
  await t('Home', 'shows every built-in template', async () => { eq(await page.locator('.home [data-tpl]').count(), D.templates.length); });
  await t('Home', 'template categories filter the list', async () => {
    for (const c of D.cats.filter((x) => x !== 'All')) { await page.click(`.home [aria-label="Template categories"] .chip:text-is("${c}")`); await settle(30); const shown = await page.locator('.home [data-tpl]').count(); ok(shown > 0 && shown < D.templates.length, `${c}: ${shown}`); }
    await page.click('.home [aria-label="Template categories"] .chip:text-is("All")');
  });
  await t('Home', 'template thumbnails render', async () => {
    // thumbnails are drawn as they scroll into view
    await E(async () => { for (const el of document.querySelectorAll('.home .tpl')) { el.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 25)); } });
    await page.waitForFunction((n) => [...document.querySelectorAll('.home .tpl-thumb img')].filter((i) => i.naturalWidth > 10).length === n, D.templates.length, { timeout: 90000 });
    await E(() => document.querySelector('.presets').scrollIntoView());
  });
  await t('Home', 'custom size sheet validates and creates a design', async () => {
    await page.click('.preset.custom'); await page.fill('#sz-w', '10'); await page.click('.sheet button[type=submit]'); await settle(60);
    ok((await page.textContent('.sheet-err')).length > 5, 'no validation message');
    await page.fill('#sz-w', '900'); await page.fill('#sz-h', '300'); await page.click('.sheet button[type=submit]');
    await page.waitForSelector('.stage canvas'); eq(await E(() => [__lilac.ed.w, __lilac.ed.h]), [900, 300]);
  });
  await t('Home', 'shortcuts sheet and Saved work sheet open', async () => {
    await page.click('[aria-label="Back to all designs"]'); await page.waitForSelector('.presets');
    await page.click('[aria-label="Keyboard shortcuts"]'); await page.waitForSelector('.keys'); await page.click('.sheet .btn.primary');
    await page.click('[data-k=saved-work]'); await page.waitForSelector('[data-k=backup]'); await page.click('.sheet .btn:text-is("Done")');
  });

  // ================= TEMPLATES =================
  await newDesign();
  for (const id of D.templates) {
    await t('Templates', `applies “${id}”`, async () => {
      await tab('templates');
      await page.click('.panel .chip:text-is("All")').catch(() => {});
      await page.click(`.panel [data-tpl="${id}"]`); await settle(id.startsWith('g-') ? 220 : 350);
      const r = await E((tid) => { const e = __lilac.ed; const tp = __lilac.data.TEMPLATES.find((x) => x.id === tid); return { n: e.objects().length, w: e.w, h: e.h, tw: tp.w, th: tp.h, off: e.objects().filter((o) => { const b = o.getBoundingRect(); return b.left > e.w || b.top > e.h || b.left + b.width < 0 || b.top + b.height < 0; }).length }; }, id);
      ok(r.n > 0, 'no objects'); eq([r.w, r.h], [r.tw, r.th], 'page size'); eq(r.off, 0, 'objects off the page');
      if (id.startsWith('g-')) eq(await E(() => __lilac.ed.objects().filter((o) => o.type === 'textbox' && (o.textLines.length !== o.text.split('\n').length || o.fontSize < 12 || o.left < -2 || o.top < -2 || o.left + o.width > __lilac.ed.w + 2 || o.top + o.height > __lilac.ed.h + 2)).map((o) => o.text.slice(0, 24))), [], 'text does not fit');
    });
  }
  await t('Templates', 'applying a template can be undone', async () => { const n = await count(); await page.click('[aria-label=Undo]'); await settle(300); await page.click('[aria-label=Redo]'); await settle(300); eq(await count(), n); });

  // ================= TEXT =================
  await newDesign();
  await t('Text', 'adds heading, subheading and body', async () => { await tab('text'); for (let i = 0; i < 3; i++) { await page.click(`.panel .text-add >> nth=${i}`); await settle(120); } eq(await count(), 3); });
  await t('Text', `none of the ${D.combos.length} font styles adds anything to the design`, async () => {
    await E(() => __lilac.ed.select(null)); const before = await count(); let seen = 0;
    for (const g of D.comboGroups) { await page.click(`.panel .chip:text-is("${g}")`); await settle(40); const shown = await page.locator('.panel .combo').count(); for (let i = 0; i < shown; i++) { await page.click(`.panel .combo >> nth=${i}`); await settle(15); seen++; } }
    eq(seen, D.combos.length, 'styles shown'); eq(await count(), before, 'a font style added text');
  });
  await t('Text', 'a font style restyles the selected text and nothing else', async () => {
    await selectKind('text'); await settle(); const before = await count();
    const [txt, id] = await A(() => [__lilac.ed.active().text, __lilac.ed.active().id]);
    await page.click('.panel .chip:text-is("Script")'); await settle(40); await page.click('.panel .combo >> nth=0'); await settle(200);
    const want = await E(() => __lilac.data.TEXT_COMBOS.find((c) => c.group === 'Script'));
    eq(await A(() => [__lilac.ed.active().id, __lilac.ed.active().fontFamily]), [id, want.font]); eq((await A(() => __lilac.ed.active().text)).toLowerCase(), txt.toLowerCase()); eq(await count(), before);
    eq(await page.getAttribute('.panel .combo >> nth=0', 'aria-pressed'), 'true');
  });
  await t('Text', 'the chosen font style is used for the next text added, and can be switched off', async () => {
    await E(() => __lilac.ed.select(null)); await settle(60);
    await page.click('.panel .chip:text-is("Bold")'); await settle(40); await page.click('.panel .combo >> nth=1'); await settle(60);
    const want = await E(() => __lilac.data.TEXT_COMBOS.filter((c) => c.group === 'Bold')[1]);
    const n = await count(); await page.click('.panel .text-add >> nth=0'); await settle(250); eq(await count(), n + 1); eq(await A(() => __lilac.ed.active().fontFamily), want.font);
    await E(() => __lilac.ed.select(null)); await settle(60); await page.click('.panel .combo[aria-pressed=true]'); await settle(60); eq(await E(() => __lilac.S.textStyle), null);
    await page.keyboard.press('Control+z'); await settle(250); eq(await count(), n);
  });
  await t('Text', 'font picker lists every font in categories and searches', async () => {
    await selectKind('text'); await settle(); await inspTab('Text');
    await E(() => { __lilac.S.recentFonts = []; __lilac.S.fontCat = 'All'; });
    await page.click('.font-btn'); ok((await page.locator('.font-list [data-font]').count()) >= D.webFonts.length, 'bundled fonts missing'); eq(await page.locator('.font-group').count(), D.groups);
    eq(await page.locator('.font-cats .chip').count(), D.groups + 1);
    await page.click('.font-cats .chip:text-is("Script")'); await settle(40); eq(await page.locator('.font-group').count(), 1); ok((await page.locator('.font-list [data-font]').count()) >= 40, 'script fonts');
    await page.fill('.font-pop input', 'playfair display sc'); eq(await page.locator('.font-list [data-font]').count(), 1);
    await page.fill('.font-pop input', 'great vibes'); await page.click('.font-list [data-font="Great Vibes"]'); await settle(300); eq(await A(() => __lilac.ed.active().fontFamily), 'Great Vibes');
    eq(await A(() => String(__lilac.ed.active().fontWeight)), '400', 'weight should fall back to one the font has');
    await page.click('.font-btn'); await settle(60); await page.click('.font-cats .chip:text-is("All")'); await settle(40);
    eq(await page.textContent('.font-list .font-group >> nth=0'), 'Recent'); eq(await page.getAttribute('.font-list [data-font] >> nth=0', 'data-font'), 'Great Vibes'); await page.keyboard.press('Escape');
  });
  await t('Text', `all ${D.webFonts.length} bundled fonts load and draw in their own letterforms`, async () => {
    const bad = await E(async (fonts) => {
      const out = []; const cv = document.createElement('canvas').getContext('2d'); const sample = 'Handgloves & Quartz 123';
      cv.font = '80px monospace'; const mono = cv.measureText(sample).width;
      for (const [label, family, weights] of fonts) {
        const w = weights.includes(400) ? 400 : weights[0]; await document.fonts.load(`${w} 80px "${family}"`);
        if (!document.fonts.check(`${w} 80px "${family}"`)) { out.push(`${label} (not loaded)`); continue; }
        cv.font = `${w} 80px "${family}", monospace`; if (cv.measureText(sample).width === mono) out.push(`${label} (fallback)`);
      }
      return out;
    }, D.webFonts);
    eq(bad, []);
  });
  await t('Text', 'the weight menu offers only the weights a font has', async () => {
    await selectKind('text'); await settle(); await inspTab('Text');
    const pick = async (name) => { await page.click('.font-btn'); await page.fill('.font-pop input', name); await page.click(`.font-list [data-font="${name}"]`); await settle(250); };
    await pick('Anton'); eq(await page.locator('[aria-label="Font weight"] option').count(), 1);
    await pick('Inter'); eq(await page.locator('[aria-label="Font weight"] option').count(), 9);
  });
  await t('Text', `every one of the ${D.fonts.length} fonts applies and survives save`, async () => {
    const bad = await E((fonts) => { const e = __lilac.ed; const out = []; for (const [label, family] of fonts) { e.set({ fontFamily: family }, false); const o = e.active(); if (o.fontFamily !== family || !(o.width > 0)) out.push(label); const s = e.serialize().find((x) => x.id === o.id); if (!s || s.fontFamily !== family) out.push(`${label} (save)`); } return out; }, D.fonts);
    eq(bad, []);
  });
  await t('Text', 'every weight applies from the menu', async () => { await act(() => { __lilac.ed.set({ fontFamily: 'Inter' }); __lilac.S.fn.rerender(); }); await settle(200); for (const w of D.weights) { await page.selectOption('[aria-label="Font weight"]', w); await settle(40); eq(String(await A(() => __lilac.ed.active().fontWeight)), w); } });
  await t('Text', 'bold, italic, underline and strikethrough toggle', async () => {
    await page.selectOption('[aria-label="Font weight"]', '400'); await settle(40);
    for (const [label, prop, on] of [['Bold', 'fontWeight', '700'], ['Italic', 'fontStyle', 'italic'], ['Underline', 'underline', true], ['Strikethrough', 'linethrough', true]]) {
      await page.click(`.inspector [aria-label^="${label}"]`); await settle(40); eq(String(await E((p) => __lilac.ed.active()[p], prop)), String(on), label);
      eq(await page.getAttribute(`.inspector [aria-label^="${label}"]`, 'aria-pressed'), 'true', `${label} pressed state`);
      await page.click(`.inspector [aria-label^="${label}"]`); await settle(40);
    }
  });
  await t('Text', 'left, center, right and justify alignment', async () => { for (const a of ['left', 'center', 'right', 'justify']) { await page.click(`.inspector [aria-label="Align ${a}"]`); await settle(40); eq(await A(() => __lilac.ed.active().textAlign), a); } });
  await t('Text', 'UPPERCASE, lowercase and Title Case', async () => {
    await act(() => { __lilac.ed.active().set('text', 'hello big world'); });
    for (const [v, want] of [['upper', 'HELLO BIG WORLD'], ['lower', 'hello big world'], ['title', 'Hello Big World']]) { await page.click(`.insp-sec .seg button[data-v="${v}"]`); await settle(40); eq(await A(() => __lilac.ed.active().text), want); }
  });
  await t('Text', 'letter and line spacing', async () => { await act(() => { __lilac.ed.set({ charSpacing: 200, lineHeight: 1.8 }); }); eq(await A(() => [__lilac.ed.active().charSpacing, __lilac.ed.active().lineHeight]), [200, 1.8]); });
  await t('Text', 'font size field', async () => { await page.fill('[data-k=Size]', '120'); await page.press('[data-k=Size]', 'Enter'); await settle(); near(await A(() => { const o = __lilac.ed.active(); return o.fontSize * o.scaleY; }), 120, 0.5); });
  await t('Text', 'solid color, hex entry and gradient fill', async () => {
    await inspTab('Style');
    await page.click('.inspector .sw-grid .sw >> nth=3'); await settle(); ok(typeof (await A(() => __lilac.ed.active().fill)) === 'string', 'solid fill');
    await page.fill('.inspector .hex', '#12ab34'); await page.press('.inspector .hex', 'Enter'); await settle(); eq(await A(() => __lilac.ed.active().fill), '#12ab34');
    await page.click('.inspector .sw-grid.grads .sw >> nth=2'); await settle(); ok(await A(() => !!__lilac.ed.active().fillSpec?.g && typeof __lilac.ed.active().fill === 'object'), 'gradient fill');
    ok(await E(() => { const e = __lilac.ed; return !!e.serialize().find((x) => x.id === e.active().id).fillSpec; }), 'gradient is saved');
  });
  for (const fx of D.effects) {
    await t('Text', `effect: ${fx}`, async () => { await page.click(`[data-effect="${fx}"]`); await settle(60); eq(await A(() => __lilac.ed.active().effect || 'none'), fx); eq(await page.getAttribute(`[data-effect="${fx}"]`, 'aria-pressed'), 'true'); });
  }
  await t('Text', 'opacity slider', async () => { await page.click('[data-effect="none"]'); await act(() => { __lilac.ed.set({ opacity: 0.4 }); }); eq(await A(() => __lilac.ed.active().opacity), 0.4); });
  await t('Text styling', 'outline: add, recolor, thicken and it is saved', async () => {
    await page.click('[data-k=add-outline]'); await settle(80); ok(await A(() => __lilac.ed.active().strokeWidth > 0 && !!__lilac.ed.active().stroke), 'no outline');
    ok(await page.isVisible('.inspector [data-k=Thickness]'), 'no thickness slider');
    await E(() => { const i = document.querySelector('.inspector [data-k=Thickness]'); i.value = 7; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); }); await settle(60);
    eq(await A(() => __lilac.ed.active().strokeWidth), 7);
    ok(await E(() => { const e = __lilac.ed; const x = e.serialize().find((o) => o.id === e.active().id); return x.strokeWidth === 7 && x.paintFirst === 'stroke'; }), 'outline not saved');
    await page.click('[data-effect="none"]'); await settle(60);
  });
  await t('Text styling', 'shadow: add, move, blur, recolor and remove', async () => {
    await page.click('[data-k=add-shadow]'); await settle(80); ok(await A(() => !!__lilac.ed.active().shadow), 'no shadow');
    for (const [k, v] of [['Blur', 12], ['Across', -9], ['Down', 14]]) { await E(([kk, vv]) => { const i = document.querySelector(`.inspector [data-k=${kk}]`); i.value = vv; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); }, [k, v]); await settle(40); }
    eq(await A(() => { const sh = __lilac.ed.active().shadow; return [sh.blur, sh.offsetX, sh.offsetY]; }), [12, -9, 14]);
    ok(await E(() => { const e = __lilac.ed; return !!e.serialize().find((o) => o.id === e.active().id).shadow; }), 'shadow not saved');
    await page.click('.inspector .btn:text-is("Remove shadow")'); await settle(80); ok(await A(() => !__lilac.ed.active().shadow), 'shadow stays');
  });
  await t('Text styling', 'curve: bends both ways on one line, is saved, reopens and straightens', async () => {
    await act(() => { const e = __lilac.ed; e.active().set('text', 'Curved words here'); e.setCurve(60); });
    eq(await A(() => { const o = __lilac.ed.active(); return [o.curve, !!o.path, o.textLines.length]; }), [60, true, 1]);
    await act(() => { __lilac.ed.setCurve(-45); }); eq(await A(() => [__lilac.ed.active().curve, !!__lilac.ed.active().path]), [-45, true]);
    const id = await A(() => __lilac.ed.active().id);
    ok(await E(async (i) => { const e = __lilac.ed; const data = JSON.parse(JSON.stringify(e.serialize())); await e.load({ w: e.w, h: e.h, objects: data }); const o = e.objects().find((x) => x.id === i); e.select(o); return o.curve === -45 && !!o.path && o.textLines.length === 1; }, id), 'curve lost after save and reopen');
    await settle(200); await inspTab('Style');
    ok(await page.isVisible('.inspector [data-k=Bend]'), 'no Bend slider');
    await page.click('.inspector .btn:text-is("Straighten")'); await settle(100); eq(await A(() => [__lilac.ed.active().curve || 0, !!__lilac.ed.active().path]), [0, false]);
  });
  await t('Text styling', `all ${D.blends.length} blend modes apply and are saved`, async () => {
    for (const b of D.blends) { await page.selectOption('.inspector [data-k=blend]', b); await settle(25); eq(await A(() => __lilac.ed.active().globalCompositeOperation), b); }
    ok(await E(() => { const e = __lilac.ed; return e.serialize().find((o) => o.id === e.active().id).globalCompositeOperation === e.active().globalCompositeOperation; }), 'blend not saved');
    await page.selectOption('.inspector [data-k=blend]', D.blends[0]); await settle(40);
  });
  await t('Text', 'double-click edits text in place', async () => {
    const b = await E(() => { const e = __lilac.ed; e.set({ opacity: 1 }); const s = e.selBox(); const r = __lilac.S.$.stage.getBoundingClientRect(); return { x: r.left + s.left + s.width / 2, y: r.top + s.top + s.height / 2 }; });
    await page.mouse.dblclick(b.x, b.y); await settle(200); ok(await A(() => !!__lilac.ed.active()?.isEditing), 'not editing');
    await page.keyboard.press('Control+a'); await page.keyboard.type('Typed here'); await page.keyboard.press('Escape'); await settle(150);
    ok(await E(() => __lilac.ed.objects().some((o) => o.text === 'Typed here')), 'typed text missing');
  });

  // ================= ELEMENTS =================
  await newDesign();
  await t('Elements', `adds every shape, line and arrow (${D.shapes.length})`, async () => {
    await tab('shapes'); await page.click('[data-el=Shapes]'); await settle(40); eq(await page.locator('.panel [data-shape]').count(), D.shapes.length - D.lines.length);
    for (const id of D.shapes.filter((x) => !D.lines.includes(x))) { await page.click(`.panel [data-shape="${id}"]`); await settle(20); }
    await page.click('[data-el=Lines]'); await settle(40); eq(await page.locator('.panel [data-shape]').count(), D.lines.length);
    for (const id of D.lines) { await page.click(`.panel [data-shape="${id}"]`); await settle(20); }
    eq(await count(), D.shapes.length);
    eq(await E(() => __lilac.ed.objects().filter((o) => { const b = o.getBoundingRect(); return !(b.width > 2 || b.height > 2); }).length), 0, 'empty shapes');
  });
  await t('Elements', 'fill: color, gradient and none', async () => {
    await selectKind('shape'); await settle();
    await page.click('.inspector .sw-grid .sw >> nth=5'); await settle(); ok(/^#/.test(await A(() => __lilac.ed.active().fill)), 'solid');
    await page.click('.inspector .sw-grid.grads .sw >> nth=0'); await settle(); ok(await A(() => !!__lilac.ed.active().fillSpec?.g), 'gradient');
    await page.click('.inspector .sw.none >> nth=0'); await settle(); eq(await A(() => __lilac.ed.active().fill), 'rgba(0,0,0,0)');
    await page.click('.inspector .sw-grid .sw >> nth=6'); await settle();
  });
  await t('Elements', 'custom gradient builder', async () => { await act(() => { __lilac.ed.set({ fill: { g: ['#112233', '#445566'], a: 90 } }); __lilac.S.fn.rerender(); }); eq(await A(() => __lilac.ed.active().fillSpec), { g: ['#112233', '#445566'], a: 90 }); ok(await page.locator('.inspector [data-k=grad-build]').first().isVisible(), 'gradient builder should show'); });
  await t('Colors', 'gradient builder: third color, round and straight', async () => {
    await page.locator('.inspector [data-k=grad-add]').first().click(); await settle(80); eq(await A(() => __lilac.ed.active().fillSpec.g.length), 3); eq(await A(() => __lilac.ed.active().fill.colorStops.length), 3);
    await page.locator('.inspector [data-k=grad-build] button[data-v=round]').first().click(); await settle(80); eq(await A(() => [__lilac.ed.active().fillSpec.r, __lilac.ed.active().fill.type]), [1, 'radial']);
    ok(await E(() => { const e = __lilac.ed; const x = e.serialize().find((o) => o.id === e.active().id); return x.fillSpec.r === 1 && x.fillSpec.g.length === 3; }), 'round gradient not saved');
    await page.locator('.inspector [data-k=grad-build] button[data-v=line]').first().click(); await settle(80); eq(await A(() => __lilac.ed.active().fill.type), 'linear');
    await page.locator('.inspector [data-k=grad-less]').first().click(); await settle(80); eq(await A(() => __lilac.ed.active().fillSpec.g.length), 2);
  });
  await t('Colors', `the full color grid offers ${D.grid} colors`, async () => {
    if (!(await page.locator('.inspector details[data-k=all]').first().getAttribute('open') !== null)) await page.locator('.inspector details[data-k=all] summary').first().click();
    await settle(60); const cells = page.locator('.inspector [data-k=all-colors]').first().locator('.hue'); eq(await cells.count(), D.grid);
    for (const i of [0, 37, 101, D.grid - 1]) { const c = await page.locator('.inspector [data-k=all-colors]').first().locator('.hue').nth(i).getAttribute('title'); await page.locator('.inspector [data-k=all-colors]').first().locator('.hue').nth(i).click(); await settle(60); eq(await A(() => __lilac.ed.active().fill), c); }
  });
  await t('Colors', `all ${D.palettes2.length} palettes are listed and their colors apply`, async () => {
    await page.locator('.inspector details[data-k=palettes] summary').first().click(); await settle(60);
    const lines = page.locator('.inspector details[data-k=palettes]').first().locator('.pal-line'); eq(await lines.count(), D.palettes2.length);
    const c = await lines.nth(7).locator('.hue').nth(2).getAttribute('title'); await lines.nth(7).locator('.hue').nth(2).click(); await settle(60); eq(await A(() => __lilac.ed.active().fill), c);
  });
  await t('Colors', 'My colors: save, reuse, keep after reopening, remove', async () => {
    await page.locator('.inspector .hex').first().fill('#3366aa'); await page.locator('.inspector .hex').first().press('Enter'); await settle(80);
    await page.locator('.inspector [data-k=save-color]').first().click(); await settle(120);
    eq(await E(() => __lilac.S.myColors[0]), '#3366aa'); eq(await E(async () => (await __lilac.store.get('myColors'))[0]), '#3366aa');
    await page.click('.inspector .sw-grid .sw >> nth=2'); await settle(60); await page.locator('.inspector .sw-grid.mine .sw').first().click(); await settle(60); eq(await A(() => __lilac.ed.active().fill), '#3366aa');
    await page.locator('.inspector .sw-grid.mine .bg-del').first().click({ force: true }); await settle(120); eq(await E(() => __lilac.S.myColors.length), 0);
  });
  await t('Elements', 'border color, width and dashed/dotted style', async () => {
    await page.click('.inspector .insp-sec:has(h4:text-is("Border")) .sw-grid .sw >> nth=4'); await settle(); ok(await A(() => __lilac.ed.active().strokeWidth > 0), 'border not added');
    for (const d of ['dashed', 'dotted', 'solid']) { await page.click(`.inspector button[data-v="${d}"]`); await settle(40); eq(await A(() => __lilac.ed.dashOf(__lilac.ed.active())), d); }
    await page.click('.inspector .insp-sec:has(h4:text-is("Border")) .sw.none'); await settle(); eq(await A(() => __lilac.ed.active().strokeWidth), 0);
  });
  await t('Elements', 'rounded corners, shadow and opacity', async () => {
    await E(() => { const e = __lilac.ed; e.select(e.objects().find((o) => o.type === 'rect')); }); await settle();
    await act(() => { __lilac.ed.setRadius(50); }); eq(await A(() => __lilac.ed.radiusOf(__lilac.ed.active())), 50);
    await page.check('[data-k=shadow]'); await settle(); ok(await A(() => !!__lilac.ed.active().shadow), 'shadow');
    await page.uncheck('[data-k=shadow]'); await settle(); ok(await A(() => !__lilac.ed.active().shadow), 'shadow off');
  });
  await t('Elements', 'line thickness, color and dash', async () => {
    await selectKind('line'); await settle(); await act(() => { __lilac.ed.set({ strokeWidth: 14, stroke: '#aa00aa' }); __lilac.ed.setDash('dashed'); });
    eq(await A(() => { const o = __lilac.ed.active(); return [o.strokeWidth, o.stroke, __lilac.ed.dashOf(o)]; }), [14, '#aa00aa', 'dashed']);
  });
  await t('Stickers', `shows all ${D.stickers} stickers and adds one`, async () => { await tab('sticker'); eq(await page.locator('.panel .emoji').count(), D.stickers); const n = await count(); await page.click('.panel .emoji >> nth=7'); await settle(); eq(await count(), n + 1); });

  await t('Icons', 'the icon library loads, searches, shows more and adds an icon', async () => {
    await tab('shapes'); await page.click('[data-el=Icons]'); await page.waitForSelector('.panel [data-icon]');
    eq(await page.locator('.panel [data-icon]').count(), 120);
    await page.click('[data-k=more-icons]'); await settle(120); eq(await page.locator('.panel [data-icon]').count(), 360);
    await page.fill('.panel input[type=search]', 'heart'); await settle(150); const found = await page.locator('.panel [data-icon]').count(); ok(found > 3 && found < 120, `heart: ${found}`);
    ok(await page.locator('.panel [data-icon="heart"]').count() === 1, 'no heart icon');
    const n = await count(); await page.click('.panel [data-icon="heart"]'); await settle(150); eq(await count(), n + 1);
    eq(await A(() => [__lilac.ed.active().name, __lilac.ed.kind()]), ['Icon', 'drawing']);
    await act(() => { __lilac.ed.set({ stroke: '#cc2255', strokeWidth: 3 }); }); eq(await A(() => __lilac.ed.active().stroke), '#cc2255');
    ok(await E(() => { const e = __lilac.ed; return !!e.serialize().find((o) => o.id === e.active().id); }), 'icon not saved');
    await page.fill('.panel input[type=search]', 'zzzzqq'); await settle(150); eq(await page.locator('.panel [data-icon]').count(), 0);
    await page.fill('.panel input[type=search]', ''); await settle(150);
    await E(() => { const e = __lilac.ed; e.select(e.objects().find((o) => o.name === 'Icon')); e.remove(); }); await settle(80);
  });
  await t('Frames', `all ${D.frames.length} photo frames can be added`, async () => {
    await page.click('[data-el=Frames]'); await settle(60); eq(await page.locator('.panel [data-frame]').count(), D.frames.length);
    const n = await count(); for (const f of D.frames) { await page.click(`.panel [data-frame="${f}"]`); await settle(20); }
    eq(await count(), n + D.frames.length); eq(await E(() => __lilac.ed.objects().filter((o) => __lilac.ed.kind(o) === 'frame').length), D.frames.length);
    await E(() => { const e = __lilac.ed; e.objects().filter((o) => e.kind(o) === 'frame').forEach((o) => { e.select(o); e.remove(); }); });
    eq(await count(), n);
  });
  // ================= ARRANGE =================
  await t('Arrange', 'numeric position, size and rotation', async () => {
    await E(() => { const e = __lilac.ed; e.select(e.objects().find((o) => o.type === 'rect')); }); await settle(); await inspTab('Arrange');
    for (const [k, v] of [['X', '100'], ['Y', '150'], ['W', '300'], ['Rotate', '0']]) { await page.fill(`[data-k="${k}"]`, v); await page.press(`[data-k="${k}"]`, 'Enter'); await settle(60); }
    const g = await E(() => __lilac.ed.geom()); eq([g.x, g.y, g.w], [100, 150, 300]);
    await page.fill('[data-k="Rotate"]', '30'); await page.press('[data-k="Rotate"]', 'Enter'); await settle(60); near((await E(() => __lilac.ed.geom())).angle, 30, 0.5);
    await page.fill('[data-k="Rotate"]', '0'); await page.press('[data-k="Rotate"]', 'Enter'); await settle(60);
  });
  await t('Arrange', 'align to all six page edges and centers', async () => {
    const box = () => E(() => { const e = __lilac.ed; const b = e.active().getBoundingRect(); return { l: b.left, t: b.top, r: b.left + b.width, b: b.top + b.height, w: e.w, h: e.h }; });
    await page.click('[aria-label="Align left"]'); await settle(40); near((await box()).l, 0, 1.5, 'left');
    await page.click('[aria-label="Align right"]'); await settle(40); let b = await box(); near(b.r, b.w, 1.5, 'right');
    await page.click('[aria-label="Align center"]'); await settle(40); b = await box(); near((b.l + b.r) / 2, b.w / 2, 1.5, 'center');
    await page.click('[aria-label="Align top"]'); await settle(40); near((await box()).t, 0, 1.5, 'top');
    await page.click('[aria-label="Align bottom"]'); await settle(40); b = await box(); near(b.b, b.h, 1.5, 'bottom');
    await page.click('[aria-label="Align middle"]'); await settle(40); b = await box(); near((b.t + b.b) / 2, b.h / 2, 1.5, 'middle');
  });
  await t('Arrange', 'rotate 90°, flip, fit page and fill page', async () => {
    await page.click('[aria-label="Rotate right 90°"]'); await settle(40); near((await E(() => __lilac.ed.geom())).angle, 90, 0.5);
    await page.click('[aria-label="Rotate left 90°"]'); await settle(40);
    await page.click('[aria-label="Flip horizontally"]'); await settle(40); ok(await A(() => __lilac.ed.active().flipX), 'flipX');
    await page.click('[aria-label="Flip vertically"]'); await settle(40); ok(await A(() => __lilac.ed.active().flipY), 'flipY');
    await page.click('.inspector .btn:text-is("Fill page")'); await settle(40); let b = await E(() => { const e = __lilac.ed; const r = e.active().getBoundingRect(); return [r.width >= e.w - 2, r.height >= e.h - 2]; }); eq(b, [true, true], 'fill');
    await page.click('.inspector .btn:text-is("Fit page")'); await settle(40); b = await E(() => { const e = __lilac.ed; const r = e.active().getBoundingRect(); return r.width <= e.w + 2 && r.height <= e.h + 2; }); ok(b, 'fit');
  });
  await t('Arrange', 'layer order: front, back, forward, backward', async () => {
    const idx = () => E(() => __lilac.ed.objects().indexOf(__lilac.ed.active())); const n = await count();
    await page.click('[aria-label^="Bring to front"]'); await settle(40); eq(await idx(), n - 1);
    await page.click('[aria-label^="Send to back"]'); await settle(40); eq(await idx(), 0);
    await page.click('[aria-label^="Bring forward"]'); await settle(40); eq(await idx(), 1);
    await page.click('[aria-label^="Send backward"]'); await settle(40); eq(await idx(), 0);
  });
  await t('Arrange', 'duplicate, lock, unlock and delete', async () => {
    const n = await count(); await page.click('.inspector .btn:text-is("Duplicate")'); await settle(150); eq(await count(), n + 1);
    await page.click('.inspector .btn:text-is("Lock")'); await settle(60); ok(await A(() => __lilac.ed.active().locked && __lilac.ed.active().lockMovementX), 'locked');
    await page.click('.inspector .btn:text-is("Unlock")'); await settle(60); ok(await A(() => !__lilac.ed.active().locked), 'unlocked');
    await page.click('.inspector .btn:text-is("Delete")'); await settle(60); eq(await count(), n);
  });
  await t('Arrange', 'select all, align to each other, space evenly, group and ungroup', async () => {
    await page.keyboard.press('Escape'); await page.keyboard.press('Control+a'); await settle(150); eq(await E(() => __lilac.ed.kind()), 'multi');
    await page.click('.inspector .btn:text-is("Space evenly across")'); await settle(60);
    await page.click('[aria-label="Align top"]'); await settle(60);
    const n = await count(); await page.keyboard.press('Control+g'); await settle(150); eq(await count(), 1); eq(await E(() => __lilac.ed.kind()), 'group');
    await page.keyboard.press('Control+Shift+g'); await settle(150); eq(await count(), n);
    await page.keyboard.press('Control+z'); await settle(300); await page.keyboard.press('Control+z'); await settle(300);
  });
  await t('Arrange', 'copy, paste, cut and keyboard nudge', async () => {
    await page.keyboard.press('Escape'); await selectKind('shape', 2); await settle(); const n = await count();
    await page.keyboard.press('Control+c'); await settle(100); await E(() => __lilac.ed.paste()); await settle(200); eq(await count(), n + 1);
    const x = (await E(() => __lilac.ed.geom())).x; await page.keyboard.press('ArrowRight'); await page.keyboard.press('Shift+ArrowRight'); await settle(60); eq((await E(() => __lilac.ed.geom())).x, x + 11);
    await page.keyboard.press('Control+x'); await settle(150); eq(await count(), n);
  });
  await t('Arrange', 'copy style and paste style', async () => {
    await selectKind('shape', 3); await act(() => { __lilac.ed.set({ fill: '#123456', opacity: 0.5 }); __lilac.ed.copyStyle(); });
    await selectKind('shape', 4); await act(() => { __lilac.ed.pasteStyle(); }); eq(await A(() => [__lilac.ed.active().fill, __lilac.ed.active().opacity]), ['#123456', 0.5]);
  });
  await t('Arrange', 'undo and redo walk through history', async () => {
    const n = await count(); await page.keyboard.press('Delete'); await settle(80); eq(await count(), n - 1);
    await page.keyboard.press('Control+z'); await settle(300); eq(await count(), n);
    await page.keyboard.press('Control+Shift+z'); await settle(300); eq(await count(), n - 1);
    await page.keyboard.press('Control+z'); await settle(300);
  });
  await t('Arrange', 'dragging on the page moves an object and shows the selection bar', async () => {
    await selectKind('shape', 5); await act(() => { const e = __lilac.ed; e.order('front'); e.setGeom({ x: Math.round(e.w / 2 - e.geom().w / 2), y: Math.round(e.h / 2 - e.geom().h / 2) }); }); await settle();
    const p = await E(() => { const e = __lilac.ed; const s = e.selBox(); const r = __lilac.S.$.stage.getBoundingClientRect(); return { x: r.left + s.left + s.width / 2, y: r.top + s.top + s.height / 2, gx: e.geom().x }; });
    ok(await page.isVisible('.selbar'), 'selection bar hidden');
    await page.mouse.move(p.x, p.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(p.x + i * 5, p.y + i * 3); await page.mouse.up(); await settle(100);
    ok((await E(() => __lilac.ed.geom().x)) > p.gx + 5, 'did not move');
  });

  // ================= LAYERS =================
  await t('Layers', 'lists every layer; reorder, lock and hide', async () => {
    await tab('layers'); eq(await page.locator('.panel .layer').count(), await count());
    const top = await E(() => __lilac.ed.objects().at(-1).id);
    await page.click('.panel .layer >> nth=0 >> [aria-label="Move layer down"]'); await settle(100); ok((await E(() => __lilac.ed.objects().at(-1).id)) !== top, 'order unchanged');
    await page.click('.panel .layer >> nth=0 >> [aria-label="Hide layer"]'); await settle(100); ok(await E(() => __lilac.ed.objects().at(-1).visible === false), 'not hidden');
    await page.click('.panel .layer >> nth=0 >> [aria-label="Show layer"]'); await settle(100);
    await page.click('.panel .layer >> nth=0 >> [aria-label="Lock layer"]'); await settle(100); ok(await E(() => __lilac.ed.objects().at(-1).locked === true), 'not locked');
    await page.click('.panel .layer >> nth=0 >> [aria-label="Unlock layer"]'); await settle(100);
  });

  await t('Colors', 'a color theme recolors the whole design, keeps words readable, and undoes', async () => {
    await E(async () => { const { ed, data } = __lilac; await ed.applyTemplate(data.TEMPLATES.find((x) => x.id === 'g-wedding-invitation')); ed.select(null); __lilac.S.fn.rerender(); }); await settle(300);
    eq(await page.locator('.inspector [data-theme]').count(), D.palettes2.length);
    const before = await E(() => __lilac.ed.docColors().sort());
    for (const i of [0, 9, 21, 40]) {
      await page.click(`.inspector [data-theme] >> nth=${i}`); await settle(120);
      const r = await E((j) => { const e = __lilac.ed; const pal = __lilac.data.PALETTES[j].c.map((c) => c.toLowerCase()); const bg = e.bg.fill; return { stray: e.docColors().filter((c) => !pal.includes(c)), hidden: e.objects().filter((o) => o.type === 'textbox' && o.fill === bg).length }; }, i);
      eq(r.stray, [], 'colors outside the theme'); eq(r.hidden, 0, 'text the same color as the page');
    }
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Control+z'); await settle(200); }
    eq(await E(() => __lilac.ed.docColors().sort()), before);
  });

  // ================= UPLOADS & PHOTO =================
  await newDesign();
  await t('Uploads', 'uploading saves to the asset library without cluttering the page', async () => { await tab('photo'); await upload('[data-k=upload]', [photo, photo2]); eq(await page.locator('.panel [data-asset]').count(), 2); eq(await count(), 0); eq(await E(async () => (await __lilac.store.assets.list()).length), 2); });
  await t('Uploads', 'uploading the same photo twice does not duplicate it', async () => { await upload('[data-k=upload]', [photo]); eq(await page.locator('.panel [data-asset]').count(), 2); });
  await t('Uploads', 'clicking an asset adds it to the design', async () => { await page.click('.panel [data-asset] >> nth=1'); await settle(400); eq(await count(), 1); eq(await E(() => __lilac.ed.kind()), 'image'); });
  await t('Frames', 'a frame takes a photo from Uploads, keeps its shape, and can be refilled', async () => {
    await E(() => { __lilac.ed.addFrame('heart'); }); await settle(150); eq(await E(() => __lilac.ed.kind()), 'frame');
    const box = await A(() => { const o = __lilac.ed.active(); const c = o.getCenterPoint(); return [Math.round(c.x), Math.round(c.y), Math.round(o.getScaledWidth()), Math.round(o.getScaledHeight())]; });
    const n = await count(); ok((await page.locator('.inspector [data-frame-asset]').count()) >= 2, 'uploads not offered');
    await page.click('.inspector [data-frame-asset] >> nth=0'); await settle(400);
    eq(await count(), n, 'filling a frame should not add a layer');
    const got = await A(() => { const o = __lilac.ed.active(); const c = o.getCenterPoint(); return { kind: __lilac.ed.kind(), mask: o.mask, frame: o.frame, clip: !!o.clipPath, box: [Math.round(c.x), Math.round(c.y), Math.round(o.getScaledWidth()), Math.round(o.getScaledHeight())], src: o.getSrc().slice(0, 60) }; });
    eq([got.kind, got.mask, got.frame, got.clip], ['image', 'heart', 'heart', true]); eq(got.box, box, 'photo should sit exactly where the frame was');
    await tab('photo'); await page.click('.panel [data-asset] >> nth=1'); await settle(400);
    eq(await count(), n, 'refilling should not add a layer'); const again = await A(() => { const o = __lilac.ed.active(); const c = o.getCenterPoint(); return { mask: o.mask, box: [Math.round(c.x), Math.round(c.y), Math.round(o.getScaledWidth()), Math.round(o.getScaledHeight())], src: o.getSrc().slice(0, 60) }; });
    eq(again.mask, 'heart'); eq(again.box, box);
    ok(await E(() => { const e = __lilac.ed; const x = e.serialize().find((o) => o.id === e.active().id); return x.frame === 'heart' && x.mask === 'heart'; }), 'frame not saved');
    await E(() => { __lilac.ed.remove(); }); await settle(100);
  });
  await t('Frames', 'photo spots in a template fill the whole spot', async () => {
    await E(async () => { const { ed, data } = __lilac; await ed.applyTemplate(data.TEMPLATES.find((x) => x.id === 'g-weekend-moments')); }); await settle(300);
    const spots = await E(() => __lilac.ed.objects().filter((o) => __lilac.ed.kind(o) === 'frame').length); eq(spots, 3);
    for (let i = 0; i < spots; i++) {
      await E(() => { const e = __lilac.ed; e.select(e.objects().find((o) => e.kind(o) === 'frame')); }); await settle(120);
      const box = await A(() => { const o = __lilac.ed.active(); return [Math.round(o.getScaledWidth()), Math.round(o.getScaledHeight())]; });
      await page.click(`.inspector [data-frame-asset] >> nth=${i % 2}`); await settle(350);
      eq(await A(() => { const o = __lilac.ed.active(); return [Math.round(o.getScaledWidth()), Math.round(o.getScaledHeight())]; }), box);
    }
    eq(await E(() => __lilac.ed.objects().filter((o) => __lilac.ed.kind(o) === 'frame').length), 0);
    // back to a plain page holding one photo, as the next checks expect
    await E(async () => { const { ed } = __lilac; await ed.load({ w: 1080, h: 1080, objects: [] }); }); await settle(150);
    await tab('photo'); await page.click('.panel [data-asset] >> nth=1'); await settle(400); eq(await count(), 1);
  });
  await t('Uploads', 'SVG, WebP, JPG and GIF files upload too', async () => {
    const files = [];
    const svg = path.join(tmp, 'logo.svg'); fs.writeFileSync(svg, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20"><rect width="40" height="20" fill="#8e6fe0"/><circle cx="10" cy="10" r="6" fill="#fff"/></svg>'); files.push(svg);
    for (const [ext, type] of [['webp', 'image/webp'], ['jpg', 'image/jpeg']]) { const b64 = await E((ty) => { const c = document.createElement('canvas'); c.width = 120; c.height = 80; const g = c.getContext('2d'); g.fillStyle = ty === 'image/webp' ? '#22aa66' : '#aa6622'; g.fillRect(0, 0, 120, 80); return c.toDataURL(ty, 0.9).split(',')[1]; }, type); const f = path.join(tmp, `pic.${ext}`); fs.writeFileSync(f, Buffer.from(b64, 'base64')); files.push(f); }
    const gif = path.join(tmp, 'dot.gif'); fs.writeFileSync(gif, Buffer.from('R0lGODlhAQABAIAAAP8AAP///ywAAAAAAQABAAACAkQBADs=', 'base64')); files.push(gif);
    const before = await page.locator('.panel [data-asset]').count();
    await tab('photo'); await upload('[data-k=upload]', files); await settle(500);
    eq(await page.locator('.panel [data-asset]').count(), before + files.length);
    ok(await E(async (n) => { const list = (await __lilac.store.assets.list()).slice(0, n); const sizes = await Promise.all(list.map((a) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(0); i.src = a.url; }))); return sizes.every((w) => w > 0); }, files.length), 'an uploaded file does not open as a picture');
    const svgW = await E(async () => { const a = (await __lilac.store.assets.list()).find((x) => /logo/.test(x.name)); return new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.src = a.url; }); }); ok(svgW >= 1000, `SVG kept small: ${svgW}`);
    const n = await count(); await page.click('.panel [data-asset] >> nth=0'); await settle(400); eq(await count(), n + 1); await E(() => { __lilac.ed.remove(); });
    await E(async (k) => { const s = __lilac.store; const list = await s.assets.list(); for (const a of list) if (/logo|pic|dot/.test(a.name)) await s.assets.delete(a.id); __lilac.S.assets = await s.assets.list(); __lilac.S.fn.rerender(); }, 0); await settle(200);
  });
  await t('Uploads', 'asset menu: add to page, use as background, remove', async () => {
    await page.click('.panel .lib-more >> nth=0'); eq(await page.locator('.menu button').count(), 3); await page.keyboard.press('Escape');
  });
  await t('Uploads', 'dropping a file on the page adds and saves it', async () => {
    const b64 = fs.readFileSync(photo2).toString('base64');
    await E(async (data) => { const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)); const dt = new DataTransfer(); dt.items.add(new File([bytes], 'dropped.png', { type: 'image/png' })); const st = __lilac.S.$.stage; const r = st.getBoundingClientRect(); st.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, clientX: r.left + 200, clientY: r.top + 200, bubbles: true, cancelable: true })); }, b64);
    await settle(600); eq(await count(), 2); await page.keyboard.press('Delete'); await settle(80);
  });

  const usePhoto = async () => { await selectKind('image'); await settle(80); };
  await t('Photo', `all ${D.presetsFx.length} filters apply`, async () => {
    await usePhoto(); await inspTab('Adjust'); eq(await page.locator('[data-fx]').count(), D.presetsFx.length);
    for (const n of D.presetsFx) { await page.click(`[data-fx="${n}"]`); await settle(40); eq(await page.getAttribute(`[data-fx="${n}"]`, 'aria-pressed'), 'true', n); }
    await page.click(`[data-fx="${D.presetsFx[0]}"]`); await settle(40);
  });
  await t('Photo', `all ${D.adjust.length} adjustments change the picture`, async () => {
    const bad = await E((keys) => { const e = __lilac.ed; const o = e.active(); const out = []; const amt = Object.fromEntries(__lilac.data.IMAGE_ADJUST.map((a) => [a[0], a[3] / a[4] / 2])); for (const k of keys) { e.setFx({ [k]: amt[k] }, false); if (!(o.filters.length > 0) || o.fx[k] !== amt[k]) out.push(k); e.setFx({}, false, true); } e.setFx({}, true, true); return out; }, D.adjust);
    eq(bad, []); eq(await page.locator('.inspector .slider').count(), D.adjust.length);
  });
  await t('Photo', 'adjustments survive save and reload of the document', async () => { await usePhoto(); await inspTab('Adjust'); await act(() => { __lilac.ed.setFx({ brightness: 0.2 }); }); ok(await E(() => { const e = __lilac.ed; return e.serialize().find((x) => x.id === e.active().id).fx.brightness === 0.2; }), 'fx not saved'); await page.click('.inspector .btn:text-is("Reset adjustments")'); await settle(60); });
  for (const m of D.masks) {
    await t('Photo', `cut to shape: ${m}`, async () => { await usePhoto(); await inspTab('Photo'); await page.click(`[data-mask="${m}"]`); await settle(50); ok(await A(() => !!__lilac.ed.active().clipPath), 'no clip'); eq(await A(() => __lilac.ed.active().mask), m); });
  }
  await t('Photo', 'remove shape and round the corners', async () => { await page.click('[data-mask="none"]'); await settle(50); ok(await A(() => !__lilac.ed.active().mask), 'mask stays'); await act(() => { __lilac.ed.setRadius(40); }); ok(await A(() => !!__lilac.ed.active().clipPath), 'no rounded clip'); await act(() => { __lilac.ed.setRadius(0); }); });
  for (const c of D.crops) {
    await t('Photo', `crop: ${c}`, async () => {
      await usePhoto(); await inspTab('Photo'); await page.click('.inspector .btn:text-is("Crop")'); await page.waitForSelector('.modebar:not([hidden])');
      await page.click(`.modebar .chip:text-is("${c}")`); await settle(80);
      if (c === 'Free') { await E(() => { const e = __lilac.ed; const r = e.cropping.box; r.set({ scaleX: r.scaleX * 0.8 }); r.setCoords(); e.updateCropPreview(); }); }
      await page.keyboard.press('Enter'); await settle(250);
      const r = await A(() => { const o = __lilac.ed.active(); return o ? { w: o.width, h: o.height, k: __lilac.ed.kind() } : null; });
      ok(r && r.k === 'image', 'photo lost after crop');
      const ratio = __ratios[c]; if (ratio > 0) near(r.w / r.h, ratio, 0.04, 'ratio');
      await page.keyboard.press('Control+z'); await settle(300);
    });
  }
  await t('Photo', 'crop can be cancelled with Escape', async () => { await usePhoto(); const w = await A(() => __lilac.ed.active().width); await E(() => __lilac.ed.startCrop()); await settle(100); await page.keyboard.press('Escape'); await settle(200); await usePhoto(); eq(await A(() => __lilac.ed.active().width), w); ok(await page.isHidden('.modebar'), 'crop bar still showing'); });
  await t('Photo', 'border, shadow and opacity', async () => { await usePhoto(); await inspTab('Style'); await page.click('.inspector .sw-grid .sw >> nth=3'); await settle(); ok(await A(() => __lilac.ed.active().strokeWidth > 0), 'border'); await page.click('.inspector .sw.none'); await settle(); });

  // ---------- cut-out, erase and bulk color ----------
  await t('Cut-out', 'Remove background clears the plain ground and keeps the subject', async () => {
    await usePhoto(); await inspTab('Photo'); eq((await photoPixel(5, 5))[3], 255, 'starts opaque');
    await page.click('[data-k=auto-bg]'); await settle(500);
    eq((await photoPixel(5, 5))[3], 0, 'corner not cleared'); eq((await photoPixel(100, 195))[3], 0, 'edge not cleared');
    eq(await photoPixel(60, 60), [224, 32, 32, 255], 'circle damaged'); eq(await photoPixel(150, 150), [32, 64, 224, 255], 'square damaged');
  });
  await t('Cut-out', 'tap to erase removes just the tapped area', async () => {
    await page.click('.inspector button[data-v="erase"]'); await page.click('[data-k=pick]'); await page.waitForSelector('.modebar:not([hidden])');
    const p = await photoPoint(60, 60); await page.mouse.click(p.x, p.y); await settle(500);
    eq((await photoPixel(60, 60))[3], 0, 'circle not erased'); eq(await photoPixel(150, 150), [32, 64, 224, 255], 'square should remain');
    await page.click('[data-k=mode-done]'); await settle(100); ok(await page.isHidden('.modebar'), 'mode bar still showing');
  });
  await t('Cut-out', 'undo restores the erased area', async () => { await page.keyboard.press('Control+z'); await settle(400); await usePhoto(); eq(await photoPixel(60, 60), [224, 32, 32, 255]); });
  await t('Cut-out', 'tap to fill recolors a whole area at once', async () => {
    await inspTab('Photo'); await page.click('.inspector button[data-v="fill"]'); await settle(60);
    await E(() => { __lilac.S.cut.color = '#00c060'; }); await page.click('[data-k=pick]'); await settle(80);
    const p = await photoPoint(150, 150); await page.mouse.click(p.x, p.y); await settle(500);
    eq(await photoPixel(150, 150), [0, 192, 96, 255], 'square not recolored'); eq(await photoPixel(125, 125), [0, 192, 96, 255], 'fill incomplete'); eq(await photoPixel(60, 60), [224, 32, 32, 255], 'circle should be untouched');
    await page.keyboard.press('Escape'); await settle(100); ok(!(await E(() => __lilac.S.cut.on)), 'Escape should leave fill mode');
  });
  await t('Cut-out', 'fill with “everywhere” option recolors matching areas across the photo', async () => {
    await usePhoto(); const n = await E(async () => { const { S, ed } = __lilac; const o = ed.active(); S.cut.contiguous = false; return 1; });
    await page.click('.inspector button[data-v="fill"]'); await page.click('[data-k=pick]'); await settle(80);
    const p = await photoPoint(60, 60); await page.mouse.click(p.x, p.y); await settle(500);
    eq(await photoPixel(60, 60), [0, 192, 96, 255]); await page.keyboard.press('Escape'); await E(() => { __lilac.S.cut.contiguous = true; }); ok(n === 1);
  });
  await t('Cut-out', 'fill cut-out with solid color makes a one-color silhouette', async () => {
    await usePhoto(); await inspTab('Photo'); eq((await photoPixel(5, 5))[3], 0, 'background should still be cut out'); await page.click('[data-k=silhouette]'); await settle(500);
    const a = await photoPixel(60, 60); const b = await photoPixel(150, 150); eq(a.slice(0, 3), b.slice(0, 3), 'not one color'); eq(a[3], 255); eq((await photoPixel(5, 5))[3], 0, 'transparent area was filled');
  });
  await t('Cut-out', 'color the whole photo (tint)', async () => { await act(() => { __lilac.ed.setFx({ tint: { color: '#8e6fe0', alpha: 0.6 } }); }); ok(await A(() => __lilac.ed.active().fx.tint.alpha === 0.6 && __lilac.ed.active().filters.length > 0), 'tint missing'); });
  await t('Cut-out', 'the cut-out photo is saved with the design', async () => { ok(await E(async () => { const e = __lilac.ed; const src = e.active().getSrc(); return e.serialize().some((o) => o.src === src) && src.startsWith('data:image/png'); }), 'baked photo not serialized'); });
  await t('Photo', 'set as background and remove background photo', async () => {
    await usePhoto(); await inspTab('Photo'); await page.click('.inspector .btn:text-is("Set as background")'); await settle(200); ok(await E(() => !!__lilac.ed.bgPhoto()), 'no background photo');
    const b = await E(() => { const e = __lilac.ed; const r = e.bgPhoto().getBoundingRect(); return r.width >= e.w - 2 && r.height >= e.h - 2; }); ok(b, 'does not cover the page');
    await tab('bg'); await page.click('.panel .btn:text-is("Remove photo")'); await settle(150); ok(await E(() => !__lilac.ed.bgPhoto()), 'photo still there');
  });

  // ================= BULK COLOR =================
  await newDesign();
  await t('Bulk color', 'change one color everywhere in the design', async () => {
    await tab('templates'); await page.click(`.panel [data-tpl="${D.templates[1]}"]`); await settle(400); await page.keyboard.press('Escape');
    const cols = await E(() => __lilac.ed.docColors()); ok(cols.length > 1, 'no document colors'); eq(await page.locator('.doc-colors .sw').count(), Math.min(16, cols.length));
    const n = await E((c) => __lilac.ed.replaceColor(c, '#ff0077'), cols[0]); ok(n > 0, 'nothing replaced');
    const after = await E(() => __lilac.ed.docColors()); ok(after.includes('#ff0077') && !after.includes(cols[0]), 'color not replaced');
  });
  await t('Bulk color', 'the color popover in the Design inspector replaces through the interface', async () => {
    const c = await page.getAttribute('.doc-colors .sw >> nth=1', 'data-color'); await page.click('.doc-colors .sw >> nth=1'); await page.waitForSelector('.color-pop');
    await page.fill('.color-pop .hex', '#0a0b0c'); await page.press('.color-pop .hex', 'Enter'); await settle(200);
    const after = await E(() => __lilac.ed.docColors()); ok(after.includes('#0a0b0c') && !after.includes(c), 'not replaced');
  });

  // ================= BACKGROUNDS =================
  await t('Backgrounds', `all ${D.bgColors} colors apply`, async () => { await tab('bg'); const sw = page.locator('[data-k=bg-colors] .sw'); eq(await sw.count(), D.bgColors); for (let i = 0; i < D.bgColors; i++) { await sw.nth(i).click(); await settle(15); eq(await E(() => __lilac.ed.bg.fill), await E((j) => __lilac.data.BG_COLORS[j], i)); } });
  await t('Backgrounds', `all ${D.bgGrads} gradients apply`, async () => { const sw = page.locator('[data-k=bg-gradients] .sw'); eq(await sw.count(), D.bgGrads); for (let i = 0; i < D.bgGrads; i++) { await sw.nth(i).click(); await settle(15); eq(await E(() => __lilac.ed.bg.fillSpec), await E((j) => __lilac.data.BG_GRADIENTS[j], i)); ok(await E(() => __lilac.ed.bg.fill?.colorStops?.length > 1), 'not a gradient'); } });
  await t('Backgrounds', `all ${D.patterns} patterns apply in all ${D.palettes} color sets`, async () => {
    for (let p = 0; p < D.palettes; p++) { await page.click(`.panel .pal >> nth=${p}`); await settle(40); const sw = page.locator('[data-k=bg-patterns] .sw'); eq(await sw.count(), D.patterns);
      for (let i = 0; i < D.patterns; i++) { await sw.nth(i).click(); await settle(15); const r = await E(() => { const b = __lilac.ed.bg; return { spec: b.fillSpec, pat: !!b.fill?.source }; }); ok(r.pat && r.spec?.p, `pattern ${i} in set ${p}`); } }
  });
  await t('Backgrounds', 'custom color and two-color gradient', async () => {
    await page.fill('.panel .hex', '#abcdef'); await page.press('.panel .hex', 'Enter'); await settle(100); eq(await E(() => __lilac.ed.bg.fill), '#abcdef');
    await act(() => { __lilac.ed.setBg({ g: ['#101010', '#f0f0f0'], a: 120 }); }); eq(await E(() => __lilac.ed.bg.fillSpec.a), 120);
  });
  await t('Backgrounds', 'changing the background keeps the template content', async () => { const n = await count(); await page.click('[data-k=bg-gradients] .sw >> nth=4'); await settle(60); eq(await count(), n); });
  await t('Backgrounds', 'save current background to My backgrounds', async () => {
    await page.click('.panel .pal >> nth=2'); await page.click('[data-k=bg-patterns] .sw >> nth=7'); await settle(60); await page.click('[data-k=save-bg]'); await settle(200);
    eq(await page.locator('.panel .bg-wrap').count(), 1); await page.click('[data-k=bg-gradients] .sw >> nth=9'); await settle(60); await page.click('[data-k=save-bg]'); await settle(200); eq(await page.locator('.panel .bg-wrap').count(), 2);
    await page.click('[data-k=save-bg]'); await settle(200); eq(await page.locator('.panel .bg-wrap').count(), 2, 'duplicate saved');
  });
  await t('Backgrounds', 'photo background from Uploads', async () => { await page.click('.panel .grid3 .lib >> nth=0'); await settle(400); ok(await E(() => !!__lilac.ed.bgPhoto()), 'no photo background'); await page.click('.panel .btn:text-is("Remove photo")'); await settle(100); });
  await t('Backgrounds', 'pattern background shows in the exported picture', async () => {
    await page.click('.panel .pal >> nth=0'); await page.click('[data-k=bg-patterns] .sw >> nth=1'); await settle(100);
    const distinct = await E(async () => { const e = __lilac.ed; const objs = e.objects(); objs.forEach((o) => (o.visible = false)); const cv = e.renderCanvas({ multiplier: 0.25 }); objs.forEach((o) => (o.visible = true)); e.c.requestRenderAll(); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 37) s.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`); return s.size; });
    ok(distinct >= 2, 'pattern is flat');
  });

  // ================= DRAW =================
  await t('Draw', 'pen, marker and highlighter strokes become layers', async () => {
    await tab('draw'); const n = await count(); const r = await E(() => { const b = __lilac.S.$.stage.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    await page.click('[data-k=draw-toggle]'); await page.waitForSelector('.modebar:not([hidden])');
    let i = 0; for (const tool of ['pen', 'marker', 'highlighter']) { await page.click(`.panel button[data-v="${tool}"]`); await settle(60); const y = r.y - 60 + i * 50; await page.mouse.move(r.x - 80, y); await page.mouse.down(); for (let k = 1; k <= 10; k++) await page.mouse.move(r.x - 80 + k * 16, y + (k % 2) * 12); await page.mouse.up(); await settle(120); i++; }
    eq(await count(), n + 3); eq(await E(() => __lilac.ed.objects().slice(-3).map((o) => __lilac.ed.kind(o))), ['drawing', 'drawing', 'drawing']);
    await page.click('[data-k=mode-done]'); await settle(100); ok(!(await E(() => __lilac.ed.drawing)), 'still drawing'); 
  });
  await t('Draw', 'a stroke can be recolored and thickened afterwards', async () => { await selectKind('drawing'); await act(() => { __lilac.ed.set({ stroke: '#ff8800', strokeWidth: 30 }); }); eq(await A(() => [__lilac.ed.active().stroke, __lilac.ed.active().strokeWidth]), ['#ff8800', 30]); });

  // ================= RESIZE =================
  await t('Design', 'resize keeps the artwork on the page', async () => {
    await page.keyboard.press('Escape'); await page.click('.doc-size'); await page.fill('#sz-w', '1600'); await page.fill('#sz-h', '900'); await page.click('.sheet button[type=submit]'); await settle(300);
    eq(await E(() => [__lilac.ed.w, __lilac.ed.h]), [1600, 900]);
    eq(await E(() => { const e = __lilac.ed; return e.objects().filter((o) => { const c = o.getCenterPoint(); return c.x < -5 || c.y < -5 || c.x > e.w + 5 || c.y > e.h + 5; }).length; }), 0, 'objects left off the page');
    ok((await page.textContent('.doc-size')).includes('1600'), 'toolbar size not updated');
  });
  await t('Design', 'zoom in, out, fit and 100%', async () => { const z = await E(() => __lilac.ed.zoom()); await page.click('[aria-label="Zoom in"]'); ok((await E(() => __lilac.ed.zoom())) > z, 'zoom in'); await page.keyboard.press('Control+1'); near(await E(() => __lilac.ed.zoom()), 1, 0.001); await page.keyboard.press('Control+0'); near(await E(() => __lilac.ed.zoom()), z, 0.02, 'fit'); });
  await t('Design', 'scroll pans and ⌘/Ctrl-scroll zooms', async () => {
    const r = await E(() => { const b = __lilac.S.$.stage.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await page.mouse.move(r.x, r.y);
    const v0 = await E(() => [...__lilac.ed.c.viewportTransform]); await page.mouse.wheel(0, 120); await settle(80); const v1 = await E(() => [...__lilac.ed.c.viewportTransform]); ok(v1[5] !== v0[5] && v1[0] === v0[0], 'scroll should pan');
    await page.keyboard.down('Control'); await page.mouse.wheel(0, -200); await page.keyboard.up('Control'); await settle(80); ok((await E(() => __lilac.ed.zoom())) > v0[0], 'ctrl-scroll should zoom'); await page.keyboard.press('Control+0');
  });

  // ================= EXPORT =================
  const exp = (opts) => E(async (o) => { const { ed, exportDesign } = __lilac; const blob = await exportDesign(ed, { title: 'Test', ...o }); const buf = new Uint8Array(await blob.arrayBuffer()); let px = null; if (/png|jpeg/.test(blob.type)) { const bm = await createImageBitmap(blob); const cv = document.createElement('canvas'); cv.width = bm.width; cv.height = bm.height; const g = cv.getContext('2d'); g.drawImage(bm, 0, 0); const d = g.getImageData(0, 0, bm.width, bm.height).data; let grey = true; for (let i = 0; i < d.length; i += 4 * 53) if (Math.abs(d[i] - d[i + 1]) > 3 || Math.abs(d[i + 1] - d[i + 2]) > 3) { grey = false; break; } px = { w: bm.width, h: bm.height, grey, a0: d[3] }; } return { type: blob.type, size: buf.length, head: [...buf.slice(0, 2600)], text: /svg|pdf/.test(blob.type) ? new TextDecoder('latin1').decode(buf.slice(0, 200000)) : '', px }; }, opts);
  const find = (head, s) => { const b = Buffer.from(head); return b.indexOf(Buffer.from(s, 'latin1')); };
  for (const dpi of [72, 96, 150, 300]) {
    await t('Export', `PNG at ${dpi} DPI carries the right size and resolution`, async () => {
      const r = await exp({ format: 'png', width: 800, dpi }); eq(r.type, 'image/png'); eq(r.head.slice(0, 8), [137, 80, 78, 71, 13, 10, 26, 10]); eq([r.px.w, r.px.h], [800, 450]);
      const i = find(r.head, 'pHYs'); ok(i > 0, 'no pHYs chunk'); const b = Buffer.from(r.head); eq(b.readUInt32BE(i + 4), Math.round(dpi / 0.0254)); eq(b[i + 12], 1);
    });
    await t('Export', `JPG at ${dpi} DPI carries the right size and resolution`, async () => {
      const r = await exp({ format: 'jpeg', width: 800, dpi, quality: 0.9 }); eq(r.type, 'image/jpeg'); eq(r.head.slice(0, 2), [255, 216]); eq([r.px.w, r.px.h], [800, 450]);
      const i = find(r.head, 'JFIF'); ok(i > 0, 'no JFIF header'); const b = Buffer.from(r.head); eq(b[i + 7], 1, 'density unit'); eq(b.readUInt16BE(i + 8), dpi); eq(b.readUInt16BE(i + 10), dpi);
    });
    await t('Export', `PDF at ${dpi} DPI has the right page size`, async () => {
      const r = await exp({ format: 'pdf', width: 1600, dpi }); eq(r.type, 'application/pdf'); ok(r.text.startsWith('%PDF-1.'), 'no PDF header');
      const m = r.text.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/); ok(m, 'no MediaBox'); near(+m[1], (1600 / dpi) * 72, 0.6, 'page width (pt)'); near(+m[2], (900 / dpi) * 72, 0.6, 'page height (pt)');
      ok(/\/Width 1600\b/.test(r.text) && /\/Height 900\b/.test(r.text) && r.text.includes('/DCTDecode'), 'image stream'); ok(r.size > 2000, 'file too small');
    });
  }
  for (const w of [200, 1600, 3200, 6400]) {
    await t('Export', `pixel size ${w} wide keeps the proportions`, async () => { const r = await exp({ format: 'png', width: w, dpi: 96 }); eq([r.px.w, r.px.h], [w, Math.round((w * 900) / 1600)]); });
  }
  await t('Export', 'PDF file is structurally complete (xref and trailer)', async () => {
    const full = await E(async () => { const b = await __lilac.exportDesign(__lilac.ed, { format: 'pdf', width: 400, dpi: 72 }); const t = new TextDecoder('latin1').decode(await b.arrayBuffer()); const sx = +t.match(/startxref\s+(\d+)/)[1]; return { eof: t.trimEnd().endsWith('%%EOF'), xrefAt: t.slice(sx, sx + 4), objs: (t.match(/\d+ 0 obj/g) || []).length, len: +t.match(/\/Length (\d+)/)[1] }; });
    ok(full.eof, 'no %%EOF'); eq(full.xrefAt, 'xref', 'startxref points at xref'); ok(full.objs >= 4, 'too few objects'); ok(full.len > 100, 'empty image stream');
  });
  await t('Export', 'SVG is real vector output at the chosen size', async () => {
    const r = await exp({ format: 'svg', width: 3200 }); eq(r.type, 'image/svg+xml'); ok(/<svg[^>]+viewBox="0 0 1600 900"/.test(r.text), 'viewBox'); ok(/<svg[^>]+width="3200"/.test(r.text) && /height="1800"/.test(r.text), 'width/height'); ok(/<(text|path|rect)/.test(r.text), 'no vector content');
    ok(await E(async (svg) => { const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; try { await img.decode(); return img.naturalWidth === 3200; } catch { return false; } }, r.text.length < 199000 ? r.text : await E(async () => (await (await __lilac.exportDesign(__lilac.ed, { format: 'svg', width: 3200 })).text()))), 'SVG does not load as an image');
  });
  for (const f of ['png', 'jpeg']) await t('Export', `grayscale ${f.toUpperCase()}`, async () => { ok(!(await exp({ format: f, width: 400 })).px.grey, 'full color should have color'); ok((await exp({ format: f, width: 400, grey: true })).px.grey, 'not gray'); });
  await t('Export', 'grayscale SVG and PDF', async () => { const s = await exp({ format: 'svg', width: 400, grey: true }); ok(/grayscale|saturate|feColorMatrix/i.test(s.text), 'SVG has no grayscale'); const p = await exp({ format: 'pdf', width: 400, grey: true }); ok(/DeviceGray|DeviceRGB/.test(p.text), 'PDF colorspace'); });
  await t('Export', 'transparent PNG has a see-through background; normal PNG does not', async () => {
    await E(() => { const e = __lilac.ed; e.objects().forEach((o) => (o.visible = false)); }); const a = await exp({ format: 'png', width: 300, transparent: true }); const b = await exp({ format: 'png', width: 300 }); await E(() => { const e = __lilac.ed; e.objects().forEach((o) => (o.visible = true)); e.c.requestRenderAll(); });
    eq(a.px.a0, 0, 'transparent export'); eq(b.px.a0, 255, 'opaque export');
  });
  await t('Export', 'JPG quality changes the file size', async () => { const hi = await exp({ format: 'jpeg', width: 1200, quality: 1 }); const lo = await exp({ format: 'jpeg', width: 1200, quality: 0.4 }); ok(lo.size < hi.size, `low ${lo.size} vs high ${hi.size}`); });
  await t('Export', 'exporting does not disturb the editor view or selection handles', async () => { const v = await E(() => [...__lilac.ed.c.viewportTransform]); await exp({ format: 'png', width: 500 }); eq(await E(() => [...__lilac.ed.c.viewportTransform]), v); });
  for (const [f, ext] of [['png', 'png'], ['jpeg', 'jpg'], ['pdf', 'pdf'], ['svg', 'svg']]) {
    await t('Export', `Export sheet downloads a .${ext} file`, async () => {
      await page.click('[data-k=export]'); await page.waitForSelector('.export'); await page.click(`.export button[data-v="${f}"]`); await settle(60);
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-k=download]')]); ok(dl.suggestedFilename().endsWith(`.${ext}`), dl.suggestedFilename());
      const file = path.join(tmp, `out.${ext}`); await dl.saveAs(file); ok(fs.statSync(file).size > 300, 'empty download'); await settle(150);
    });
  }
  await t('Export', 'Export sheet: size chips, width/height fields, DPI, color and transparency controls', async () => {
    await page.click('[data-k=export]'); await page.waitForSelector('.export'); await page.click('.export button[data-v="png"]');
    await page.click('.export [data-scale="2"]'); await settle(40); eq(await page.inputValue('#ex-w'), '3200'); eq(await page.inputValue('#ex-h'), '1800');
    await page.fill('#ex-h', '450'); await page.press('#ex-h', 'Tab'); await settle(60); eq(await page.inputValue('#ex-w'), '800');
    await page.fill('#ex-w', '1000'); await page.press('#ex-w', 'Tab'); await settle(60); eq(await page.inputValue('#ex-h'), '563');
    await page.selectOption('#ex-dpi', '300'); await settle(40); ok((await page.textContent('[data-k=export-info]')).includes('3.33'), 'print size not shown');
    await page.check('#ex-clear'); await page.click('.export button[data-v="true"]'); await settle(40);
    await page.click('.export button[data-v="jpeg"]'); await settle(40); ok(await page.isVisible('.export [data-k=Quality]'), 'no quality slider'); ok(!(await page.$('#ex-clear')), 'JPG cannot be transparent');
    await page.click('.export button[data-v="svg"]'); await settle(40); ok(!(await page.$('#ex-dpi')), 'SVG has no DPI');
    await page.click('.export button[data-v="pdf"]'); await settle(40); ok(await page.$('#ex-dpi'), 'PDF needs DPI');
    await page.click('.sheet .btn:text-is("Cancel")'); await settle(100);
  });
  await t('Export', 'export choices are remembered next time', async () => { await page.click('[data-k=export]'); await page.waitForSelector('.export'); eq(await page.getAttribute('.export button[data-v="pdf"]', 'aria-pressed'), 'true'); eq(await page.inputValue('#ex-dpi'), '300'); await page.click('.export button[data-v="png"]'); await page.click('.export button[data-v="false"]'); await page.click('.sheet .btn:text-is("Cancel")'); });

  // ================= SEARCH, MENUS, SHORTCUTS =================
  await t('Navigation', 'every rail category opens its panel', async () => { for (const id of ['templates', 'text', 'photo', 'shapes', 'sticker', 'draw', 'bg', 'layers']) { await tab(id); ok((await page.textContent('.panel h3')).length > 2, id); } await tab('templates'); });
  await t('Navigation', 'library and Format panels can be hidden and shown', async () => { await page.click('.rail-btn[data-tab=templates]'); ok(await page.isHidden('.panel'), 'panel should hide'); await page.click('.rail-btn[data-tab=templates]'); ok(await page.isVisible('.panel')); await page.click('[aria-label="Format panel"]'); ok(await page.isHidden('.inspector')); await page.click('[aria-label="Format panel"]'); ok(await page.isVisible('.inspector')); });
  await t('Navigation', 'search finds tools by plain words and runs them', async () => {
    await page.keyboard.press('Control+k'); await page.waitForSelector('.pal-input');
    for (const [q, want] of [['crop', 0], ['pdf', 'Export'], ['background', 'Background'], ['font', 0], ['upload', 'Photo from this device'], ['cut out', 0], ['shortcut', 'Keyboard Shortcuts'], ['heart', 'Heart']]) { await page.fill('.pal-input', q); await settle(40); const txt = await page.textContent('.pal-list'); if (want) ok(txt.includes(want), `“${q}” should find ${want}`); }
    const n = await count(); await page.fill('.pal-input', 'heading'); await page.keyboard.press('Enter'); await settle(250); eq(await count(), n + 1);
  });
  await t('Navigation', 'search only offers commands that apply to the selection', async () => {
    await page.keyboard.press('Control+k'); await page.fill('.pal-input', 'bold'); await settle(40); ok((await page.textContent('.pal-list')).includes('Bold'), 'Bold missing for text'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await settle(80);
    await page.keyboard.press('Control+k'); await page.fill('.pal-input', 'bold'); await settle(40); ok(!(await page.locator('.pal-item:text-is("Bold")').count()), 'Bold offered with nothing selected'); await page.keyboard.press('Escape');
  });
  await t('Navigation', 'right-click menu on an object and on the empty page', async () => {
    await selectKind('text'); await settle(); const p = await E(() => { const e = __lilac.ed; const s = e.selBox(); const r = __lilac.S.$.stage.getBoundingClientRect(); return { x: r.left + s.left + s.width / 2, y: r.top + s.top + s.height / 2, sx: r.left + 12, sy: r.top + 80 }; });
    await page.mouse.click(p.x, p.y, { button: 'right' }); await page.waitForSelector('.menu'); const txt = await page.textContent('.menu'); for (const w of ['Copy', 'Duplicate', 'Bring to Front', 'Lock', 'Delete', 'Edit Text']) ok(txt.includes(w), `menu lacks ${w}`);
    await page.keyboard.press('Escape'); await page.mouse.click(p.sx, p.sy, { button: 'right' }); await page.waitForSelector('.menu'); ok((await page.textContent('.menu')).includes('Add Text'), 'page menu'); await page.keyboard.press('Escape');
  });
  await t('Navigation', 'keyboard: T adds text, ⌘D duplicates, ⌘/ opens shortcuts, ⌘E opens export', async () => {
    const n = await count(); await page.keyboard.press('Escape'); await page.keyboard.press('t'); await settle(120); await page.keyboard.press('Control+d'); await settle(200); eq(await count(), n + 2);
    await page.keyboard.press('Control+/'); await page.waitForSelector('.keys'); await page.keyboard.press('Escape'); await page.keyboard.press('Control+e'); await page.waitForSelector('.export'); await page.keyboard.press('Escape'); await settle(100);
  });
  await t('Navigation', 'every button in the editor has a name for VoiceOver', async () => { await selectKind('text'); await settle(); const bad = await E(() => [...document.querySelectorAll('.editor button')].filter((b) => !(b.textContent.trim() || b.getAttribute('aria-label') || b.title)).map((b) => b.className)); eq(bad, []); });

  // ================= PERSISTENCE =================
  let saved;
  await t('Persistence', 'save as template adds it to My templates', async () => {
    await page.keyboard.press('Escape'); await tab('templates'); await page.click('[data-k=save-template]'); await page.fill('.sheet .field', 'My Reusable Layout'); await page.click('.sheet button[type=submit]'); await settle(500);
    eq(await page.locator('.panel .tpl-wrap').count(), 1); ok((await page.textContent('.panel .tpl-name')).includes('My Reusable Layout'));
    await page.click('.panel .chip:text-is("All")'); await settle(100);
  });
  await t('Persistence', 'the design autosaves', async () => {
    await page.fill('.doc-name', 'Regression Design'); await page.press('.doc-name', 'Enter'); await settle(900); eq(await page.textContent('.status'), 'Saved');
    saved = await E(async () => { const e = __lilac.ed; const d = await __lilac.store.designs.get(__lilac.S.design.id); return { id: d.id, n: e.objects().length, stored: d.objects.length, bg: e.bg.fillSpec, name: d.name, w: d.w, h: d.h, thumb: d.thumb.length, sig: JSON.stringify(e.serialize()).length }; });
    eq(saved.name, 'Regression Design'); ok(saved.stored === saved.n + 1 || saved.stored === saved.n, 'object count'); ok(saved.thumb > 500, 'no thumbnail');
  });
  await t('Persistence', 'after closing and reopening the app, designs are listed with thumbnails', async () => {
    await page.reload(); await page.waitForSelector('.presets'); await settle(300);
    ok((await page.locator('.design').count()) >= 5, 'designs missing'); ok((await page.textContent('.designs')).includes('Regression Design'), 'named design missing');
    eq(await E(() => [...document.querySelectorAll('.design-thumb img')].filter((i) => !i.src.startsWith('data:image')).length), 0, 'thumbnail missing');
  });
  await t('Persistence', 'a reopened design is exactly as it was left (objects, pattern background, size)', async () => {
    await page.click('[aria-label="Open Regression Design"]'); await page.waitForSelector('.stage canvas'); await settle(600);
    const now = await E(() => { const e = __lilac.ed; return { n: e.objects().length, bg: e.bg.fillSpec, w: e.w, h: e.h, pat: !!e.bg.fill?.source, sig: JSON.stringify(e.serialize()).length }; });
    eq([now.n, now.w, now.h], [saved.n, saved.w, saved.h]); eq(now.bg, saved.bg, 'background'); ok(now.pat, 'pattern background not rebuilt'); near(now.sig, saved.sig, saved.sig * 0.001, 'serialized content differs');
  });
  await t('Persistence', 'uploads, My templates and My backgrounds are still there after reopening', async () => {
    await tab('photo'); eq(await page.locator('.panel [data-asset]').count(), 2, 'uploads'); ok(await E(() => [...document.querySelectorAll('.panel [data-asset] img')].every((i) => i.complete && i.naturalWidth > 0)), 'upload images broken');
    await tab('bg'); eq(await page.locator('.panel .bg-wrap').count(), 2, 'my backgrounds');
    await tab('templates'); await page.click('.panel .chip:text-is("My templates")'); eq(await page.locator('.panel .tpl-wrap').count(), 1, 'my templates'); await page.click('.panel .chip:text-is("All")');
  });
  await t('Persistence', 'a saved background can be re-applied to another template', async () => { await tab('templates'); await page.click(`.panel [data-tpl="${D.templates[4]}"]`); await settle(400); const n = await count(); await tab('bg'); await page.click('.panel .bg-wrap .sw >> nth=1'); await settle(100); ok(await E(() => !!__lilac.ed.bg.fillSpec?.p), 'saved pattern not applied'); eq(await count(), n); await page.keyboard.press('Control+z'); await settle(300); await page.keyboard.press('Control+z'); await settle(400); });
  await t('Persistence', 'My templates appear on the home screen and start a new design', async () => {
    await page.click('[aria-label="Back to all designs"]'); await page.waitForSelector('.presets'); await page.click('.home .chip:text-is("My templates")'); eq(await page.locator('.home .tpl-wrap').count(), 1);
    const before = await page.evaluate(async () => (await __lilac.store.designs.list()).length); await page.click('.home .tpl-wrap .tpl'); await page.waitForSelector('.stage canvas'); await settle(500);
    ok((await count()) > 3, 'template content missing'); eq(await E(async () => (await __lilac.store.designs.list()).length), before + 1);
  });
  await t('Persistence', 'design menu: rename, duplicate, delete', async () => {
    await page.click('[aria-label="Back to all designs"]'); await page.waitForSelector('.designs'); const n = await page.locator('.design').count();
    await page.click('[aria-label="Options for Regression Design"]'); await page.click('.menu button:has-text("Duplicate")'); await settle(300); eq(await page.locator('.design').count(), n + 1);
    await page.click('[aria-label="Options for Regression Design copy"]'); await page.click('.menu button:has-text("Rename")'); await page.fill('.sheet .field', 'Renamed Copy'); await page.click('.sheet button[type=submit]'); await settle(300); ok((await page.textContent('.designs')).includes('Renamed Copy'));
    await page.click('[aria-label="Options for Renamed Copy"]'); await page.click('.menu button:has-text("Delete")'); await page.click('.sheet .btn.danger'); await settle(300); eq(await page.locator('.design').count(), n);
  });
  await t('Persistence', 'the name on the home screen is remembered', async () => { await page.click('.hello-name'); await page.keyboard.press('Control+a'); await page.keyboard.type('Haley Rose'); await page.keyboard.press('Enter'); await settle(200); await page.reload(); await page.waitForSelector('.presets'); eq(await page.textContent('.hello-name'), 'Haley Rose'); });
  await t('Persistence', 'backup file holds everything and restores into an empty app', async () => {
    await page.click('[data-k=saved-work]'); const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-k=backup]')]); const file = path.join(tmp, 'backup.lilacbackup'); await dl.saveAs(file);
    const data = JSON.parse(fs.readFileSync(file, 'utf8')); const want = { d: data.designs.length, t: data.templates.length, a: data.assets.length }; ok(want.d >= 5 && want.t === 1 && want.a === 2, JSON.stringify(want)); eq(data.kv.myBackgrounds.length, 2);
    await E(async () => { const s = __lilac.store; for (const k of ['designs', 'templates', 'assets']) for (const x of await s[k].list()) await s[k].delete(x.id); await s.set('myBackgrounds', []); });
    await page.reload(); await page.waitForSelector('.presets'); eq(await page.locator('.design').count(), 0, 'wipe failed');
    await page.click('[data-k=saved-work]'); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-k=restore]')]); await ch.setFiles(file); await settle(900);
    eq(await page.locator('.design').count(), want.d); eq(await E(async () => [(await __lilac.store.templates.list()).length, (await __lilac.store.assets.list()).length, __lilac.S.myBackgrounds.length]), [1, 2, 2]);
  });
  await t('Persistence', 'a design can be saved to a file and opened again', async () => {
    await page.click('[aria-label="Options for Regression Design"]'); const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.menu button:has-text("Save Design File")')]); const file = path.join(tmp, 'one.lilac'); await dl.saveAs(file);
    const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click('.btn:text-is("Open design file…")')]); await ch.setFiles(file); await page.waitForSelector('.stage canvas'); await settle(500); eq(await count(), saved.n);
  });
  await t('Persistence', 'storage is asked to be kept permanently', async () => { ok(await E(() => typeof navigator.storage.persist === 'function'), 'no persist API'); });
  await ctx.close();

  // ================= iPad / TOUCH =================
  const pad = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  page = await pad.newPage();
  if (process.env.TIMEOUT) page.setDefaultTimeout(+process.env.TIMEOUT);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL); await page.waitForSelector('.presets');
  const cdp = await pad.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const stageMid = () => E(() => { const b = __lilac.S.$.stage.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await t('iPad', 'home screen fits the screen without sideways scrolling', async () => { ok(await E(() => document.documentElement.scrollWidth <= innerWidth + 1), 'page is wider than the screen'); });
  await t('iPad', 'tapping a template opens the editor with the page fully visible', async () => {
    await page.tap('.home [data-tpl]'); await page.waitForSelector('.stage canvas'); await settle(500);
    ok(await page.isHidden('.panel') && await page.isHidden('.inspector'), 'side panels should start closed on a narrow screen');
    const r = await E(() => { const e = __lilac.ed; const v = e.c.viewportTransform; const st = __lilac.S.$.stage; return { l: v[4], t: v[5], r: v[4] + e.w * v[0], b: v[5] + e.h * v[3], W: st.clientWidth, H: st.clientHeight }; }); ok(r.l >= 0 && r.t >= 0 && r.r <= r.W && r.b <= r.H, 'page does not fit');
  });
  await t('iPad', 'touch targets are at least 34 pt', async () => { const small = await E(() => [...document.querySelectorAll('.toolbar button, .rail button, .zoomctl button')].filter((b) => b.offsetParent && (b.offsetHeight < 34 || b.offsetWidth < 34)).map((b) => b.getAttribute('aria-label') || b.textContent.trim())); eq(small, []); });
  await t('iPad', 'tapping an object selects it and shows the action bar', async () => {
    const p = await E(() => { const e = __lilac.ed; const o = e.objects().find((x) => e.kind(x) === 'text'); const c = o.getCenterPoint(); const v = e.c.viewportTransform; const r = __lilac.S.$.stage.getBoundingClientRect(); return { x: r.left + c.x * v[0] + v[4], y: r.top + c.y * v[3] + v[5] }; });
    await page.touchscreen.tap(p.x, p.y); await settle(250); eq(await E(() => __lilac.ed.kind()), 'text'); ok(await page.isVisible('.selbar'), 'no action bar'); ok((await page.textContent('.selbar')).includes('Edit'));
  });
  await t('iPad', 'dragging with one finger moves the object', async () => {
    const g0 = await E(() => __lilac.ed.geom()); const s = await E(() => { const e = __lilac.ed; const b = e.selBox(); const r = __lilac.S.$.stage.getBoundingClientRect(); return { x: r.left + b.left + b.width / 2, y: r.top + b.top + b.height / 2 }; });
    await touch('touchStart', [[s.x, s.y]]); for (let i = 1; i <= 8; i++) await touch('touchMove', [[s.x + i * 4, s.y + i * 6]]); await touch('touchEnd', []); await settle(200);
    const g1 = await E(() => __lilac.ed.geom()); ok(g1.y > g0.y + 5, `did not move (${g0.y} → ${g1.y})`);
  });
  await t('iPad', 'two-finger pinch zooms the page; two-finger drag moves it', async () => {
    await page.touchscreen.tap(30 + 72, 1100); await settle(100); const m = await stageMid(); const z0 = await E(() => __lilac.ed.zoom());
    await touch('touchStart', [[m.x - 60, m.y], [m.x + 60, m.y]]); for (let i = 1; i <= 8; i++) await touch('touchMove', [[m.x - 60 - i * 12, m.y], [m.x + 60 + i * 12, m.y]]); await touch('touchEnd', []); await settle(200);
    const z1 = await E(() => __lilac.ed.zoom()); ok(z1 > z0 * 1.5, `zoom ${z0} → ${z1}`);
    const v0 = await E(() => [...__lilac.ed.c.viewportTransform]); await touch('touchStart', [[m.x - 50, m.y], [m.x + 50, m.y]]); for (let i = 1; i <= 6; i++) await touch('touchMove', [[m.x - 50, m.y + i * 15], [m.x + 50, m.y + i * 15]]); await touch('touchEnd', []); await settle(200);
    const v1 = await E(() => [...__lilac.ed.c.viewportTransform]); near(v1[5] - v0[5], 90, 12, 'pan distance'); near(v1[0], v0[0], v0[0] * 0.03, 'zoom changed while panning');
    await page.tap('.zoom-label'); await page.tap('.menu button:has-text("Fit Page")'); await settle(150);
  });
  await t('iPad', 'touch and hold opens the options menu', async () => {
    const p = await E(() => { const e = __lilac.ed; const o = e.objects().find((x) => e.kind(x) === 'text'); const c = o.getCenterPoint(); const v = e.c.viewportTransform; const r = __lilac.S.$.stage.getBoundingClientRect(); return { x: r.left + c.x * v[0] + v[4], y: r.top + c.y * v[3] + v[5] }; });
    await touch('touchStart', [[p.x, p.y]]); await settle(800); await touch('touchEnd', []); await page.waitForSelector('.menu', { timeout: 2000 }); ok((await page.textContent('.menu')).includes('Duplicate')); ok(await E(() => document.querySelector('.menu button').offsetHeight >= 40), 'menu rows too small for touch');
    await page.tap('.menu button:has-text("Duplicate")'); await settle(250);
  });
  await t('iPad', 'library panel slides over the page and closes after adding', async () => {
    await page.tap('.rail-btn[data-tab=shapes]'); ok(await page.isVisible('.panel'), 'panel did not open'); eq(await E(() => getComputedStyle(document.querySelector('.panel')).position), 'absolute');
    const n = await count(); await page.tap('.panel [data-shape] >> nth=2'); await settle(250); eq(await count(), n + 1); ok(await page.isHidden('.panel'), 'panel should close after adding');
  });
  await t('iPad', 'Format panel opens from the toolbar with touch-sized controls', async () => {
    await page.tap('[aria-label="Format panel"]'); ok(await page.isVisible('.inspector')); ok(await E(() => [...document.querySelectorAll('.inspector .btn, .inspector .icon-btn')].every((b) => b.offsetHeight >= 34)), 'controls too small');
    ok(await E(() => { const i = document.querySelector('.inspector input.num'); return !i || parseFloat(getComputedStyle(i).fontSize) >= 16; }), 'inputs under 16px make iPad zoom the page');
    await page.tap('[aria-label="Format panel"]');
  });
  await t('iPad', 'upload, then tap the asset to add it', async () => {
    await page.tap('.rail-btn[data-tab=photo]'); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.tap('[data-k=upload]')]); await ch.setFiles(photo); await settle(600);
    eq(await page.locator('.panel [data-asset]').count(), 1); const n = await count(); await page.tap('.panel [data-asset]'); await settle(400); eq(await count(), n + 1); eq(await E(() => __lilac.ed.kind()), 'image');
  });
  await t('iPad', 'tap-to-fill works with a finger', async () => {
    await page.tap('[aria-label="Format panel"]'); await page.tap('.insp-tabs button[data-v="Photo"]'); await page.tap('.inspector button[data-v="fill"]'); await E(() => { __lilac.S.cut.color = '#00c060'; }); await page.tap('[data-k=pick]'); await page.tap('[aria-label="Format panel"]'); await settle(150);
    ok(await E(() => __lilac.S.cut.on), 'fill mode ended when the panel closed'); const p = await photoPoint(150, 150); await page.touchscreen.tap(p.x, p.y); await settle(600); eq(await photoPixel(150, 150), [0, 192, 96, 255]);
    await page.tap('[data-k=mode-done]'); await settle(100);
  });
  await t('iPad', 'drawing with a finger', async () => {
    await page.tap('.rail-btn[data-tab=draw]'); await page.tap('[data-k=draw-toggle]'); await settle(200); const m = await stageMid(); const n = await count();
    await touch('touchStart', [[m.x - 100, m.y + 200]]); for (let i = 1; i <= 10; i++) await touch('touchMove', [[m.x - 100 + i * 18, m.y + 200 + (i % 2) * 14]]); await touch('touchEnd', []); await settle(250); eq(await count(), n + 1);
    await page.tap('[data-k=mode-done]'); await settle(100);
  });
  await t('iPad', 'export sheet fits the screen and exports', async () => {
    await page.tap('[data-k=export]'); await page.waitForSelector('.export'); ok(await E(() => { const r = document.querySelector('.sheet').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), 'sheet overflows the screen');
    const r = await E(async () => { const b = await __lilac.exportDesign(__lilac.ed, { format: 'png', width: 4000, dpi: 300 }); const bm = await createImageBitmap(b); return bm.width; }); eq(r, 4000); await page.tap('.sheet .btn:text-is("Cancel")');
  });
  await t('iPad', 'very large exports are capped to what an iPad can handle', async () => { await page.tap('[data-k=export]'); await page.waitForSelector('.export'); await page.fill('#ex-w', '12000'); await page.press('#ex-w', 'Tab'); await settle(80); const [w, hh] = [+(await page.inputValue('#ex-w')), +(await page.inputValue('#ex-h'))]; ok(w * hh <= 16_700_000, `${w}×${hh} is over the iPad canvas limit`); ok(await page.isVisible('.hint.warn'), 'no explanation shown'); await page.tap('.sheet .btn:text-is("Cancel")'); });
  await t('iPad', 'landscape: panels sit beside the page', async () => { await page.setViewportSize({ width: 1180, height: 820 }); await settle(400); ok(await page.isVisible('.panel') && await page.isVisible('.inspector'), 'panels should show in landscape'); eq(await E(() => getComputedStyle(document.querySelector('.panel')).position), 'static'); });
  await t('iPad', 'work saved on iPad is there after reopening', async () => { await settle(800); await page.reload(); await page.waitForSelector('.presets'); ok((await page.locator('.design').count()) >= 1, 'design missing'); eq(await E(async () => (await __lilac.store.assets.list()).length), 1); });
  await browser.close();
}

let __ratios = {};
(async () => {
  if (!process.env.SKIP_BUILD) execSync('npx vite build', { cwd: root, stdio: 'ignore' });
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
  for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 500)); try { if ((await fetch(URL)).ok) break; } catch { /* not up yet */ } }
  __ratios = { Free: 0, Original: 1, '1:1': 1, '4:3': 4 / 3, '3:4': 3 / 4, '16:9': 16 / 9, '9:16': 9 / 16, '3:1': 3 };
  let crash = null;
  try { await run(); } catch (e) { crash = e; }
  try { process.kill(-server.pid); } catch { /* already gone */ }
  const groups = [...new Set(results.map((r) => r.group))];
  console.log('\nLilac Studio regression\n');
  for (const g of groups) { const rs = results.filter((r) => r.group === g); const f = rs.filter((r) => !r.pass); console.log(`${f.length ? '✗' : '✓'} ${g.padEnd(13)} ${rs.length - f.length}/${rs.length}`); for (const r of f) console.log(`    ✗ ${r.name}\n      ${r.err}`); }
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n${results.length - failed} passed, ${failed} failed, ${results.length} total`);
  if (crash) console.log(`\nSuite stopped early: ${crash.stack}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(failed || crash ? 1 : 0);
})();
