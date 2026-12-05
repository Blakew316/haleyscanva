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

// Fonts that ship with macOS, so nothing needs to download.
export const FONTS = [
  { label: 'SF Pro', family: 'system-ui' },
  { label: 'SF Rounded', family: 'ui-rounded, "SF Pro Rounded", system-ui' },
  { label: 'New York', family: 'ui-serif, "New York", Georgia' },
  { label: 'SF Mono', family: 'ui-monospace, "SF Mono", Menlo' },
  { label: 'Helvetica Neue', family: 'Helvetica Neue' },
  { label: 'Avenir Next', family: 'Avenir Next' },
  { label: 'Futura', family: 'Futura' },
  { label: 'Gill Sans', family: 'Gill Sans' },
  { label: 'Optima', family: 'Optima' },
  { label: 'Didot', family: 'Didot' },
  { label: 'Bodoni 72', family: 'Bodoni 72' },
  { label: 'Baskerville', family: 'Baskerville' },
  { label: 'Hoefler Text', family: 'Hoefler Text' },
  { label: 'Palatino', family: 'Palatino' },
  { label: 'Georgia', family: 'Georgia' },
  { label: 'American Typewriter', family: 'American Typewriter' },
  { label: 'Copperplate', family: 'Copperplate' },
  { label: 'Snell Roundhand', family: 'Snell Roundhand' },
  { label: 'Savoye LET', family: 'Savoye LET' },
  { label: 'Zapfino', family: 'Zapfino' },
  { label: 'Bradley Hand', family: 'Bradley Hand' },
  { label: 'Noteworthy', family: 'Noteworthy' },
  { label: 'Marker Felt', family: 'Marker Felt' },
  { label: 'Chalkduster', family: 'Chalkduster' },
];

export const SWATCHES = [
  '#ffffff', '#f6f1ff', '#e6dbfb', '#cdb9f5', '#a98ee8', '#8e6fe0', '#6a4bc4', '#3f2a7a',
  '#000000', '#fbd5e5', '#f6a5c0', '#ffd9b8', '#fff1b8', '#cdeccf', '#bfe3f7', '#2a2438',
];

export const GRADIENTS = [
  { g: ['#efe6ff', '#fbd5e5'], a: 30 },
  { g: ['#cdb9f5', '#8e6fe0'], a: 45 },
  { g: ['#e6dbfb', '#bfe3f7'], a: 60 },
  { g: ['#f6a5c0', '#a98ee8'], a: 40 },
  { g: ['#ffd9b8', '#f6a5c0'], a: 35 },
  { g: ['#fff1b8', '#fbd5e5'], a: 50 },
  { g: ['#3f2a7a', '#8e6fe0'], a: 45 },
  { g: ['#2a2438', '#6a4bc4'], a: 60 },
  { g: ['#cdeccf', '#bfe3f7'], a: 45 },
  { g: ['#ffffff', '#e6dbfb'], a: 90 },
];

// Paths drawn in a 100 × 100 box.
export const SHAPES = [
  { id: 'rect', name: 'Square', kind: 'rect' },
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
  { id: 'line', name: 'Line', kind: 'line' },
  { id: 'arrow', name: 'Arrow', d: 'M4 42 H66 V22 L98 50 L66 78 V58 H4 Z' },
  { id: 'flower', name: 'Flower', d: 'M50 50 C36 30 38 8 50 6 C62 8 64 30 50 50 C70 36 92 38 94 50 C92 62 70 64 50 50 C64 70 62 92 50 94 C38 92 36 70 50 50 C30 64 8 62 6 50 C8 38 30 36 50 50 Z' },
  { id: 'cloud', name: 'Cloud', d: 'M28 80 C12 80 4 70 4 59 C4 48 12 40 23 39 C25 24 37 14 51 14 C64 14 75 22 79 35 C90 36 97 45 97 57 C97 70 88 80 74 80 Z' },
];

