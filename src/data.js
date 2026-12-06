// Static content: canvas presets, fonts, palettes, shapes, stickers, templates.
import { GEN_TEMPLATES } from './templates.js';
import { WEB_FONT_GROUPS } from './fonts.gen.js';

export const PRESETS = [
  { id: 'ig-post', name: 'Instagram Post', w: 1080, h: 1080, group: 'Social' },
  { id: 'ig-story', name: 'Instagram Story', w: 1080, h: 1920, group: 'Social' },
  { id: 'ig-portrait', name: 'Instagram Portrait', w: 1080, h: 1350, group: 'Social' },
  { id: 'fb-post', name: 'Facebook Post', w: 1200, h: 630, group: 'Social' },
  { id: 'pin', name: 'Pinterest Pin', w: 1000, h: 1500, group: 'Social' },
  { id: 'yt-thumb', name: 'YouTube Thumbnail', w: 1280, h: 720, group: 'Social' },
  { id: 'tiktok', name: 'TikTok Cover', w: 1080, h: 1920, group: 'Social' },
  { id: 'profile', name: 'Profile Picture', w: 800, h: 800, group: 'Social' },
  { id: 'fb-cover', name: 'Facebook Cover', w: 1640, h: 924, group: 'Banners' },
  { id: 'yt-banner', name: 'YouTube Banner', w: 2560, h: 1440, group: 'Banners' },
  { id: 'shop-banner', name: 'Shop Banner', w: 1200, h: 300, group: 'Banners' },
  { id: 'web-banner', name: 'Web Banner', w: 1920, h: 600, group: 'Banners' },
  { id: 'etsy-cover', name: 'Etsy Cover', w: 3360, h: 840, group: 'Banners' },
  { id: 'li-banner', name: 'LinkedIn Banner', w: 1584, h: 396, group: 'Banners' },
  { id: 'email-header', name: 'Email Header', w: 1200, h: 400, group: 'Banners' },
  { id: 'flyer', name: 'Flyer (Letter)', w: 1275, h: 1650, group: 'Print' },
  { id: 'card', name: 'Card 5 × 7', w: 1500, h: 2100, group: 'Print' },
  { id: 'photo', name: 'Photo 4 × 6', w: 1800, h: 1200, group: 'Print' },
  { id: 'poster', name: 'Poster 18 × 24', w: 1800, h: 2400, group: 'Print' },
  { id: 'square-print', name: 'Square Print', w: 2400, h: 2400, group: 'Print' },
  { id: 'a4', name: 'A4 Page', w: 1240, h: 1754, group: 'Print' },
  { id: 'biz-card', name: 'Business Card', w: 1050, h: 600, group: 'Business' },
  { id: 'logo', name: 'Logo', w: 1000, h: 1000, group: 'Business' },
  { id: 'label', name: 'Round Label', w: 900, h: 900, group: 'Business' },
  { id: 'gift-tag', name: 'Gift Tag', w: 600, h: 1050, group: 'Business' },
  { id: 'menu', name: 'Menu', w: 1275, h: 2100, group: 'Business' },
  { id: 'voucher', name: 'Gift Voucher', w: 2100, h: 900, group: 'Business' },
  { id: 'wallpaper', name: 'Phone Wallpaper', w: 1290, h: 2796, group: 'Screens' },
  { id: 'desktop', name: 'Desktop Wallpaper', w: 2560, h: 1440, group: 'Screens' },
  { id: 'slide', name: 'Presentation', w: 1920, h: 1080, group: 'Screens' },
];
export const PRESET_GROUPS = ['All', 'Social', 'Banners', 'Print', 'Business', 'Screens'];


