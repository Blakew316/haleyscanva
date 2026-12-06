// Shared state for the interface modules, plus the small preferences that persist.
import { store } from './store.js';

export const S = {
  ed: null, // the open Editor
  design: null, // { id, name, w, h }
  tab: 'templates',
  panelOpen: true,
  inspOpen: true,
  inspTab: {},
  userName: 'Haley',
  assets: [], // uploaded photos: { id, url, name, added }
  myTemplates: [], // templates she saved
  myBackgrounds: [], // backgrounds she saved
  recentColors: [],
  recentFonts: [],
  myColors: [], // colors she saved
  folds: {}, // which sections of the color chooser are open
  textStyle: null, // the font style new text is added in

  prefs: { export: { format: 'png', scale: 1, dpi: 96, quality: 92, transparent: false, grey: false }, tplCat: 'All', draw: { tool: 'pen', color: '#6a4bc4', size: 8 } },
  cut: { mode: 'erase', color: '#8e6fe0', tol: 18, contiguous: true, on: false },
  drawOn: false,
  $: {}, // editor DOM nodes
  fn: {}, // functions other modules register: inspector, panel, toolbar, …
};

export const narrow = () => innerWidth < 1000;

export const savePrefs = () => store.set('prefs', S.prefs).catch(() => {});

export function noteColor(c) {
  if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return;
  S.recentColors = [c.toLowerCase(), ...S.recentColors.filter((x) => x !== c.toLowerCase())].slice(0, 8);
  store.set('recentColors', S.recentColors).catch(() => {});
}

export function noteFont(label) {
  S.recentFonts = [label, ...S.recentFonts.filter((x) => x !== label)].slice(0, 6);
  store.set('recentFonts', S.recentFonts).catch(() => {});
}

export async function loadState() {
  const get = async (k, d) => { try { return (await store.get(k)) ?? d; } catch { return d; } };
  S.userName = await get('name', S.userName);
  S.recentColors = await get('recentColors', []);
  S.myBackgrounds = await get('myBackgrounds', []);
  S.recentFonts = await get('recentFonts', []);
  S.myColors = await get('myColors', []);
  const p = await get('prefs', {});
  S.prefs = { ...S.prefs, ...p, export: { ...S.prefs.export, ...(p.export || {}) }, draw: { ...S.prefs.draw, ...(p.draw || {}) } };
  try {
    S.assets = await store.assets.list();
    S.myTemplates = await store.templates.list();
    // Photos saved by the first version lived in one list; move them into the asset library.
    const old = await store.get('library');
    if (old?.length) {
      for (const [i, url] of old.entries()) await store.assets.put({ id: `old${i}`, url, name: 'Photo', added: Date.now() - i });
      await store.set('library', []);
      S.assets = await store.assets.list();
    }
  } catch (err) { console.error(err); }
}