export const STICKERS = ['🌸', '🌷', '🪻', '💜', '✨', '⭐️', '🦋', '🌙', '☁️', '🌈', '🎀', '🎉', '🎂', '🥂', '☕️', '🧁', '🍓', '🍋', '🌿', '🍃', '🐚', '🕊️', '💐', '🎈', '📸', '💌', '👑', '🔥', '❤️', '🫶', '👋', '🛍️'];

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
];

export const IMAGE_PRESETS = [
  { name: 'Original', fx: {} },
  { name: 'Vivid', fx: { saturation: 0.35, contrast: 0.12 } },
  { name: 'Warm', fx: { warmth: 0.6, saturation: 0.1 } },
  { name: 'Cool', fx: { warmth: -0.6 } },
  { name: 'Soft', fx: { contrast: -0.15, brightness: 0.08, saturation: -0.15 } },
  { name: 'Mono', fx: { gray: true, contrast: 0.1 } },
  { name: 'Sepia', fx: { sepia: true } },
  { name: 'Drama', fx: { contrast: 0.35, saturation: -0.2, brightness: -0.05 } },
];

const G = (a, b, ang = 45) => ({ g: [a, b], a: ang });
const SERIF = 'Didot';
const SANS = 'Avenir Next';

export const TEMPLATES = [
  {
    id: 'shop', name: 'Shop Banner', w: 1200, h: 300, bg: G('#efe6ff', '#fbd5e5', 20),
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
    id: 'sale', name: 'Sale Post', w: 1080, h: 1080, bg: '#f3ecff',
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
    id: 'birthday', name: 'Birthday Invite', w: 1080, h: 1920, bg: G('#ffe8d6', '#fbd5e5', 80),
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
    id: 'channel', name: 'Channel Banner', w: 2560, h: 1440, bg: G('#2a2438', '#6a4bc4', 35),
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
    id: 'quote', name: 'Quote Cover', w: 1640, h: 924, bg: '#fbf8ff',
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
    id: 'bake', name: 'Bake Sale Flyer', w: 1275, h: 1650, bg: '#fff7ec',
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
    id: 'announce', name: 'Announcement', w: 1080, h: 1350, bg: G('#e6dbfb', '#bfe3f7', 60),
    items: [
      { t: 'rect', x: 90, y: 90, w: 900, h: 1170, rx: 48, fill: '#ffffff', opacity: 0.82 },
      { t: 'text', x: 150, y: 220, w: 780, text: 'SOMETHING NEW', size: 34, font: SANS, weight: '700', fill: '#8e6fe0', align: 'center', spacing: 500 },
      { t: 'text', x: 150, y: 360, w: 780, text: 'We’re\nopening\nsoon', size: 170, font: SERIF, fill: '#2a2438', align: 'center', lh: 1.02 },
      { t: 'rect', x: 480, y: 960, w: 120, h: 5, rx: 2.5, fill: '#a98ee8' },
      { t: 'text', x: 150, y: 1020, w: 780, text: 'Doors open March 1st\n12 Wisteria Lane', size: 42, font: SANS, fill: '#6a4bc4', align: 'center', lh: 1.5 },
    ],
  },
  {
    id: 'thanks', name: 'Thank You Card', w: 1500, h: 1050, bg: '#f6f1ff',
    items: [
      { t: 'circle', x: -130, y: -130, r: 260, fill: '#cdb9f5', opacity: 0.6 },
      { t: 'circle', x: 1180, y: 700, r: 300, fill: '#fbd5e5', opacity: 0.8 },
      { t: 'shape', shape: 'heart', x: 700, y: 170, w: 100, h: 100, fill: '#f6a5c0' },
      { t: 'text', x: 150, y: 320, w: 1200, text: 'Thank you', size: 260, font: 'Snell Roundhand', weight: '700', fill: '#6a4bc4', align: 'center' },
      { t: 'text', x: 150, y: 680, w: 1200, text: 'FOR BEING SO WONDERFUL', size: 40, font: SANS, weight: '600', fill: '#3f2a7a', align: 'center', spacing: 420 },
    ],
  },
];
