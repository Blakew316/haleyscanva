// Static content: canvas presets, fonts, palettes, shapes, stickers, templates.

export const PRESETS = [
  { id: 'ig-post', name: 'Instagram Post', w: 1080, h: 1080, group: 'Social' },
  { id: 'ig-story', name: 'Instagram Story', w: 1080, h: 1920, group: 'Social' },
  { id: 'fb-cover', name: 'Facebook Cover', w: 1640, h: 924, group: 'Banners' },
  { id: 'yt-banner', name: 'YouTube Banner', w: 2560, h: 1440, group: 'Banners' },
  { id: 'shop-banner', name: 'Shop Banner', w: 1200, h: 300, group: 'Banners' },
  { id: 'web-banner', name: 'Web Banner', w: 1920, h: 600, group: 'Banners' },
  { id: 'pin', name: 'Pinterest Pin', w: 1000, h: 1500, group: 'Social' },
  { id: 'flyer', name: 'Flyer (Letter)', w: 1275, h: 1650, group: 'Print' },
  { id: 'card', name: 'Card 5 × 7', w: 1500, h: 2100, group: 'Print' },
  { id: 'photo', name: 'Photo 4 × 6', w: 1800, h: 1200, group: 'Print' },
];

// Fonts that ship with macOS, grouped the way Font Book groups them. Nothing downloads.
const F = (label, family = label) => ({ label, family });
export const FONT_GROUPS = [
  { name: 'Sans Serif', fonts: [F('SF Pro', 'system-ui'), F('SF Rounded', 'ui-rounded, "SF Pro Rounded", system-ui'), F('Helvetica Neue'), F('Helvetica'), F('Avenir'), F('Avenir Next'), F('Avenir Next Condensed'), F('Futura'), F('Gill Sans'), F('Optima'), F('Arial'), F('Arial Rounded MT Bold'), F('Verdana'), F('Trebuchet MS'), F('Tahoma'), F('Geneva'), F('Lucida Grande'), F('DIN Alternate'), F('DIN Condensed'), F('Skia')] },
  { name: 'Serif', fonts: [F('New York', 'ui-serif, "New York", Georgia'), F('Didot'), F('Bodoni 72'), F('Bodoni 72 Smallcaps'), F('Baskerville'), F('Hoefler Text'), F('Palatino'), F('Georgia'), F('Times New Roman'), F('Big Caslon'), F('Cochin'), F('Charter'), F('Iowan Old Style'), F('Superclarendon'), F('Rockwell'), F('American Typewriter')] },
  { name: 'Display', fonts: [F('Copperplate'), F('Impact'), F('Phosphate'), F('Arial Black'), F('Papyrus'), F('Herculanum'), F('Luminari'), F('Trattatello'), F('Party LET'), F('Chalkboard SE'), F('Marker Felt'), F('Chalkduster')] },
  { name: 'Script & Handwriting', fonts: [F('Snell Roundhand'), F('Savoye LET'), F('Zapfino'), F('Apple Chancery'), F('Brush Script MT'), F('Bradley Hand'), F('Noteworthy'), F('SignPainter')] },
  { name: 'Monospaced', fonts: [F('SF Mono', 'ui-monospace, "SF Mono", Menlo'), F('Menlo'), F('Monaco'), F('Courier New'), F('Andale Mono'), F('PT Mono')] },
];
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

// A wider set, shown in the Background panel.
export const BG_COLORS = ['#ffffff', '#fbf8ff', '#f6f1ff', '#e6dbfb', '#cdb9f5', '#a98ee8', '#8e6fe0', '#6a4bc4', '#3f2a7a', '#2a2438', '#000000', '#f4f1ec',
  '#fde8ef', '#fbd5e5', '#f6a5c0', '#e0569b', '#ffe8d6', '#ffd9b8', '#f7b267', '#fff7d6', '#fff1b8', '#e3f4e4', '#cdeccf', '#8fcf9b', '#e1f2fb', '#bfe3f7', '#7fbde8', '#1f3a5f', '#d9d4e3', '#8a849c'];