// Fonts on the device (shown only where they exist) and the ones bundled with the app.
const F = (label, family = label) => ({ label, family });
const SYSTEM_GROUPS = [
  { name: 'Sans Serif', fonts: [F('SF Pro', 'system-ui'), F('SF Rounded', 'ui-rounded, "SF Pro Rounded", system-ui'), F('Helvetica Neue'), F('Helvetica'), F('Avenir'), F('Avenir Next'), F('Avenir Next Condensed'), F('Futura'), F('Gill Sans'), F('Optima'), F('Arial'), F('Arial Rounded MT Bold'), F('Verdana'), F('Trebuchet MS'), F('Tahoma'), F('Geneva'), F('Lucida Grande'), F('DIN Alternate'), F('DIN Condensed'), F('Skia')] },
  { name: 'Serif', fonts: [F('New York', 'ui-serif, "New York", Georgia'), F('Didot'), F('Bodoni 72'), F('Bodoni 72 Smallcaps'), F('Baskerville'), F('Hoefler Text'), F('Palatino'), F('Georgia'), F('Times New Roman'), F('Big Caslon'), F('Cochin'), F('Charter'), F('Iowan Old Style'), F('Superclarendon'), F('Rockwell'), F('American Typewriter')] },
  { name: 'Display', fonts: [F('Copperplate'), F('Impact'), F('Phosphate'), F('Arial Black'), F('Papyrus'), F('Herculanum'), F('Luminari'), F('Trattatello'), F('Party LET'), F('Chalkboard SE'), F('Marker Felt'), F('Chalkduster')] },
  { name: 'Script', fonts: [F('Snell Roundhand'), F('Savoye LET'), F('Zapfino'), F('Apple Chancery'), F('Brush Script MT'), F('Bradley Hand'), F('Noteworthy'), F('SignPainter')] },
  { name: 'Monospaced', fonts: [F('SF Mono', 'ui-monospace, "SF Mono", Menlo'), F('Menlo'), F('Monaco'), F('Courier New'), F('Andale Mono'), F('PT Mono')] },
];
// Bradley Hand, Noteworthy and friends read as handwriting rather than formal script.
const HAND = ['Bradley Hand', 'Noteworthy', 'SignPainter', 'Chalkboard SE', 'Marker Felt', 'Chalkduster'];
export const FONT_GROUPS = ['Sans Serif', 'Serif', 'Display', 'Script', 'Handwriting', 'Monospaced'].map((name) => {
  const sys = SYSTEM_GROUPS.flatMap((g) => g.fonts.filter((f) => (HAND.includes(f.label) ? name === 'Handwriting' : g.name === name))).map((f) => ({ ...f, system: true }));
  const web = WEB_FONT_GROUPS.find((g) => g.name === name)?.fonts || [];
  return { name, fonts: [...sys, ...web].sort((a, b) => a.label.localeCompare(b.label)) };
});
export const FONTS = FONT_GROUPS.flatMap((g) => g.fonts);
export const WEIGHTS = [['100', 'Thin'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Heavy'], ['900', 'Black']];

export const SWATCHES = [
  '#ffffff', '#f6f1ff', '#e6dbfb', '#cdb9f5', '#a98ee8', '#8e6fe0', '#6a4bc4', '#3f2a7a',
  '#000000', '#fbd5e5', '#f6a5c0', '#ffd9b8', '#fff1b8', '#cdeccf', '#bfe3f7', '#2a2438',
];

export const GRADIENTS = [
  { g: ['#efe6ff', '#fbd5e5'], a: 30 }, { g: ['#cdb9f5', '#8e6fe0'], a: 45 }, { g: ['#e6dbfb', '#bfe3f7'], a: 60 }, { g: ['#f6a5c0', '#a98ee8'], a: 40 }, { g: ['#ffd9b8', '#f6a5c0'], a: 35 },
  { g: ['#fff1b8', '#fbd5e5'], a: 50 }, { g: ['#3f2a7a', '#8e6fe0'], a: 45 }, { g: ['#2a2438', '#6a4bc4'], a: 60 }, { g: ['#cdeccf', '#bfe3f7'], a: 45 }, { g: ['#ffffff', '#e6dbfb'], a: 90 },
];

// Every hue in nine shades, plus greys: the "All colors" grid.
const hsl = (hh, sat, l) => {
  const a = sat * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + hh / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
};
const SHADES = [0.95, 0.88, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2];
export const COLOR_GRID = [
  ['#ffffff', '#f2f2f4', '#e3e3e8', '#c9c9d1', '#a9a9b3', '#85858f', '#62626b', '#3f3f46', '#000000'],
  ...[0, 15, 30, 45, 58, 80, 120, 150, 175, 195, 215, 235, 255, 275, 295, 320, 340].map((hue) => SHADES.map((l) => hsl(hue, hue === 58 ? 0.92 : 0.78, l))),
  SHADES.map((l) => hsl(25, 0.32, l)), SHADES.map((l) => hsl(265, 0.22, l)),
];

// Named sets of colors. Tapping one in the Design inspector recolors the whole design.
const P = (name, ...c) => ({ name, c });
export const PALETTES = [
  P('Lilac', '#f6f1ff', '#cdb9f5', '#8e6fe0', '#6a4bc4', '#2a2438'), P('Blush', '#fff5f7', '#fbd5e5', '#f6a5c0', '#e0569b', '#5b1f3f'),
  P('Peony', '#fdf0f4', '#f7c6d9', '#e98bb0', '#b9567f', '#4a2238'), P('Sunset', '#fff1e0', '#ffc98b', '#ff8f6b', '#e0569b', '#5c2a6b'),
  P('Peach', '#fff6ee', '#ffd9b8', '#f7b267', '#f4845f', '#6b2d2d'), P('Butter', '#fffbea', '#fff1b8', '#ffd76a', '#f0a92e', '#5c4212'),
  P('Citrus', '#fbffe6', '#e3f48b', '#b6d94c', '#ff9f43', '#3d4a12'), P('Meadow', '#f1faf0', '#cdeccf', '#8fcf9b', '#4c9a6a', '#1f4030'),
  P('Sage', '#f4f6ef', '#d5dcc5', '#a9b68e', '#73845a', '#333b28'), P('Forest', '#eef3ea', '#b6c9a8', '#6f9164', '#3e6045', '#1b2b22'),
  P('Mint', '#effcf8', '#c2f0e2', '#7fd8c0', '#3fa894', '#184a44'), P('Ocean', '#eef8fc', '#bfe3f7', '#7fbde8', '#3b7fc4', '#1f3a5f'),
  P('Sky', '#f3f9ff', '#d6eaff', '#a4cdfd', '#5c9df2', '#213a6b'), P('Denim', '#eef1f7', '#c2cde3', '#7e93bf', '#44598a', '#1c2540'),
  P('Midnight', '#e6dbfb', '#8e6fe0', '#3f2a7a', '#231a4a', '#0f0b24'), P('Berry', '#fbeaf2', '#e7a1c4', '#b8437f', '#7a1f57', '#2e0f29'),
  P('Wine', '#f8ecec', '#dba5a5', '#a64b55', '#6b2231', '#2b0f16'), P('Terracotta', '#fbf1ea', '#eec4a8', '#d98a63', '#a8553a', '#4a2418'),
  P('Earth', '#f6f1ea', '#dccbb4', '#b89b78', '#7d6247', '#3a2d21'), P('Sand', '#fbf8f2', '#efe5d2', '#d9c7a5', '#a89472', '#4f4433'),
  P('Coffee', '#f5efe9', '#d9c3ad', '#a67c5b', '#6b4630', '#2d1b12'), P('Stone', '#f6f6f4', '#dcdcd6', '#b0b0a8', '#74746c', '#2c2c28'),
  P('Mono', '#ffffff', '#d9d9de', '#9a9aa3', '#4a4a52', '#000000'), P('Ink', '#f7f7f9', '#c9cbd6', '#6b6f85', '#2e3148', '#0e1020'),
  P('Gold', '#fffaf0', '#f4e3b5', '#d9b45a', '#a67c1f', '#2a2114'), P('Rose gold', '#fff6f3', '#f5d4c8', '#e0a899', '#b8736a', '#4a2a28'),
  P('Candy', '#fff0f7', '#ffb3d9', '#b9a4ff', '#7fd8ff', '#3f2a7a'), P('Sherbet', '#fff7ec', '#ffd1a8', '#ffa8c5', '#c9a4ff', '#5a3b8a'),
  P('Pastel', '#fdf6ff', '#e6dbfb', '#fbd5e5', '#cdeccf', '#bfe3f7'), P('Rainbow', '#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7'),
  P('Neon', '#0f0b24', '#ff3cac', '#784ba0', '#2b86c5', '#39ff9f'), P('Retro', '#fdf3df', '#f2b35d', '#e2733c', '#2f7f7b', '#2b2b3a'),
  P('Vintage', '#f5ecd9', '#d9b48f', '#b5654a', '#5f7a76', '#2f3b3f'), P('Boho', '#f8efe4', '#e6b89c', '#c97b63', '#8a9a7b', '#4a3b35'),
  P('Autumn', '#fbf0de', '#f2b441', '#d96b2b', '#8f3b1b', '#3a2416'), P('Spring', '#fbfff2', '#d8f0b0', '#ffc8dd', '#bde0fe', '#5a6b3a'),
  P('Summer', '#fffbe0', '#ffd23f', '#ff7f50', '#20c5c0', '#14506b'), P('Winter', '#f4f9fc', '#cfe3ee', '#8fb7d1', '#4a7696', '#1a2f42'),
  P('Christmas', '#fbf7ee', '#d9b45a', '#c0392b', '#1f6f43', '#12301f'), P('Valentine', '#fff0f3', '#ffb3c1', '#ff4d6d', '#c9184a', '#590d22'),
  P('Halloween', '#fff3e0', '#ff9f1c', '#8a4fff', '#2d1b4e', '#0d0d0d'), P('Easter', '#fffdf0', '#ffe6a7', '#ffc8dd', '#cdb4db', '#a2d2ff'),
  P('Baby', '#fdfbff', '#e2eafc', '#ffd6e0', '#fff1c1', '#8a849c'), P('Wedding', '#fdfbf7', '#efe6d8', '#d4bfa0', '#9c8566', '#3d352b'),
  P('Spa', '#f6faf7', '#d9ebe1', '#a8d0c0', '#7aa89a', '#35504a'), P('Tropical', '#f0fff4', '#7ae7c7', '#ffb347', '#ff5e78', '#125b50'),
  P('Lavender field', '#f7f3ff', '#d9c8f5', '#a98ee8', '#8fb58a', '#3b3558'), P('Cotton', '#ffffff', '#fbf8ff', '#f6f1ff', '#fde8ef', '#e1f2fb'),
];

// A wider set, shown in the Background panel.
export const BG_COLORS = ['#ffffff', '#fbf8ff', '#f6f1ff', '#e6dbfb', '#cdb9f5', '#a98ee8', '#8e6fe0', '#6a4bc4', '#3f2a7a', '#2a2438', '#000000', '#f4f1ec',
  '#fde8ef', '#fbd5e5', '#f6a5c0', '#e0569b', '#ffe8d6', '#ffd9b8', '#f7b267', '#fff7d6', '#fff1b8', '#e3f4e4', '#cdeccf', '#8fcf9b', '#e1f2fb', '#bfe3f7', '#7fbde8', '#1f3a5f', '#d9d4e3', '#8a849c'];
export const BG_GRADIENTS = [
  ...GRADIENTS,
  { g: ['#fbd5e5', '#ffe8d6'], a: 90 }, { g: ['#bfe3f7', '#e6dbfb', '#fbd5e5'], a: 30 }, { g: ['#fff1b8', '#ffd9b8', '#f6a5c0'], a: 45 }, { g: ['#cdeccf', '#fff1b8'], a: 60 }, { g: ['#a98ee8', '#f6a5c0', '#ffd9b8'], a: 35 },
  { g: ['#6a4bc4', '#e0569b'], a: 45 }, { g: ['#1f3a5f', '#6a4bc4'], a: 50 }, { g: ['#2a2438', '#3f2a7a', '#e0569b'], a: 40 }, { g: ['#000000', '#3f2a7a'], a: 90 }, { g: ['#7fbde8', '#cdb9f5'], a: 30 },
  { g: ['#8fcf9b', '#bfe3f7'], a: 45 }, { g: ['#f7b267', '#e0569b'], a: 45 }, { g: ['#fbf8ff', '#f6f1ff'], a: 90 }, { g: ['#f4f1ec', '#fde8ef'], a: 60 },
  { g: ['#ff9a9e', '#fad0c4'], a: 45 }, { g: ['#a18cd1', '#fbc2eb'], a: 45 }, { g: ['#ffecd2', '#fcb69f'], a: 45 }, { g: ['#84fab0', '#8fd3f4'], a: 45 }, { g: ['#a1c4fd', '#c2e9fb'], a: 45 },
  { g: ['#fccb90', '#d57eeb'], a: 45 }, { g: ['#e0c3fc', '#8ec5fc'], a: 45 }, { g: ['#f093fb', '#f5576c'], a: 45 }, { g: ['#4facfe', '#00f2fe'], a: 45 }, { g: ['#43e97b', '#38f9d7'], a: 45 },
  { g: ['#fa709a', '#fee140'], a: 45 }, { g: ['#30cfd0', '#330867'], a: 60 }, { g: ['#667eea', '#764ba2'], a: 45 }, { g: ['#fdfbfb', '#ebedee'], a: 90 }, { g: ['#f6d365', '#fda085'], a: 45 },
  { g: ['#ff3cac', '#784ba0', '#2b86c5'], a: 45 }, { g: ['#0f0b24', '#3f2a7a', '#8e6fe0'], a: 60 }, { g: ['#141e30', '#243b55'], a: 60 }, { g: ['#232526', '#414345'], a: 90 }, { g: ['#f5ecd9', '#d9b48f'], a: 60 },
  { g: ['#fffbe0', '#ffd23f', '#ff7f50'], a: 60 }, { g: ['#c0392b', '#1f6f43'], a: 45 }, { g: ['#d4bfa0', '#fdfbf7', '#d4bfa0'], a: 20 }, { g: ['#f4e3b5', '#d9b45a', '#a67c1f'], a: 45 }, { g: ['#f5d4c8', '#e0a899', '#b8736a'], a: 45 },
  { g: ['#ffffff', '#cdb9f5'], a: 0, r: 1 }, { g: ['#fff1b8', '#f6a5c0'], a: 0, r: 1 }, { g: ['#8e6fe0', '#2a2438'], a: 0, r: 1 }, { g: ['#ffffff', '#bfe3f7'], a: 0, r: 1 }, { g: ['#ffd9b8', '#e0569b'], a: 0, r: 1 },
];
// Patterns are drawn on the fly: p = pattern kind, c = [paper colour, ink colour].
export const PATTERN_KINDS = [['dots', 'Dots'], ['stripes', 'Stripes'], ['diagonal', 'Diagonal'], ['grid', 'Grid'], ['checks', 'Gingham'], ['waves', 'Waves'], ['confetti', 'Confetti'], ['hearts', 'Hearts'], ['stars', 'Stars'], ['flowers', 'Flowers'], ['zigzag', 'Zigzag'], ['scallop', 'Scallop']];
export const PATTERN_PALETTES = [['#f6f1ff', '#cdb9f5'], ['#ffffff', '#a98ee8'], ['#fde8ef', '#f6a5c0'], ['#fff7d6', '#f7b267'], ['#e1f2fb', '#7fbde8'], ['#e3f4e4', '#8fcf9b'], ['#3f2a7a', '#8e6fe0'], ['#2a2438', '#e0569b'],
  ['#ffffff', '#2a2438'], ['#f5ecd9', '#b5654a'], ['#fbf7ee', '#c0392b'], ['#12301f', '#d9b45a'], ['#fffbe0', '#20c5c0'], ['#0f0b24', '#ff3cac'], ['#f6f6f4', '#b0b0a8'], ['#fff0f3', '#ff4d6d']];

// Paths drawn in a 100 × 100 box.
export const SHAPES = [
  { id: 'rect', name: 'Square', kind: 'rect' },
  { id: 'pill', name: 'Pill', kind: 'rect', rx: 50, wide: 2.2 },
  { id: 'rounded', name: 'Rounded', kind: 'rect', rx: 18 },
  { id: 'circle', name: 'Circle', kind: 'ellipse' },
  { id: 'triangle', name: 'Triangle', d: 'M50 6 L96 92 L4 92 Z' },
  { id: 'star', name: 'Star', d: 'M50 4 L61.8 36.6 L96.5 37.9 L69.1 59.3 L78.8 92.6 L50 73.2 L21.2 92.6 L30.9 59.3 L3.5 37.9 L38.2 36.6 Z' },
  { id: 'heart', name: 'Heart', d: 'M50 90 C20 68 4 50 4 31 C4 16 15 6 28 6 C37 6 45 11 50 19 C55 11 63 6 72 6 C85 6 96 16 96 31 C96 50 80 68 50 90 Z' },
  { id: 'hexagon', name: 'Hexagon', d: 'M27 8 L73 8 L96 50 L73 92 L27 92 L4 50 Z' },
  { id: 'diamond', name: 'Diamond', d: 'M50 4 L94 50 L50 96 L6 50 Z' },
  { id: 'bubble', name: 'Speech', d: 'M16 10 H84 A12 12 0 0 1 96 22 V60 A12 12 0 0 1 84 72 H46 L26 92 V72 H16 A12 12 0 0 1 4 60 V22 A12 12 0 0 1 16 10 Z' },
  { id: 'blob', name: 'Blob', d: 'M52 6 C72 4 92 16 95 38 C98 58 88 80 68 90 C48 100 22 94 10 76 C-2 58 4 30 20 16 C30 8 40 7 52 6 Z' },
  { id: 'burst', name: 'Badge', d: 'M50 3 L59 14 L72 8 L76 22 L90 22 L88 36 L100 44 L91 55 L97 68 L84 73 L83 87 L69 85 L61 97 L50 88 L39 97 L31 85 L17 87 L16 73 L3 68 L9 55 L0 44 L12 36 L10 22 L24 22 L28 8 L41 14 Z' },
  { id: 'arch', name: 'Arch', d: 'M8 96 V46 A42 42 0 0 1 92 46 V96 Z' },
  { id: 'pentagon', name: 'Pentagon', d: 'M50 4 L96 38 L78 94 L22 94 L4 38 Z' },
  { id: 'octagon', name: 'Octagon', d: 'M31 4 H69 L96 31 V69 L69 96 H31 L4 69 V31 Z' },
  { id: 'sparkle', name: 'Sparkle', d: 'M50 2 C53 30 70 47 98 50 C70 53 53 70 50 98 C47 70 30 53 2 50 C30 47 47 30 50 2 Z' },
  { id: 'moon', name: 'Moon', d: 'M62 4 A46 46 0 1 0 96 62 A36 36 0 0 1 62 4 Z' },
  { id: 'plus', name: 'Plus', d: 'M36 4 H64 V36 H96 V64 H64 V96 H36 V64 H4 V36 H36 Z' },
  { id: 'semicircle', name: 'Half circle', d: 'M4 74 A46 46 0 0 1 96 74 Z' },
  { id: 'drop', name: 'Drop', d: 'M50 4 C66 28 84 46 84 64 A34 34 0 0 1 16 64 C16 46 34 28 50 4 Z' },
  { id: 'ribbon', name: 'Ribbon', d: 'M4 26 H96 L82 50 L96 74 H4 L18 50 Z' },
  { id: 'tag', name: 'Tag', d: 'M4 50 L30 16 H90 A6 6 0 0 1 96 22 V78 A6 6 0 0 1 90 84 H30 Z' },
  { id: 'leaf', name: 'Leaf', d: 'M10 90 C6 44 40 8 92 8 C94 58 60 94 10 90 Z' },
  { id: 'arrow', name: 'Arrow', d: 'M4 42 H66 V22 L98 50 L66 78 V58 H4 Z', group: 'lines' },
  { id: 'arrow2', name: 'Double arrow', d: 'M2 50 L30 24 V42 H70 V24 L98 50 L70 76 V58 H30 V76 Z', group: 'lines' },
  { id: 'chevron', name: 'Chevron', d: 'M6 20 H50 L94 50 L50 80 H6 L50 50 Z', group: 'lines' },
  { id: 'line', name: 'Line', kind: 'line', group: 'lines' },
  { id: 'line-dashed', name: 'Dashed line', kind: 'line', dash: 'dashed', group: 'lines' },
  { id: 'line-dotted', name: 'Dotted line', kind: 'line', dash: 'dotted', group: 'lines' },
  { id: 'flower', name: 'Flower', d: 'M50 50 C36 30 38 8 50 6 C62 8 64 30 50 50 C70 36 92 38 94 50 C92 62 70 64 50 50 C64 70 62 92 50 94 C38 92 36 70 50 50 C30 64 8 62 6 50 C8 38 30 36 50 50 Z' },
  { id: 'cloud', name: 'Cloud', d: 'M28 80 C12 80 4 70 4 59 C4 48 12 40 23 39 C25 24 37 14 51 14 C64 14 75 22 79 35 C90 36 97 45 97 57 C97 70 88 80 74 80 Z' },
];

// Regular shapes are worked out rather than typed in.
const pt = (r, deg) => `${(50 + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(50 - r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
const star = (n, inner, r = 47) => `M${Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? r * inner : r, (i * 180) / n)).join(' L')} Z`;
const poly = (n, r = 47, turn = 0) => `M${Array.from({ length: n }, (_, i) => pt(r, turn + (i * 360) / n)).join(' L')} Z`;
const scallop = (n, r = 40) => { const bump = (r * Math.sin(Math.PI / n)).toFixed(1); return `M${pt(r, 0)} ${Array.from({ length: n }, (_, i) => `A${bump} ${bump} 0 0 1 ${pt(r, ((i + 1) * 360) / n)}`).join(' ')} Z`; };
const petals = (n, r = 46, w = 0.55) => `M50 50 ${Array.from({ length: n }, (_, i) => { const a = (i * 360) / n; const spread = (180 / n) * w * 2; return `C${pt(r * 0.75, a - spread)} ${pt(r * 1.02, a - spread * 0.45)} ${pt(r, a)} C${pt(r * 1.02, a + spread * 0.45)} ${pt(r * 0.75, a + spread)} 50 50`; }).join(' ')} Z`;
const gear = (n, r = 47, inner = 0.78) => `M${Array.from({ length: n }, (_, i) => { const a = (i * 360) / n; const t = 360 / n; return [pt(r, a - t * 0.16), pt(r, a + t * 0.16), pt(r * inner, a + t * 0.3), pt(r * inner, a + t * 0.7)].join(' L'); }).join(' L')} Z`;
SHAPES.push(
  { id: 'star4', name: '4-point star', d: star(4, 0.42) }, { id: 'star6', name: '6-point star', d: star(6, 0.58) }, { id: 'star8', name: '8-point star', d: star(8, 0.62) },
  { id: 'sun', name: 'Sun', d: star(12, 0.74) }, { id: 'seal', name: 'Seal', d: star(18, 0.86) }, { id: 'stamp', name: 'Stamp', d: star(28, 0.91) },
  { id: 'scallop8', name: 'Scallop', d: scallop(8) }, { id: 'scallop12', name: 'Cookie', d: scallop(12, 42) }, { id: 'scallop20', name: 'Lace', d: scallop(20, 44) },
  { id: 'clover', name: 'Clover', d: petals(4, 47, 0.8) }, { id: 'daisy', name: 'Daisy', d: petals(8, 47, 0.62) }, { id: 'bloom', name: 'Bloom', d: petals(6, 47, 0.72) }, { id: 'petal12', name: 'Sunflower', d: petals(12, 47, 0.6) },
  { id: 'gear', name: 'Gear', d: gear(10) }, { id: 'heptagon', name: 'Heptagon', d: poly(7) }, { id: 'decagon', name: 'Decagon', d: poly(10) },
  { id: 'triangle-right', name: 'Right triangle', d: 'M6 94 L94 94 L6 6 Z' }, { id: 'triangle-down', name: 'Triangle down', d: 'M4 8 L96 8 L50 94 Z' },
  { id: 'parallelogram', name: 'Parallelogram', d: 'M26 14 H98 L74 86 H2 Z' }, { id: 'trapezoid', name: 'Trapezoid', d: 'M24 14 H76 L96 86 H4 Z' },
  { id: 'cross', name: 'Cross', d: 'M22 4 L50 32 L78 4 L96 22 L68 50 L96 78 L78 96 L50 68 L22 96 L4 78 L32 50 L4 22 Z' },
  { id: 'ring', name: 'Ring', d: 'M50 4 A46 46 0 1 1 49.9 4 Z M50 24 A26 26 0 1 0 50.1 24 Z' }, { id: 'frame', name: 'Square frame', d: 'M4 4 H96 V96 H4 Z M16 16 V84 H84 V16 Z' },
  { id: 'arch-wide', name: 'Dome', d: 'M4 96 V50 A46 46 0 0 1 96 50 V96 Z' }, { id: 'quarter', name: 'Quarter circle', d: 'M6 94 V6 A88 88 0 0 1 94 94 Z' }, { id: 'pie', name: 'Pie', d: 'M50 50 L50 4 A46 46 0 1 1 4 50 Z' },
  { id: 'wave', name: 'Wave', d: 'M0 40 C16 20 34 20 50 40 C66 60 84 60 100 40 V96 H0 Z' },
  { id: 'bookmark', name: 'Bookmark', d: 'M20 4 H80 V96 L50 72 L20 96 Z' }, { id: 'pennant', name: 'Pennant', d: 'M6 8 L94 50 L6 92 Z' }, { id: 'banner', name: 'Banner', d: 'M4 20 H96 V80 H4 L18 50 Z' },
  { id: 'ribbon2', name: 'Scroll', d: 'M2 26 H20 V14 H80 V26 H98 L88 45 L98 64 H80 V76 H20 V64 H2 L12 45 Z' }, { id: 'ticket', name: 'Ticket', d: 'M4 22 H96 V40 A10 10 0 0 0 96 60 V78 H4 V60 A10 10 0 0 0 4 40 Z' },
  { id: 'shield', name: 'Shield', d: 'M50 4 L90 18 V48 C90 72 72 90 50 97 C28 90 10 72 10 48 V18 Z' }, { id: 'crown', name: 'Crown', d: 'M6 82 L10 28 L32 52 L50 16 L68 52 L90 28 L94 82 Z' },
  { id: 'lightning', name: 'Lightning', d: 'M58 2 L16 56 H44 L36 98 L84 40 H54 Z' }, { id: 'flag', name: 'Flag', d: 'M10 4 H18 V10 H92 L76 34 L92 58 H18 V96 H10 Z' },
  { id: 'house', name: 'House', d: 'M50 6 L96 46 H84 V94 H16 V46 H4 Z' }, { id: 'pin', name: 'Map pin', d: 'M50 4 C70 4 86 20 86 40 C86 64 58 88 50 97 C42 88 14 64 14 40 C14 20 30 4 50 4 Z M50 26 A14 14 0 1 0 50.1 54 A14 14 0 1 0 50 26 Z' },
  { id: 'speech2', name: 'Chat bubble', d: 'M50 8 C76 8 96 24 96 46 C96 68 76 84 50 84 C44 84 38 83 33 81 L12 94 L18 72 C9 65 4 56 4 46 C4 24 24 8 50 8 Z' },
  { id: 'check', name: 'Check', d: 'M8 54 L22 40 L40 58 L78 16 L92 30 L40 88 Z' },
  { id: 'arrow-up', name: 'Arrow up', d: 'M50 2 L78 34 H58 V96 H42 V34 H22 Z', group: 'lines' }, { id: 'arrow-down', name: 'Arrow down', d: 'M50 98 L22 66 H42 V4 H58 V66 H78 Z', group: 'lines' },
  { id: 'arrow-left', name: 'Arrow left', d: 'M96 42 H34 V22 L2 50 L34 78 V58 H96 Z', group: 'lines' }, { id: 'arrow-thin', name: 'Thin arrow', d: 'M2 46 H78 L62 30 L68 24 L96 50 L68 76 L62 70 L78 54 H2 Z', group: 'lines' },
  { id: 'chevrons', name: 'Chevrons', d: 'M4 14 H26 L52 50 L26 86 H4 L30 50 Z M48 14 H70 L96 50 L70 86 H48 L74 50 Z', group: 'lines' }, { id: 'bar', name: 'Bar', kind: 'rect', wide: 9, group: 'lines' },
);

export const MASKS = ['circle', 'rounded', 'heart', 'star', 'hexagon', 'arch', 'blob', 'diamond', 'flower', 'burst', 'drop', 'cloud', 'arch-wide', 'scallop12', 'daisy', 'bloom', 'clover', 'seal', 'triangle', 'pentagon', 'octagon', 'shield', 'speech2', 'star8', 'ticket', 'bookmark', 'leaf', 'moon', 'pill'];

const E = (str) => [...new Intl.Segmenter().segment(str)].map((x) => x.segment).filter((x) => x.trim());
export const STICKER_GROUPS = [
  { name: 'Flowers & nature', items: E('🌸🌷🪻🌹🌻🌼🌺🪷💐🥀🌿🍃🍀☘️🌱🪴🌵🌴🌳🌲🍂🍁🍄🪹🦋🐝🐞🐚🕊️🦢🌙⭐️🌟☀️🌤️☁️🌈❄️🌊🔥') },
  { name: 'Hearts', items: E('💜❤️🩷🧡💛💚🩵💙🤍🖤🤎💕💖💗💓💞💘💝❣️💟♥️🫶💌') },
  { name: 'Celebration', items: E('🎉🎊🎈🎂🎁🥂🍾🎀👑✨💫🎆🎇🪩🎵🎶🏆🥇🎗️🪅🎓💍💒🤵👰') },
  { name: 'Food & drink', items: E('☕️🍵🧁🍰🎂🍪🍩🥐🥖🥞🧇🍓🍋🍑🍒🍉🍇🍍🥑🍕🍔🌮🥗🍝🍣🍷🍹🍸🧋🥤🍦🍫🍬🍭🍿') },
  { name: 'Home & shopping', items: E('🛍️🏷️🏡🏠🕯️🧺🧵🧶🪡🧼🧴🛁🛋️🪞🖼️📸📌📍📣💡🗓️✏️🖌️🎨💄💅👗👠👜🕶️💎🧸') },
  { name: 'People & gestures', items: E('👋👏🙌🙏👍👌✌️🤞🤟💪🫰🤝😊😍🥰😘🥳😎🤗🤩😇🙈💁‍♀️🙋‍♀️👩‍🍳👩‍🎨👩‍💻🧘‍♀️💃') },
  { name: 'Animals', items: E('🐶🐱🐰🐻🐼🦊🦁🐯🐨🐷🐮🐸🐥🦄🐴🦉🦜🐢🐬🐳🦈🐙🦀🐠🦩🦚🐾') },
  { name: 'Baby & kids', items: E('👶🍼🧷🧸🎠🪁🎈🦖🚀🧩🎮🖍️📚🎒🏫') },
  { name: 'Travel & places', items: E('✈️🚗🚲🚢🏖️🏝️⛰️🏕️🗺️🧳🗽🗼🎡🎢🌆🌅🌄🏰⛱️') },
  { name: 'Sport & wellness', items: E('⚽️🏀🏈⚾️🎾🏐⛳️🏊‍♀️🚴‍♀️🏃‍♀️🧘🏋️‍♀️🥾🩰🛼') },
  { name: 'Holidays', items: E('🎄🎅🤶🦌⛄️🎁🕎🎃👻🕸️🦇🦃🥧🐣🐇🥚☘️🎆🧨🧧💘🌹') },
  { name: 'Work & signs', items: E('💼📈📊📝📎📧📞💻🖥️📱⏰⌛️💰💳🧾✅❌⭕️❗️❓➡️⬅️⬆️⬇️🔔🔒🔑📢🆕🆓🔝💯♻️') },
];

export const STICKERS = STICKER_GROUPS.flatMap((g) => g.items);

export const TEXT_STYLES = [
  { label: 'Add a heading', cls: 'ts-h', spec: { text: 'Add a heading', size: 0.085, weight: '700', font: 'system-ui' } },
  { label: 'Add a subheading', cls: 'ts-s', spec: { text: 'Add a subheading', size: 0.05, weight: '600', font: 'system-ui' } },
  { label: 'Add a little bit of body text', cls: 'ts-b', spec: { text: 'Add a little bit of body text', size: 0.03, weight: '400', font: 'system-ui' } },
];

// Font styles: a font with its weight, slant and spacing. Picking one styles the selected text, or the next text added.
const C = (label, sample, font, o = {}) => ({ label, sample, font, weight: String(o.w || 400), italic: !!o.i, spacing: o.s || 0, upper: !!o.u, group: o.g || 'Classic',
  css: `font-family:"${font}",system-ui;font-weight:${o.w || 400};${o.i ? 'font-style:italic;' : ''}${o.s ? `letter-spacing:${o.s / 1000}em;` : ''}${o.u ? 'text-transform:uppercase;' : ''}` });
export const TEXT_COMBOS = [
  C('Elegant', 'Elegant', 'Playfair Display', { i: 1, g: 'Elegant' }), C('Editorial', 'Editorial', 'Cormorant Garamond', { w: 700, g: 'Elegant' }), C('Couture', 'Couture', 'Bodoni Moda', { g: 'Elegant' }),
  C('Atelier', 'Atelier', 'Cinzel', { s: 120, u: 1, g: 'Elegant' }), C('Gallery', 'Gallery', 'Italiana', { s: 60, u: 1, g: 'Elegant' }), C('Vogue', 'Vogue', 'Abril Fatface', { g: 'Elegant' }),
  C('Maison', 'Maison', 'Marcellus', { s: 160, u: 1, g: 'Elegant' }), C('Fraunces', 'Soft serif', 'Fraunces', { w: 600, g: 'Elegant' }), C('Prata', 'Boutique', 'Prata', { g: 'Elegant' }), C('Display', 'Display', 'DM Serif Display', { g: 'Elegant' }),
  C('Script', 'With love', 'Great Vibes', { g: 'Script' }), C('Dancing', 'Celebrate', 'Dancing Script', { w: 700, g: 'Script' }), C('Parisienne', 'Bonjour', 'Parisienne', { g: 'Script' }),
  C('Sacramento', 'thank you', 'Sacramento', { g: 'Script' }), C('Allura', 'Forever', 'Allura', { g: 'Script' }), C('Pinyon', 'Invitation', 'Pinyon Script', { g: 'Script' }),
  C('Signature', 'xo, Haley', 'Mrs Saint Delafield', { g: 'Script' }), C('Brush', 'Hello', 'Kaushan Script', { g: 'Script' }), C('Pacifico', 'Aloha', 'Pacifico', { g: 'Script' }),
  C('Yellowtail', 'Diner', 'Yellowtail', { g: 'Script' }), C('Satisfy', 'Sweet', 'Satisfy', { g: 'Script' }), C('Alex Brush', 'Cheers', 'Alex Brush', { g: 'Script' }),
  C('Handwritten', 'just for you', 'Caveat', { w: 700, g: 'Handwritten' }), C('Notes', 'Dear diary', 'Shadows Into Light', { g: 'Handwritten' }), C('Marker', 'SALE!', 'Permanent Marker', { g: 'Handwritten' }),
  C('Skinny', 'HOMEMADE', 'Amatic SC', { w: 700, s: 60, g: 'Handwritten' }), C('Doodle', 'hey there', 'Indie Flower', { g: 'Handwritten' }), C('Pen', 'grocery list', 'Homemade Apple', { g: 'Handwritten' }),
  C('Chalk', 'Today!', 'Rock Salt', { g: 'Handwritten' }), C('Kid', 'yay!', 'Gloria Hallelujah', { g: 'Handwritten' }), C('Reenie', 'p.s.', 'Reenie Beanie', { g: 'Handwritten' }),
  C('Bold', 'Big news', 'Montserrat', { w: 800, u: 1, s: 40, g: 'Bold' }), C('Poster', 'SALE', 'Anton', { u: 1, g: 'Bold' }), C('Headline', 'HEADLINE', 'Bebas Neue', { s: 40, g: 'Bold' }),
  C('Condensed', 'OPEN NOW', 'Oswald', { w: 600, u: 1, g: 'Bold' }), C('Black', 'IMPACT', 'Archivo Black', { u: 1, g: 'Bold' }), C('Spartan', 'STRONG', 'League Spartan', { w: 800, u: 1, g: 'Bold' }),
  C('Chunky', 'Chunky', 'Alfa Slab One', { g: 'Bold' }), C('Slab', 'Est. 2024', 'Roboto Slab', { w: 700, g: 'Bold' }), C('Passion', 'WOW', 'Passion One', { g: 'Bold' }),
  C('Clean', 'Clean', 'Inter', { w: 600, g: 'Modern' }), C('Spaced', 'Studio', 'Montserrat', { w: 500, s: 400, u: 1, g: 'Modern' }), C('Geometric', 'Modern', 'Poppins', { w: 700, g: 'Modern' }),
  C('Minimal', 'minimal', 'Jost', { w: 300, s: 200, g: 'Modern' }), C('Rounded', 'hello!', 'Quicksand', { w: 700, g: 'Modern' }), C('Soft', 'friendly', 'Nunito', { w: 800, g: 'Modern' }),
  C('Thin', 'Light', 'Raleway', { w: 200, s: 100, u: 1, g: 'Modern' }), C('Outfit', 'Outfit', 'Outfit', { w: 600, g: 'Modern' }), C('Tech', 'Launch', 'Space Grotesk', { w: 700, g: 'Modern' }),
  C('Deco', 'Gatsby', 'Poiret One', { u: 1, s: 80, g: 'Modern' }), C('Josefin', 'Vintage', 'Josefin Sans', { w: 600, u: 1, s: 120, g: 'Modern' }), C('Syne', 'Bold idea', 'Syne', { w: 800, g: 'Modern' }),
  C('Retro', 'Retro', 'Lobster', { g: 'Fun' }), C('Groovy', 'Groovy', 'Shrikhand', { g: 'Fun' }), C('Bubble', 'Bubble', 'Fredoka', { w: 700, g: 'Fun' }),
  C('Comic', 'POW!', 'Bangers', { g: 'Fun' }), C('Cartoon', 'Yay', 'Luckiest Guy', { g: 'Fun' }), C('Chewy', 'Yummy', 'Chewy', { g: 'Fun' }),
  C('Marquee', 'SHOW', 'Monoton', { g: 'Fun' }), C('Arcade', 'PLAY', 'Press Start 2P', { g: 'Fun' }), C('Neon sign', 'Open', 'Righteous', { g: 'Fun' }),
  C('Western', 'Saloon', 'Rye', { g: 'Fun' }), C('Spooky', 'Boo!', 'Creepster', { g: 'Fun' }), C('Holiday', 'Merry', 'Mountains of Christmas', { w: 700, g: 'Fun' }),
  C('Sketch', 'Sketch', 'Cabin Sketch', { w: 700, g: 'Fun' }), C('Shade', 'BLOCK', 'Bungee Shade', { g: 'Fun' }), C('Titan', 'Mega', 'Titan One', { g: 'Fun' }),
  C('Typewriter', 'Dear diary', 'Special Elite', { g: 'Classic' }), C('Classic', 'Est. 2024', 'Libre Baskerville', { g: 'Classic' }), C('Garamond', 'Chapter one', 'EB Garamond', { i: 1, g: 'Classic' }),
  C('Book', 'Once upon', 'Lora', { w: 600, g: 'Classic' }), C('News', 'The Daily', 'Old Standard TT', { w: 700, g: 'Classic' }), C('Engraved', 'ATELIER', 'Cinzel Decorative', { w: 700, g: 'Classic' }),
  C('Mono', 'code()', 'JetBrains Mono', { w: 500, g: 'Classic' }), C('Courier', 'Receipt', 'Courier Prime', { g: 'Classic' }), C('Small caps', 'Heritage', 'Cormorant SC', { w: 700, s: 80, g: 'Classic' }),
];
export const COMBO_GROUPS = ['Elegant', 'Script', 'Handwritten', 'Bold', 'Modern', 'Fun', 'Classic'];


export const TEXT_EFFECTS = [['none', 'None'], ['shadow', 'Shadow'], ['lift', 'Lift'], ['outline', 'Outline'], ['hollow', 'Hollow'], ['highlight', 'Highlight'], ['glow', 'Glow'], ['echo', 'Echo'],
  ['neon', 'Neon'], ['block', '3D'], ['splice', 'Splice'], ['sticker', 'Sticker'], ['retro', 'Retro'], ['soft', 'Soft'], ['long', 'Long'], ['press', 'Pressed']];

export const IMAGE_PRESETS = [
  { name: 'Original', fx: {}, css: 'none' },
  { name: 'Vivid', fx: { saturation: 0.35, contrast: 0.12 }, css: 'saturate(1.6) contrast(1.12)' },
  { name: 'Warm', fx: { warmth: 0.6, saturation: 0.1 }, css: 'sepia(.35) saturate(1.4)' },
  { name: 'Cool', fx: { warmth: -0.6 }, css: 'hue-rotate(-14deg) saturate(.95) brightness(1.03)' },
  { name: 'Soft', fx: { contrast: -0.15, brightness: 0.08, saturation: -0.15 }, css: 'contrast(.85) brightness(1.1) saturate(.8)' },
  { name: 'Fade', fx: { contrast: -0.25, brightness: 0.12, saturation: -0.35 }, css: 'contrast(.75) brightness(1.15) saturate(.6)' },
  { name: 'Drama', fx: { contrast: 0.35, saturation: -0.2, brightness: -0.05 }, css: 'contrast(1.5) saturate(.75) brightness(.95)' },
  { name: 'Mono', fx: { gray: true, contrast: 0.1 }, css: 'grayscale(1) contrast(1.1)' },
  { name: 'Noir', fx: { look: 'BlackWhite' }, css: 'grayscale(1) contrast(1.6)' },
  { name: 'Sepia', fx: { sepia: true }, css: 'sepia(1)' },
  { name: 'Vintage', fx: { look: 'Vintage' }, css: 'sepia(.5) contrast(.9) brightness(1.05)' },
  { name: 'Kodak', fx: { look: 'Kodachrome' }, css: 'saturate(1.5) contrast(1.25) sepia(.15)' },
  { name: 'Polaroid', fx: { look: 'Polaroid' }, css: 'contrast(1.15) saturate(1.2) sepia(.2) brightness(1.05)' },
  { name: 'Techni', fx: { look: 'Technicolor' }, css: 'saturate(2) contrast(1.3) hue-rotate(-8deg)' },
  { name: 'Brownie', fx: { look: 'Brownie' }, css: 'sepia(.6) contrast(1.1) saturate(1.2)' },
  { name: 'Invert', fx: { invert: true }, css: 'invert(1)' },
  { name: 'Bright', fx: { brightness: 0.14, contrast: 0.08, saturation: 0.12 }, css: 'brightness(1.18) contrast(1.08) saturate(1.2)' },
  { name: 'Golden', fx: { warmth: 0.8, brightness: 0.06, saturation: 0.2 }, css: 'sepia(.45) saturate(1.6) brightness(1.06)' },
  { name: 'Rosy', fx: { tint: { color: '#f6a5c0', alpha: 0.22 }, brightness: 0.05 }, css: 'sepia(.2) hue-rotate(-25deg) saturate(1.3) brightness(1.05)' },
  { name: 'Lilac', fx: { tint: { color: '#a98ee8', alpha: 0.25 } }, css: 'sepia(.25) hue-rotate(200deg) saturate(1.2)' },
  { name: 'Ocean', fx: { tint: { color: '#7fbde8', alpha: 0.25 }, contrast: 0.08 }, css: 'sepia(.25) hue-rotate(160deg) saturate(1.3)' },
  { name: 'Matte', fx: { contrast: -0.2, brightness: 0.06, saturation: -0.1 }, css: 'contrast(.8) brightness(1.08) saturate(.9)' },
  { name: 'Moody', fx: { contrast: 0.2, brightness: -0.12, saturation: -0.3, warmth: -0.2 }, css: 'contrast(1.25) brightness(.85) saturate(.65)' },
  { name: 'Pop', fx: { saturation: 0.6, contrast: 0.2, vibrance: 0.4 }, css: 'saturate(2.1) contrast(1.2)' },
  { name: 'Dreamy', fx: { blur: 0.04, brightness: 0.1, saturation: 0.15 }, css: 'blur(.6px) brightness(1.12) saturate(1.2)' },
  { name: 'Crisp', fx: { sharpen: 0.6, contrast: 0.1 }, css: 'contrast(1.2)' },
  { name: 'Film', fx: { noise: 60, contrast: 0.08, saturation: -0.15, warmth: 0.2 }, css: 'contrast(1.1) saturate(.85) sepia(.15)' },
  { name: 'Duotone', fx: { gray: true, tint: { color: '#8e6fe0', alpha: 0.45 } }, css: 'grayscale(1) sepia(.6) hue-rotate(205deg) saturate(2)' },
  { name: 'Blush', fx: { gray: true, tint: { color: '#e0569b', alpha: 0.4 } }, css: 'grayscale(1) sepia(.7) hue-rotate(290deg) saturate(2)' },
  { name: 'Pixel', fx: { pixelate: 10 }, css: 'contrast(1.1)' },
];
export const BLEND_MODES = [['source-over', 'Normal'], ['multiply', 'Multiply'], ['screen', 'Screen'], ['overlay', 'Overlay'], ['darken', 'Darken'], ['lighten', 'Lighten'], ['color-dodge', 'Dodge'], ['color-burn', 'Burn'], ['soft-light', 'Soft light'], ['hard-light', 'Hard light'], ['difference', 'Difference'], ['luminosity', 'Luminosity']];
export const IMAGE_ADJUST = [
  ['brightness', 'Brightness', -50, 50, 100], ['contrast', 'Contrast', -50, 50, 100], ['saturation', 'Saturation', -100, 100, 100], ['vibrance', 'Vibrance', -100, 100, 100],
  ['warmth', 'Warmth', -100, 100, 100], ['hue', 'Tint', -100, 100, 100], ['blur', 'Blur', 0, 100, 200], ['sharpen', 'Sharpen', 0, 100, 100], ['pixelate', 'Pixelate', 0, 40, 1], ['noise', 'Grain', 0, 100, 0.2],
];
export const CROP_RATIOS = [['Free', 0], ['Original', -1], ['1:1', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['16:9', 16 / 9], ['9:16', 9 / 16], ['3:1', 3]];

const G = (a, b, ang = 45) => ({ g: [a, b], a: ang });
const SERIF = 'Didot';
const SANS = 'Avenir Next';

const BASE_TEMPLATES = [
  {
    id: 'shop', cat: 'Banners', name: 'Shop Banner', w: 1200, h: 300, bg: G('#efe6ff', '#fbd5e5', 20),
    items: [
      { t: 'circle', x: -60, y: -90, r: 150, fill: '#ffffff', opacity: 0.45 },
      { t: 'circle', x: 1010, y: 110, r: 170, fill: '#cdb9f5', opacity: 0.45 },
      { t: 'shape', shape: 'flower', x: 96, y: 96, w: 108, h: 108, fill: '#a98ee8' },
      { t: 'shape', shape: 'flower', x: 1018, y: 54, w: 72, h: 72, fill: '#ffffff', opacity: 0.9 },
      { t: 'text', x: 200, y: 70, w: 800, text: 'The Lavender Shop', size: 84, font: SERIF, fill: '#3f2a7a', align: 'center', italic: true },
      { t: 'text', x: 200, y: 186, w: 800, text: 'HANDMADE WITH LOVE', size: 22, font: SANS, weight: '600', fill: '#6a4bc4', align: 'center', spacing: 420 },
    ],
  },
  {
    id: 'sale', cat: 'Social', name: 'Sale Post', w: 1080, h: 1080, bg: '#f3ecff',
    items: [
      { t: 'circle', x: 140, y: 140, r: 400, fill: G('#cdb9f5', '#8e6fe0', 60) },
      { t: 'shape', shape: 'burst', x: 760, y: 90, w: 230, h: 230, fill: '#f6a5c0' },
      { t: 'text', x: 760, y: 168, w: 230, text: 'NEW', size: 58, font: 'Futura', weight: '700', fill: '#ffffff', align: 'center' },
      { t: 'text', x: 140, y: 330, w: 800, text: 'SPRING', size: 80, font: SANS, weight: '500', fill: '#ffffff', align: 'center', spacing: 500 },
      { t: 'text', x: 140, y: 420, w: 800, text: '40% OFF', size: 170, font: 'Futura', weight: '700', fill: '#ffffff', align: 'center' },
      { t: 'rect', x: 365, y: 650, w: 350, h: 84, rx: 42, fill: '#ffffff' },
      { t: 'text', x: 365, y: 674, w: 350, text: 'SHOP NOW', size: 30, font: SANS, weight: '700', fill: '#6a4bc4', align: 'center', spacing: 200 },
      { t: 'text', x: 140, y: 970, w: 800, text: 'this weekend only', size: 34, font: SERIF, fill: '#6a4bc4', align: 'center', italic: true },
    ],
  },
  {
    id: 'birthday', cat: 'Cards', name: 'Birthday Invite', w: 1080, h: 1920, bg: G('#ffe8d6', '#fbd5e5', 80),
    items: [
      { t: 'shape', shape: 'arch', x: 160, y: 330, w: 760, h: 1180, fill: '#ffffff', opacity: 0.75 },
      { t: 'circle', x: 820, y: 210, r: 110, fill: '#cdb9f5', opacity: 0.8 },
      { t: 'circle', x: 70, y: 1420, r: 150, fill: '#f6a5c0', opacity: 0.5 },
      { t: 'text', x: 190, y: 600, w: 700, text: 'YOU ARE INVITED', size: 36, font: SANS, weight: '600', fill: '#8e6fe0', align: 'center', spacing: 420 },
      { t: 'text', x: 190, y: 720, w: 700, text: "Emma's", size: 170, font: 'Snell Roundhand', weight: '700', fill: '#3f2a7a', align: 'center' },
      { t: 'text', x: 190, y: 930, w: 700, text: '30th Birthday', size: 92, font: SERIF, fill: '#3f2a7a', align: 'center', italic: true },
      { t: 'rect', x: 480, y: 1100, w: 120, h: 4, rx: 2, fill: '#a98ee8' },
      { t: 'text', x: 190, y: 1160, w: 700, text: 'Saturday, June 14 · 7 pm\nThe Garden Room', size: 40, font: SANS, fill: '#6a4bc4', align: 'center', lh: 1.5 },
      { t: 'text', x: 190, y: 1370, w: 700, text: '🥂', size: 90, font: 'system-ui', align: 'center' },
    ],
  },
  {
    id: 'channel', cat: 'Banners', name: 'Channel Banner', w: 2560, h: 1440, bg: G('#2a2438', '#6a4bc4', 35),
    items: [
      { t: 'circle', x: 1750, y: -260, r: 560, fill: '#a98ee8', opacity: 0.35 },
      { t: 'circle', x: -200, y: 900, r: 460, fill: '#f6a5c0', opacity: 0.25 },
      { t: 'shape', shape: 'star', x: 600, y: 520, w: 90, h: 90, fill: '#fff1b8' },
      { t: 'shape', shape: 'star', x: 1890, y: 830, w: 60, h: 60, fill: '#fff1b8' },
      { t: 'text', x: 480, y: 560, w: 1600, text: 'Life with Haley', size: 220, font: SERIF, fill: '#ffffff', align: 'center', italic: true },
      { t: 'text', x: 480, y: 830, w: 1600, text: 'HOME · STYLE · EVERYDAY JOY', size: 52, font: SANS, weight: '600', fill: '#e6dbfb', align: 'center', spacing: 420 },
    ],
  },
  {
    id: 'quote', cat: 'Social', name: 'Quote Cover', w: 1640, h: 924, bg: '#fbf8ff',
    items: [
      { t: 'rect', x: 60, y: 60, w: 1520, h: 804, rx: 36, fill: 'rgba(0,0,0,0)', stroke: '#cdb9f5', sw: 3 },
      { t: 'text', x: 220, y: 110, w: 1200, text: '“', size: 260, font: SERIF, fill: '#cdb9f5', align: 'center' },
      { t: 'text', x: 220, y: 330, w: 1200, text: 'Bloom where\nyou are planted', size: 124, font: SERIF, fill: '#3f2a7a', align: 'center', italic: true, lh: 1.1 },
      { t: 'text', x: 220, y: 690, w: 1200, text: 'A LITTLE REMINDER', size: 28, font: SANS, weight: '600', fill: '#8e6fe0', align: 'center', spacing: 500 },
      { t: 'shape', shape: 'flower', x: 132, y: 700, w: 96, h: 96, fill: '#f6a5c0' },
      { t: 'shape', shape: 'flower', x: 1420, y: 128, w: 96, h: 96, fill: '#a98ee8' },
    ],
  },
  {
    id: 'bake', cat: 'Flyers', name: 'Bake Sale Flyer', w: 1275, h: 1650, bg: '#fff7ec',
    items: [
      { t: 'shape', shape: 'blob', x: 110, y: 120, w: 1050, h: 900, fill: '#fbd5e5' },
      { t: 'text', x: 137, y: 270, w: 1000, text: '🧁', size: 220, font: 'system-ui', align: 'center' },
      { t: 'text', x: 137, y: 560, w: 1000, text: 'Bake Sale', size: 210, font: 'Snell Roundhand', weight: '700', fill: '#3f2a7a', align: 'center' },
      { t: 'text', x: 137, y: 830, w: 1000, text: 'FRESH · HOMEMADE · DELICIOUS', size: 36, font: SANS, weight: '700', fill: '#8e6fe0', align: 'center', spacing: 300 },
      { t: 'rect', x: 237, y: 1110, w: 800, h: 250, rx: 40, fill: '#ffffff' },
      { t: 'text', x: 237, y: 1150, w: 800, text: 'Saturday 10 am – 2 pm\nMaple Street Community Hall', size: 46, font: SANS, weight: '500', fill: '#3f2a7a', align: 'center', lh: 1.6 },
      { t: 'text', x: 137, y: 1450, w: 1000, text: 'All proceeds support the school library', size: 38, font: SERIF, fill: '#6a4bc4', align: 'center', italic: true },
    ],
  },
  {
    id: 'announce', cat: 'Social', name: 'Announcement', w: 1080, h: 1350, bg: G('#e6dbfb', '#bfe3f7', 60),
    items: [
      { t: 'rect', x: 90, y: 90, w: 900, h: 1170, rx: 48, fill: '#ffffff', opacity: 0.82 },
      { t: 'text', x: 150, y: 220, w: 780, text: 'SOMETHING NEW', size: 34, font: SANS, weight: '700', fill: '#8e6fe0', align: 'center', spacing: 500 },
      { t: 'text', x: 150, y: 360, w: 780, text: 'We’re\nopening\nsoon', size: 170, font: SERIF, fill: '#2a2438', align: 'center', lh: 1.02 },
      { t: 'rect', x: 480, y: 960, w: 120, h: 5, rx: 2.5, fill: '#a98ee8' },
      { t: 'text', x: 150, y: 1020, w: 780, text: 'Doors open March 1st\n12 Wisteria Lane', size: 42, font: SANS, fill: '#6a4bc4', align: 'center', lh: 1.5 },
    ],
  },
  {
    id: 'thanks', cat: 'Cards', name: 'Thank You Card', w: 1500, h: 1050, bg: '#f6f1ff',
    items: [
      { t: 'circle', x: -130, y: -130, r: 260, fill: '#cdb9f5', opacity: 0.6 },
      { t: 'circle', x: 1180, y: 700, r: 300, fill: '#fbd5e5', opacity: 0.8 },
      { t: 'shape', shape: 'heart', x: 700, y: 170, w: 100, h: 100, fill: '#f6a5c0' },
      { t: 'text', x: 150, y: 320, w: 1200, text: 'Thank you', size: 260, font: 'Snell Roundhand', weight: '700', fill: '#6a4bc4', align: 'center' },
      { t: 'text', x: 150, y: 680, w: 1200, text: 'FOR BEING SO WONDERFUL', size: 40, font: SANS, weight: '600', fill: '#3f2a7a', align: 'center', spacing: 420 },
    ],
  },
  {
    id: 'story-quote', cat: 'Social', name: 'Story Quote', w: 1080, h: 1920, bg: { p: 'dots', c: ['#f6f1ff', '#cdb9f5'] },
    items: [
      { t: 'rect', x: 110, y: 520, w: 860, h: 880, rx: 60, fill: '#ffffff' },
      { t: 'shape', shape: 'sparkle', x: 480, y: 600, w: 120, h: 120, fill: '#a98ee8' },
      { t: 'text', x: 170, y: 790, w: 740, text: 'Good things\ntake time', size: 120, font: SERIF, fill: '#3f2a7a', align: 'center', italic: true, lh: 1.1 },
      { t: 'text', x: 170, y: 1140, w: 740, text: 'BE PATIENT WITH YOURSELF', size: 30, font: SANS, weight: '600', fill: '#8e6fe0', align: 'center', spacing: 380 },
      { t: 'text', x: 170, y: 1250, w: 740, text: '@yourname', size: 34, font: SANS, fill: '#958fa8', align: 'center' },
    ],
  },
  {
    id: 'pin-recipe', cat: 'Social', name: 'Recipe Pin', w: 1000, h: 1500, bg: '#fff7ec',
    items: [
      { t: 'circle', x: 150, y: 120, r: 350, fill: G('#ffd9b8', '#f6a5c0', 60) },
      { t: 'text', x: 150, y: 300, w: 700, text: '🍋', size: 300, font: 'system-ui', align: 'center' },
      { t: 'text', x: 100, y: 900, w: 800, text: 'EASY WEEKNIGHT', size: 34, font: SANS, weight: '700', fill: '#e0569b', align: 'center', spacing: 420 },
      { t: 'text', x: 100, y: 970, w: 800, text: 'Lemon Loaf', size: 150, font: SERIF, fill: '#2a2438', align: 'center', italic: true },
      { t: 'rect', x: 330, y: 1220, w: 340, h: 80, rx: 40, fill: '#2a2438' },
      { t: 'text', x: 330, y: 1244, w: 340, text: 'GET THE RECIPE', size: 26, font: SANS, weight: '700', fill: '#ffffff', align: 'center', spacing: 160 },
    ],
  },
  {
    id: 'web-hero', cat: 'Banners', name: 'Website Banner', w: 1920, h: 600, bg: G('#e6dbfb', '#fbd5e5', 15),
    items: [
      { t: 'circle', x: 1380, y: -120, r: 420, fill: '#ffffff', opacity: 0.5 },
      { t: 'shape', shape: 'blob', x: 1420, y: 90, w: 420, h: 420, fill: G('#a98ee8', '#f6a5c0', 45) },
      { t: 'text', x: 150, y: 140, w: 1100, text: 'NEW COLLECTION', size: 30, font: SANS, weight: '700', fill: '#8e6fe0', spacing: 420 },
      { t: 'text', x: 150, y: 200, w: 1200, text: 'Made for slow mornings', size: 110, font: SERIF, fill: '#2a2438', italic: true },
      { t: 'rect', x: 150, y: 390, w: 300, h: 76, rx: 38, fill: '#6a4bc4' },
      { t: 'text', x: 150, y: 412, w: 300, text: 'SHOP NOW', size: 26, font: SANS, weight: '700', fill: '#ffffff', align: 'center', spacing: 200 },
    ],
  },
  {
    id: 'arrivals', cat: 'Banners', name: 'New Arrivals', w: 1200, h: 300, bg: { p: 'stripes', c: ['#fde8ef', '#fbd5e5'] },
    items: [
      { t: 'rect', x: 250, y: 50, w: 700, h: 200, rx: 100, fill: '#ffffff' },
      { t: 'text', x: 250, y: 84, w: 700, text: 'New Arrivals', size: 78, font: 'Snell Roundhand', weight: '700', fill: '#e0569b', align: 'center' },
      { t: 'text', x: 250, y: 190, w: 700, text: 'FREE SHIPPING OVER $50', size: 20, font: SANS, weight: '700', fill: '#3f2a7a', align: 'center', spacing: 320 },
      { t: 'shape', shape: 'heart', x: 120, y: 110, w: 80, h: 80, fill: '#f6a5c0' },
      { t: 'shape', shape: 'heart', x: 1000, y: 110, w: 80, h: 80, fill: '#f6a5c0' },
    ],
  },
  {
    id: 'hiring', cat: 'Banners', name: 'Cover Announcement', w: 1640, h: 924, bg: G('#1f3a5f', '#6a4bc4', 40),
    items: [
      { t: 'shape', shape: 'burst', x: 1180, y: 110, w: 320, h: 320, fill: '#fff1b8' },
      { t: 'text', x: 1180, y: 222, w: 320, text: 'JOIN\nUS', size: 64, font: 'Futura', weight: '700', fill: '#1f3a5f', align: 'center', lh: 1 },
      { t: 'text', x: 140, y: 250, w: 1000, text: 'We’re growing', size: 150, font: SERIF, fill: '#ffffff', italic: true },
      { t: 'text', x: 140, y: 470, w: 1000, text: 'Come and be part of something lovely.', size: 46, font: SANS, fill: '#e6dbfb' },
      { t: 'rect', x: 140, y: 620, w: 360, h: 90, rx: 45, fill: '#ffffff' },
      { t: 'text', x: 140, y: 646, w: 360, text: 'LEARN MORE', size: 30, font: SANS, weight: '700', fill: '#6a4bc4', align: 'center', spacing: 200 },
    ],
  },
  {
    id: 'save-date', cat: 'Cards', name: 'Save the Date', w: 1500, h: 2100, bg: '#fbf8ff',
    items: [
      { t: 'rect', x: 90, y: 90, w: 1320, h: 1920, rx: 0, fill: 'rgba(0,0,0,0)', stroke: '#cdb9f5', sw: 4 },
      { t: 'shape', shape: 'flower', x: 660, y: 300, w: 180, h: 180, fill: '#cdb9f5' },
      { t: 'text', x: 200, y: 600, w: 1100, text: 'SAVE THE DATE', size: 52, font: SANS, weight: '600', fill: '#8e6fe0', align: 'center', spacing: 520 },
      { t: 'text', x: 200, y: 780, w: 1100, text: 'Anna\n&\nJames', size: 220, font: 'Snell Roundhand', weight: '700', fill: '#3f2a7a', align: 'center', lh: 1 },
      { t: 'rect', x: 660, y: 1500, w: 180, h: 5, rx: 2.5, fill: '#a98ee8' },
      { t: 'text', x: 200, y: 1570, w: 1100, text: '09 · 20 · 2026', size: 90, font: SERIF, fill: '#3f2a7a', align: 'center' },
      { t: 'text', x: 200, y: 1730, w: 1100, text: 'Charleston, South Carolina', size: 48, font: SERIF, fill: '#6a4bc4', align: 'center', italic: true },
    ],
  },
  {
    id: 'baby', cat: 'Cards', name: 'Baby Shower', w: 1500, h: 1050, bg: { p: 'checks', c: ['#ffffff', '#e1f2fb'] },
    items: [
      { t: 'circle', x: 400, y: 175, r: 350, fill: '#ffffff' },
      { t: 'text', x: 450, y: 250, w: 600, text: '☁️', size: 130, font: 'system-ui', align: 'center' },
      { t: 'text', x: 450, y: 420, w: 600, text: 'Baby Shower', size: 120, font: 'Snell Roundhand', weight: '700', fill: '#1f3a5f', align: 'center' },
      { t: 'text', x: 450, y: 600, w: 600, text: 'HONORING SARAH', size: 30, font: SANS, weight: '700', fill: '#7fbde8', align: 'center', spacing: 360 },
      { t: 'text', x: 450, y: 670, w: 600, text: 'Sunday, May 3 · 2 pm', size: 38, font: SANS, fill: '#1f3a5f', align: 'center' },
    ],
  },
  {
    id: 'yard', cat: 'Flyers', name: 'Yard Sale Flyer', w: 1275, h: 1650, bg: '#fff1b8',
    items: [
      { t: 'rect', x: 80, y: 80, w: 1115, h: 1490, rx: 40, fill: '#ffffff' },
      { t: 'shape', shape: 'burst', x: 820, y: 130, w: 300, h: 300, fill: '#e0569b' },
      { t: 'text', x: 820, y: 236, w: 300, text: 'ONE DAY\nONLY', size: 44, font: 'Futura', weight: '700', fill: '#ffffff', align: 'center', lh: 1.05 },
      { t: 'text', x: 150, y: 430, w: 980, text: 'YARD', size: 330, font: 'Impact', fill: '#2a2438', lh: 0.95 },
      { t: 'text', x: 150, y: 750, w: 980, text: 'SALE', size: 330, font: 'Impact', fill: '#8e6fe0', lh: 0.95 },
      { t: 'text', x: 150, y: 1130, w: 980, text: 'Furniture · Books · Toys · Clothes', size: 50, font: SANS, weight: '600', fill: '#2a2438' },
      { t: 'rect', x: 150, y: 1250, w: 975, h: 220, rx: 30, fill: '#f6f1ff' },
      { t: 'text', x: 190, y: 1290, w: 900, text: 'Saturday 8 am – 1 pm\n24 Orchard Road', size: 58, font: SANS, weight: '700', fill: '#3f2a7a', lh: 1.35 },
    ],
  },
  {
    id: 'order-thanks', cat: 'Social', name: 'Order Thank You', w: 1080, h: 1080, bg: { p: 'hearts', c: ['#fde8ef', '#fbd5e5'] },
    items: [
      { t: 'circle', x: 140, y: 140, r: 400, fill: '#ffffff' },
      { t: 'text', x: 190, y: 300, w: 700, text: 'thank you', size: 170, font: 'Snell Roundhand', weight: '700', fill: '#e0569b', align: 'center' },
      { t: 'text', x: 190, y: 540, w: 700, text: 'FOR YOUR ORDER', size: 40, font: SANS, weight: '700', fill: '#3f2a7a', align: 'center', spacing: 420 },
      { t: 'text', x: 240, y: 640, w: 600, text: 'Your support means the world to my small business.', size: 36, font: SERIF, fill: '#686180', align: 'center', italic: true, lh: 1.35 },
      { t: 'text', x: 190, y: 800, w: 700, text: '💜', size: 80, font: 'system-ui', align: 'center' },
    ],
  },
];

export const TEMPLATES = [...BASE_TEMPLATES, ...GEN_TEMPLATES];
export const TEMPLATE_CATS = ['All', 'Social', 'Stories', 'Banners', 'Invitations', 'Cards', 'Flyers', 'Business', 'Holidays', 'Labels', 'Photo'];
