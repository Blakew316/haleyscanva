// Fonts: the ones bundled with the app (they load the first time each is used) and the ones on the device.
import './fonts.css';
import * as fabric from 'fabric';
import { WEB_FONT_GROUPS } from './fonts.gen.js';

export const WEB_FONTS = new Map(WEB_FONT_GROUPS.flatMap((g) => g.fonts).map((f) => [f.family, f]));
const first = (family) => String(family || '').split(',')[0].trim().replace(/^["']|["']$/g, '');
const loaded = new Map();

/** Resolves once a bundled font is ready to draw. Fonts on the device resolve at once. */
export function ensureFont(family, weight = '400', style = 'normal') {
  const name = first(family);
  if (!WEB_FONTS.has(name) || !document.fonts) return Promise.resolve(false);
  const w = weight === 'bold' ? '700' : weight === 'normal' ? '400' : String(weight);
  const key = `${name}|${w}|${style}`;
  if (!loaded.has(key)) {
    loaded.set(key, document.fonts.load(`${style} ${w} 32px "${name}"`).then(() => { fabric.cache.clearFontCache(name); return true; }, () => false));
  }
  return loaded.get(key);
}

/** Every font a list of saved objects or template items uses. */
export function fontsIn(items) {
  const out = [];
  const visit = (o) => {
    const family = o.fontFamily || o.font;
    if (family && (o.text !== undefined)) out.push(ensureFont(family, o.fontWeight || o.weight || '400', o.fontStyle || (o.italic ? 'italic' : 'normal')));
    (o.objects || o._objects || []).forEach(visit);
  };
  (items || []).forEach(visit);
  return Promise.all(out);
}

// Is a font that is supposed to be on the device really there? Compare its width with the fallbacks'.
let probe;
const seen = new Map();
export function onDevice(family) {
  const name = first(family);
  if (/^(system-ui|ui-|-apple)/.test(name)) return true;
  if (seen.has(name)) return seen.get(name);
  probe ||= document.createElement('canvas').getContext('2d');
  const text = 'mmmmmmmmlliWQ@gy0123';
  const width = (f) => { probe.font = `72px ${f}`; return probe.measureText(text).width; };
  const ok = ['monospace', 'serif', 'sans-serif'].some((base) => width(`"${name}", ${base}`) !== width(base));
  seen.set(name, ok);
  return ok;
}