export const BG_GRADIENTS = [
  ...GRADIENTS,
  { g: ['#fbd5e5', '#ffe8d6'], a: 90 }, { g: ['#bfe3f7', '#e6dbfb', '#fbd5e5'], a: 30 }, { g: ['#fff1b8', '#ffd9b8', '#f6a5c0'], a: 45 }, { g: ['#cdeccf', '#fff1b8'], a: 60 }, { g: ['#a98ee8', '#f6a5c0', '#ffd9b8'], a: 35 },
  { g: ['#6a4bc4', '#e0569b'], a: 45 }, { g: ['#1f3a5f', '#6a4bc4'], a: 50 }, { g: ['#2a2438', '#3f2a7a', '#e0569b'], a: 40 }, { g: ['#000000', '#3f2a7a'], a: 90 }, { g: ['#7fbde8', '#cdb9f5'], a: 30 },
  { g: ['#8fcf9b', '#bfe3f7'], a: 45 }, { g: ['#f7b267', '#e0569b'], a: 45 }, { g: ['#fbf8ff', '#f6f1ff'], a: 90 }, { g: ['#f4f1ec', '#fde8ef'], a: 60 },
];
// Patterns are drawn on the fly: p = pattern kind, c = [paper colour, ink colour].
export const PATTERN_KINDS = [['dots', 'Dots'], ['stripes', 'Stripes'], ['diagonal', 'Diagonal'], ['grid', 'Grid'], ['checks', 'Gingham'], ['waves', 'Waves'], ['confetti', 'Confetti'], ['hearts', 'Hearts'], ['stars', 'Stars'], ['flowers', 'Flowers'], ['zigzag', 'Zigzag'], ['scallop', 'Scallop']];
export const PATTERN_PALETTES = [['#f6f1ff', '#cdb9f5'], ['#ffffff', '#a98ee8'], ['#fde8ef', '#f6a5c0'], ['#fff7d6', '#f7b267'], ['#e1f2fb', '#7fbde8'], ['#e3f4e4', '#8fcf9b'], ['#3f2a7a', '#8e6fe0'], ['#2a2438', '#e0569b']];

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

export const MASKS = ['ellipse:circle', 'rounded', 'heart', 'star', 'hexagon', 'arch', 'blob', 'diamond', 'flower', 'burst', 'drop', 'cloud'].map((m) => m.split(':').pop());

export const STICKER_GROUPS = [
  { name: 'Flowers & nature', items: ['🌸', '🌷', '🪻', '🌹', '🌻', '🌼', '💐', '🌿', '🍃', '🍀', '🌵', '🌴', '🦋', '🐝', '🐚', '🕊️', '🌙', '⭐️', '☀️', '☁️', '🌈', '❄️'] },
  { name: 'Love & celebration', items: ['💜', '❤️', '🩷', '💕', '💖', '🫶', '💌', '💍', '🎀', '🎉', '🎊', '🎈', '🎂', '🎁', '🥂', '🍾', '👑', '✨', '🔥', '💫'] },
  { name: 'Food & drink', items: ['☕️', '🧁', '🍰', '🍪', '🍩', '🍓', '🍋', '🍑', '🍒', '🥐', '🍕', '🍷', '🍹', '🧋', '🍦', '🍫'] },
  { name: 'Home & shopping', items: ['🛍️', '🏷️', '🏡', '🕯️', '🧺', '🧵', '🧶', '📸', '📌', '📣', '💡', '🗓️', '✏️', '🎨', '💄', '👗'] },
  { name: 'People & gestures', items: ['👋', '👏', '🙌', '🙏', '👍', '💪', '🤍', '😊', '😍', '🥳', '😎', '🤗'] },
];
export const STICKERS = STICKER_GROUPS.flatMap((g) => g.items);

export const TEXT_STYLES = [
  { label: 'Add a heading', cls: 'ts-h', spec: { text: 'Add a heading', size: 0.085, weight: '700', font: 'system-ui' } },
  { label: 'Add a subheading', cls: 'ts-s', spec: { text: 'Add a subheading', size: 0.05, weight: '600', font: 'system-ui' } },
  { label: 'Add a little bit of body text', cls: 'ts-b', spec: { text: 'Add a little bit of body text', size: 0.03, weight: '400', font: 'system-ui' } },
];

export const TEXT_COMBOS = [
  { label: 'Elegant', sample: 'Elegant', font: 'Didot', css: 'font-family:Didot,"Bodoni 72",ui-serif,serif;font-style:italic', spec: { text: 'Elegant', size: 0.11, weight: '400', font: 'Didot', italic: true } },
  { label: 'Script', sample: 'With love', font: 'Snell Roundhand', css: 'font-family:"Snell Roundhand",cursive', spec: { text: 'With love', size: 0.12, weight: '700', font: 'Snell Roundhand' } },
  { label: 'Bold', sample: 'BIG NEWS', font: 'Futura', css: 'font-family:Futura,"Avenir Next",sans-serif;font-weight:700;letter-spacing:.06em', spec: { text: 'BIG NEWS', size: 0.1, weight: '700', font: 'Futura', spacing: 60 } },
  { label: 'Rounded', sample: 'hello!', font: 'SF Rounded', css: 'font-family:ui-rounded,system-ui;font-weight:700', spec: { text: 'hello!', size: 0.11, weight: '700', font: 'ui-rounded, "SF Pro Rounded", system-ui' } },
  { label: 'Typewriter', sample: 'Dear diary', font: 'American Typewriter', css: 'font-family:"American Typewriter",ui-monospace,monospace', spec: { text: 'Dear diary', size: 0.08, weight: '400', font: 'American Typewriter' } },
  { label: 'Spaced', sample: 'S T U D I O', font: 'Avenir Next', css: 'font-family:"Avenir Next",system-ui;letter-spacing:.3em;font-weight:500', spec: { text: 'STUDIO', size: 0.06, weight: '500', font: 'Avenir Next', spacing: 400 } },
  { label: 'Classic', sample: 'Est. 2024', font: 'Baskerville', css: 'font-family:Baskerville,ui-serif,serif', spec: { text: 'Est. 2024', size: 0.07, weight: '400', font: 'Baskerville' } },
  { label: 'Poster', sample: 'SALE', font: 'Impact', css: 'font-family:Impact,"Arial Black",sans-serif', spec: { text: 'SALE', size: 0.16, weight: '400', font: 'Impact' } },
  { label: 'Handwritten', sample: 'just for you', font: 'Bradley Hand', css: 'font-family:"Bradley Hand",cursive;font-weight:700', spec: { text: 'just for you', size: 0.08, weight: '700', font: 'Bradley Hand' } },
  { label: 'Chalk', sample: 'Today!', font: 'Chalkduster', css: 'font-family:Chalkduster,fantasy', spec: { text: 'Today!', size: 0.09, weight: '400', font: 'Chalkduster' } },
  { label: 'Engraved', sample: 'ATELIER', font: 'Copperplate', css: 'font-family:Copperplate,serif;letter-spacing:.12em', spec: { text: 'ATELIER', size: 0.07, weight: '400', font: 'Copperplate', spacing: 120 } },
  { label: 'Signature', sample: 'xo, Haley', font: 'Savoye LET', css: 'font-family:"Savoye LET","Snell Roundhand",cursive;font-size:24px', spec: { text: 'xo, Haley', size: 0.13, weight: '400', font: 'Savoye LET' } },
];

export const TEXT_EFFECTS = [['none', 'None'], ['shadow', 'Shadow'], ['lift', 'Lift'], ['outline', 'Outline'], ['hollow', 'Hollow'], ['highlight', 'Highlight'], ['glow', 'Glow'], ['echo', 'Echo']];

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
];
export const IMAGE_ADJUST = [
  ['brightness', 'Brightness', -50, 50, 100], ['contrast', 'Contrast', -50, 50, 100], ['saturation', 'Saturation', -100, 100, 100], ['vibrance', 'Vibrance', -100, 100, 100],
  ['warmth', 'Warmth', -100, 100, 100], ['hue', 'Tint', -100, 100, 100], ['blur', 'Blur', 0, 100, 200], ['sharpen', 'Sharpen', 0, 100, 100], ['pixelate', 'Pixelate', 0, 40, 1], ['noise', 'Grain', 0, 100, 0.2],
];
export const CROP_RATIOS = [['Free', 0], ['Original', -1], ['1:1', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['16:9', 16 / 9], ['9:16', 9 / 16], ['3:1', 3]];

const G = (a, b, ang = 45) => ({ g: [a, b], a: ang });
const SERIF = 'Didot';
const SANS = 'Avenir Next';

export const TEMPLATES = [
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

export const TEMPLATE_CATS = ['All', 'Social', 'Banners', 'Cards', 'Flyers'];
