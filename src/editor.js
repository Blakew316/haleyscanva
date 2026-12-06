import * as fabric from 'fabric';
import { SHAPES, IMAGE_PRESETS } from './data.js';
import { patternTile, patternCss } from './patterns.js';
import { ensureFont, fontsIn } from './fonts.js';

const ACCENT = '#8e6fe0';
const PROPS = ['id', 'name', 'locked', 'isBg', 'fx', 'radius', 'mask', 'effect', 'fillSpec', 'frame', 'curve'];
const uid = () => Math.random().toString(36).slice(2, 10);
const coarse = () => matchMedia('(pointer: coarse)').matches;

Object.assign(fabric.InteractiveFabricObject.ownDefaults, {
  cornerStyle: 'circle',
  cornerColor: '#ffffff',
  cornerStrokeColor: ACCENT,
  borderColor: ACCENT,
  cornerSize: 11,
  touchCornerSize: 30,
  transparentCorners: false,
  borderScaleFactor: 1.5,
  strokeUniform: true,
});

// Curved text sits on one line along its arc, and its box has to enclose the whole arc.
const flatInit = fabric.Textbox.prototype.initDimensions;
fabric.Textbox.prototype.initDimensions = function initDimensions() {
  const curved = this.curve && this.path;
  if (curved) this.width = 1e5;
  flatInit.call(this);
  if (curved) {
    const pad = this.fontSize * 2.4;
    this.width = this.path.width + pad;
    this.height = this.path.height + pad;
  }
};

// A fill is a colour string, a gradient { g: [colours], a: angle } or a pattern { p: kind, c: [paper, ink] }.
export function toFill(f, tile = 120) {
  if (!f || typeof f === 'string' || f instanceof fabric.Gradient || f instanceof fabric.Pattern) return f;
  if (f.p) return new fabric.Pattern({ source: patternTile(f.p, f.c, tile), repeat: 'repeat' });
  const stops = f.g.map((color, i) => ({ offset: i / (f.g.length - 1), color }));
  if (f.r) return new fabric.Gradient({ type: 'radial', gradientUnits: 'percentage', coords: { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.75 }, colorStops: stops });
  const r = (f.a * Math.PI) / 180;
  const cx = Math.cos(r) / 2;
  const cy = Math.sin(r) / 2;
  return new fabric.Gradient({
    type: 'linear',
    gradientUnits: 'percentage',
    coords: { x1: 0.5 - cx, y1: 0.5 - cy, x2: 0.5 + cx, y2: 0.5 + cy },
    colorStops: stops,
  });
}

export function fillCss(f) {
  if (!f) return 'transparent';
  if (typeof f === 'string') return f;
  if (f.p) return patternCss(f);
  if (f.g) return f.r ? `radial-gradient(circle, ${f.g.join(', ')})` : `linear-gradient(${f.a + 90}deg, ${f.g.join(', ')})`;
  if (f.colorStops) {
    const { x1, y1, x2, y2 } = f.coords;
    const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 90;
    return `linear-gradient(${a}deg, ${[...f.colorStops].sort((p, q) => p.offset - q.offset).map((s) => s.color).join(', ')})`;
  }
  return '#ddd';
}

/** The plain description of a fill, so the interface can show what is selected. */
export function fillSpecOf(o) {
  const f = o?.fill;
  if (!f || typeof f === 'string') return f || null;
  if (o.fillSpec) return o.fillSpec;
  if (f.colorStops) {
    const { x1, y1, x2, y2 } = f.coords;
    return { g: [...f.colorStops].sort((p, q) => p.offset - q.offset).map((s) => s.color), a: Math.round((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI) };
  }
  return null;
}

const FRAME_FILL = '#e6dbfb';
const shapeDef = (id) => SHAPES.find((s) => s.id === id) || SHAPES[0];
const dashFor = (style, w) => (style === 'dashed' ? [w * 3, w * 2.2] : style === 'dotted' ? [0.01, w * 2.2] : null);

function makeShape(shapeId, { x = 0, y = 0, w = 200, h = 200, fill = ACCENT, opacity = 1 } = {}) {
  const def = shapeDef(shapeId);
  const base = { left: x, top: y, fill: toFill(fill), opacity, name: def.name, strokeWidth: 0 };
  if (typeof fill === 'object') base.fillSpec = fill;
  if (def.kind === 'rect') { const r = ((def.rx || 0) / 100) * Math.min(w, h); return new fabric.Rect({ ...base, width: w, height: h, rx: r, ry: r }); }
  if (def.kind === 'ellipse') return new fabric.Ellipse({ ...base, rx: w / 2, ry: h / 2 });
  if (def.kind === 'line') {
    const sw = Math.max(4, Math.round(w / 50));
    return new fabric.Line([0, 0, w, 0], { left: x, top: y, stroke: typeof fill === 'string' ? fill : ACCENT, strokeWidth: sw, strokeLineCap: 'round', strokeDashArray: dashFor(def.dash, sw), fill: null, opacity, name: def.name, padding: 8 });
  }
  const p = new fabric.Path(def.d, base);
  p.set({ scaleX: w / p.width, scaleY: h / p.height });
  return p;
}

function makeText(s, x, y, w) {
  const t = new fabric.Textbox(s.text, {
    left: x, top: y, width: w,
    fontSize: s.size, fontFamily: s.font || 'system-ui', fontWeight: s.weight || '400',
    fontStyle: s.italic ? 'italic' : 'normal', fill: toFill(s.fill || '#2a2438'),
    textAlign: s.align || 'left', charSpacing: s.spacing || 0, lineHeight: s.lh || 1.16,
  });
  if (typeof s.fill === 'object') t.fillSpec = s.fill;
  if (s.shadow) t.set('shadow', new fabric.Shadow({ color: s.shadow[0], blur: s.shadow[1] || 0, offsetX: s.shadow[2] || 0, offsetY: s.shadow[3] ?? 0 }));
  if (s.stroke) t.set({ stroke: s.stroke, strokeWidth: s.sw || 2, paintFirst: 'stroke', strokeLineJoin: 'round' });
  if (s.underline) t.set('underline', true);
  if (s.fit) { // shrink until the words sit on the lines they were written on
    const want = s.text.split('\n').length;
    for (let i = 0; i < 40 && t.textLines.length > want; i++) { t.set('fontSize', t.fontSize * 0.95); t.initDimensions(); }
  }
  return t;
}

export function buildItems(items) {
  return items.map((it) => {
    let o;
    if (it.t === 'text') o = makeText(it, it.x, it.y, it.w);
    else if (it.t === 'circle') o = new fabric.Ellipse({ left: it.x, top: it.y, rx: it.r, ry: it.r, fill: toFill(it.fill), strokeWidth: 0, name: 'Circle' });
    else if (it.t === 'rect') o = new fabric.Rect({ left: it.x, top: it.y, width: it.w, height: it.h, rx: it.rx || 0, ry: it.rx || 0, fill: toFill(it.fill), stroke: it.stroke, strokeWidth: it.sw || 0, name: 'Rectangle' });
    else if (it.t === 'frame') { o = makeShape(it.shape, { ...it, fill: it.fill || FRAME_FILL }); o.set({ frame: it.shape, name: 'Frame' }); }
    else o = makeShape(it.shape, it);
    if (it.stroke && it.t !== 'text' && it.t !== 'rect') o.set({ stroke: it.stroke, strokeWidth: it.sw || 2 });
    o.set({ opacity: it.opacity ?? 1, angle: it.angle || 0, id: uid() });
    return o;
  });
}

const tileFor = (w, h) => Math.max(48, Math.min(240, Math.round(Math.min(w, h) / 9)));

export function makeBg(w, h, fill) {
  return new fabric.Rect({ left: 0, top: 0, width: w, height: h, fill: toFill(fill, tileFor(w, h)), fillSpec: typeof fill === 'object' ? fill : undefined, isBg: true, selectable: false, evented: false, strokeWidth: 0, hoverCursor: 'default' });
}

export async function renderTemplateThumb(t, max = 360) {
  const el = document.createElement('canvas');
  await fontsIn(t.items);
  const sc = new fabric.StaticCanvas(el, { width: t.w, height: t.h, enableRetinaScaling: false });
  sc.add(makeBg(t.w, t.h, t.bg), ...buildItems(t.items));
  const url = sc.toDataURL({ format: 'png', multiplier: max / Math.max(t.w, t.h) });
  sc.dispose();
  return url;
}

/** Lighten (amount > 0) or darken (amount < 0) a hex color. */
function shade(hex, amount) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return amount < 0 ? '#2a2438' : '#cdb9f5';
  const mix = amount < 0 ? 0 : 255;
  const k = Math.abs(amount);
  return `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + mix * k).toString(16).padStart(2, '0')).join('')}`;
}

const walk = (objs, fn) => { for (const o of objs) { fn(o); if (o.objects) walk(o.objects, fn); } };

export class Editor {
  constructor(canvasEl, stageEl, shadowEl, on) {
    this.stage = stageEl;
    this.shadow = shadowEl;
    this.on = on;
    this.w = 1080;
    this.h = 1080;
    this.undoStack = [];
    this.redoStack = [];
    this.guides = [];
    this.srcs = new Map(); // photo data kept once, however many undo steps refer to it
    this.busy = false;
    const c = (this.c = new fabric.Canvas(canvasEl, {
      preserveObjectStacking: true,
      controlsAboveOverlay: true,
      selectionColor: 'rgba(142,111,224,.12)',
      selectionBorderColor: ACCENT,
      selectionLineWidth: 1,
      stopContextMenu: false,
      fireRightClick: true,
      targetFindTolerance: coarse() ? 14 : 6,
    }));

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(stageEl);

    const sel = () => { if (!this.pickHold) this.on.selection?.(); };
    c.on('selection:created', sel);
    c.on('selection:updated', sel);
    c.on('selection:cleared', sel);
    c.on('object:modified', () => { this.clearGuides(); this.commit(); this.on.selection?.(); });
    c.on('text:changed', () => this.on.change?.());
    c.on('text:editing:exited', (e) => { const o = e.target; if (o?.curve) { const at = o.getCenterPoint(); this.applyCurve(o); o.setPositionByOrigin(at, 'center', 'center'); o.setCoords(); } this.commit(); });
    c.on('object:moving', (e) => { this.moving = true; this.snap(e.target); this.on.move?.(); });
    c.on('object:scaling', () => { this.moving = true; if (this.cropping) this.updateCropPreview(); this.on.move?.(); });
    c.on('object:rotating', (e) => {
      this.moving = true;
      // Settle on eighth turns when close, the way Keynote does.
      const a = ((e.target.angle % 360) + 360) % 360;
      const near = Math.round(a / 45) * 45;
      if (Math.abs(a - near) < 3) e.target.rotate(near % 360);
      this.on.move?.();
    });
    c.on('mouse:up', () => { this.clearGuides(); if (this.moving) { this.moving = false; this.on.move?.(); } });
    c.on('after:render', () => { this.syncShadow(); this.drawGuides(); });
    c.on('path:created', (e) => { e.path.set({ id: uid(), name: 'Drawing' }); this.commit(); });
    c.on('mouse:wheel', (opt) => {
      const e = opt.e;
      e.preventDefault();
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey) this.zoomAt(e.offsetX, e.offsetY, c.getZoom() * Math.exp(-e.deltaY * 0.01));
      else { c.relativePan(new fabric.Point(-e.deltaX, -e.deltaY)); this.viewChanged(); }
    });
    c.on('mouse:down', (opt) => {
      if (this.spaceDown || opt.e.button === 1) {
        this.panning = { x: opt.e.clientX, y: opt.e.clientY };
        c.selection = false;
        c.setCursor('grabbing');
      } else if (this.picking) {
        // Tapping empty canvas would normally deselect; keep the photo being edited selected.
        if (this.pickTarget && c.getActiveObject() !== this.pickTarget && c.contains(this.pickTarget)) c.setActiveObject(this.pickTarget);
        this.pickHold = false;
        if (!this.gesturing && !opt.e.button) this.picking(c.getScenePoint(opt.e));
      }
    });
    c.on('mouse:down:before', () => { if (this.picking) this.pickHold = true; });
    c.on('mouse:up', () => { this.pickHold = false; });
    c.on('mouse:move', (opt) => {
      if (!this.panning) return;
      c.relativePan(new fabric.Point(opt.e.clientX - this.panning.x, opt.e.clientY - this.panning.y));
      this.panning = { x: opt.e.clientX, y: opt.e.clientY };
      c.setCursor('grabbing');
      this.viewChanged();
    });
    c.on('mouse:up', () => { if (this.panning) { this.panning = null; c.selection = !this.cropping && !this.spaceDown; } });
    this.wireTouch();
  }

  // Two fingers pan and pinch-zoom the page; one finger selects and moves things.
  wireTouch() {
    const el = this.stage;
    let g = null;
    const mid = (t) => { const r = el.getBoundingClientRect(); return { x: (t[0].clientX + t[1].clientX) / 2 - r.left, y: (t[0].clientY + t[1].clientY) / 2 - r.top, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1 }; };
    const start = (e) => {
      if (e.touches.length < 2) return;
      e.preventDefault();
      e.stopPropagation();
      const c = this.c;
      const t = c._currentTransform;
      if (t) { // undo whatever the first finger had begun
        t.target.set({ left: t.original.left, top: t.original.top, scaleX: t.original.scaleX, scaleY: t.original.scaleY, angle: t.original.angle });
        t.target.setCoords();
        c._currentTransform = null;
      }
      c._groupSelector = null;
      c._isCurrentlyDrawing = false;
      g = { ...mid(e.touches), z: c.getZoom() };
      this.gesturing = true;
    };
    const move = (e) => {
      if (!g || e.touches.length < 2) return;
      e.preventDefault();
      e.stopPropagation();
      const m = mid(e.touches);
      this.c.relativePan(new fabric.Point(m.x - g.x, m.y - g.y));
      this.zoomAt(m.x, m.y, this.c.getZoom() * (m.d / g.d));
      g.x = m.x;
      g.y = m.y;
      g.d = m.d;
    };
    const end = (e) => {
      if (!g) return;
      if (e.touches.length < 2) { g = null; setTimeout(() => (this.gesturing = false), 80); this.c.requestRenderAll(); }
      e.stopPropagation();
    };
    el.addEventListener('touchstart', start, { capture: true, passive: false });
    el.addEventListener('touchmove', move, { capture: true, passive: false });
    el.addEventListener('touchend', end, { capture: true });
    el.addEventListener('touchcancel', end, { capture: true });
    // Safari's own pinch gesture would zoom the whole window.
    el.addEventListener('gesturestart', (e) => e.preventDefault());
  }

  setPan(on) {
    this.spaceDown = on;
    this.c.selection = !on && !this.cropping && !this.picking;
    this.c.skipTargetFind = on || !!this.picking;
    this.c.defaultCursor = on ? 'grab' : this.picking ? 'crosshair' : 'default';
    this.c.setCursor(this.c.defaultCursor);
  }

  dispose() {
    this.ro.disconnect();
    this.c.dispose();
  }

  // ---------- document ----------
  get bg() { return this.c.getObjects().find((o) => o.isBg); }
  objects() { return this.c.getObjects().filter((o) => !o.isBg && !o.helper); }
  active() { return this.cropping ? null : this.c.getActiveObject(); }
  targets() {
    const a = this.active();
    if (!a) return [];
    return a instanceof fabric.ActiveSelection ? a.getObjects() : [a];
  }
  kind(o = this.active()) {
    if (!o) return 'none';
    if (o instanceof fabric.ActiveSelection) return 'multi';
    if (o instanceof fabric.Textbox) return 'text';
    if (o instanceof fabric.FabricImage) return 'image';
    if (o instanceof fabric.Group) return 'group';
    if (o instanceof fabric.Line) return 'line';
    if (o.name === 'Drawing' || o.name === 'Icon') return 'drawing';
    if (o.frame) return 'frame';
    return 'shape';
  }

  setSize(w, h) {
    this.w = w;
    this.h = h;
    this.c.clipPath = new fabric.Rect({ left: 0, top: 0, width: w, height: h, strokeWidth: 0 });
    const bg = this.bg;
    if (bg) {
      bg.set({ width: w, height: h });
      if (bg.fillSpec?.p) bg.set('fill', toFill(bg.fillSpec, tileFor(w, h)));
      bg.setCoords();
    }
  }

  async load(doc) {
    this.busy = true;
    this.c.discardActiveObject();
    this.c.remove(...this.c.getObjects());
    this.setSize(doc.w, doc.h);
    await fontsIn(doc.objects);
    const objs = doc.objects?.length ? await fabric.util.enlivenObjects(doc.objects) : [makeBg(doc.w, doc.h, doc.bg || '#ffffff')];
    objs.forEach((o) => this.prep(o));
    this.c.add(...objs);
    if (!this.bg) this.c.insertAt(0, makeBg(doc.w, doc.h, '#ffffff'));
    this.busy = false;
    this.c.requestRenderAll();
  }

  prep(o) {
    if (o.isBg) { o.set({ selectable: false, evented: false }); return; }
    o.id ||= uid();
    this.applyLock(o);
  }

  applyLock(o) {
    const l = !!o.locked;
    o.set({ lockMovementX: l, lockMovementY: l, lockScalingX: l, lockScalingY: l, lockRotation: l, hasControls: !l, editable: !l, hoverCursor: l ? 'default' : null });
  }

  /** Plain data for the whole design, ready to store. */
  serialize() {
    // Through the canvas, so things inside a multi-selection are saved with page coordinates.
    return this.c.toObject(PROPS).objects;
  }

  // Undo steps share photo data instead of each carrying its own copy.
  snapshot() {
    const objects = this.serialize();
    walk(objects, (o) => {
      if (typeof o.src === 'string' && o.src.startsWith('data:')) {
        let key = [...this.srcs.entries()].find(([, v]) => v === o.src)?.[0];
        if (!key) { key = `src:${this.srcs.size}`; this.srcs.set(key, o.src); }
        o.src = key;
      }
    });
    return JSON.stringify({ w: this.w, h: this.h, objects });
  }

  unpack(snap) {
    const doc = JSON.parse(snap);
    walk(doc.objects, (o) => { if (this.srcs.has(o.src)) o.src = this.srcs.get(o.src); });
    return doc;
  }

  reset() {
    this.undoStack = [this.snapshot()];
    this.redoStack = [];
  }

  commit() {
    if (this.busy || this.cropping) return;
    const snap = this.snapshot();
    if (snap === this.undoStack[this.undoStack.length - 1]) return;
    this.undoStack.push(snap);
    if (this.undoStack.length > 80) this.undoStack.shift();
    this.redoStack = [];
    this.c.requestRenderAll();
    this.on.change?.();
  }

  canUndo() { return this.undoStack.length > 1; }
  canRedo() { return this.redoStack.length > 0; }

  async undo() {
    if (!this.canUndo() || this.busy || this.cropping) return;
    this.redoStack.push(this.undoStack.pop());
    await this.restore(this.undoStack[this.undoStack.length - 1]);
  }
  async redo() {
    if (!this.canRedo() || this.busy || this.cropping) return;
    const s = this.redoStack.pop();
    this.undoStack.push(s);
    await this.restore(s);
  }
  async restore(snap) {
    const doc = this.unpack(snap);
    const sizeChanged = doc.w !== this.w || doc.h !== this.h;
    await this.load(doc);
    if (sizeChanged) this.fit();
    this.on.selection?.();
    this.on.change?.();
  }

  // ---------- view ----------
  resize() {
    const { clientWidth: w, clientHeight: h } = this.stage;
    if (!w || !h) return;
    const first = !this.sized;
    this.c.setDimensions({ width: w, height: h });
    this.sized = true;
    if (first || this.fitted) this.fit();
    else this.on.move?.();
  }

  /** Slide the page so the selected object is on screen (used while the keyboard is up). */
  reveal(o = this.active()) {
    if (!o) return;
    const { clientWidth: cw, clientHeight: ch } = this.stage;
    const v = [...this.c.viewportTransform];
    const b = o.getBoundingRect();
    const m = 12;
    const [l, t, r, d] = [b.left * v[0] + v[4], b.top * v[3] + v[5], (b.left + b.width) * v[0] + v[4], (b.top + b.height) * v[3] + v[5]];
    let [dx, dy] = [0, 0];
    if (d > ch - m) dy = ch - m - d;
    if (t + dy < m) dy = m - t;
    if (r > cw - m) dx = cw - m - r;
    if (l + dx < m) dx = m - l;
    if (!dx && !dy) return;
    v[4] += dx; v[5] += dy;
    const fitted = this.fitted;
    this.c.setViewportTransform(v);
    this.viewChanged();
    this.revealed = fitted;
  }

  fit() {
    const { clientWidth: cw, clientHeight: ch } = this.stage;
    const pad = cw < 700 ? 40 : 96;
    const z = Math.max(0.02, Math.min((cw - pad) / this.w, (ch - pad) / this.h, 2));
    this.c.setViewportTransform([z, 0, 0, z, (cw - this.w * z) / 2, (ch - this.h * z) / 2]);
    this.fitted = true;
    this.on.zoom?.();
    this.on.move?.();
  }

  zoomAt(x, y, z) {
    this.c.zoomToPoint(new fabric.Point(x, y), Math.min(8, Math.max(0.03, z)));
    this.viewChanged();
  }

  viewChanged() {
    this.fitted = false;
    this.on.zoom?.();
    this.on.move?.();
  }

  zoomBy(f) { this.zoomAt(this.stage.clientWidth / 2, this.stage.clientHeight / 2, this.c.getZoom() * f); }
  zoomTo(z) { this.zoomAt(this.stage.clientWidth / 2, this.stage.clientHeight / 2, z); }
  zoom() { return this.c.getZoom(); }

  syncShadow() {
    const v = this.c.viewportTransform;
    Object.assign(this.shadow.style, { transform: `translate(${v[4]}px, ${v[5]}px)`, width: `${this.w * v[0]}px`, height: `${this.h * v[0]}px` });
  }

  /** Where the selection sits on screen, for the floating action bar. */
  selBox() {
    const a = this.active();
    if (!a || this.moving || a.isEditing || this.gesturing) return null;
    const r = a.getBoundingRect();
    const v = this.c.viewportTransform;
    return { left: r.left * v[0] + v[4], top: r.top * v[3] + v[5], width: r.width * v[0], height: r.height * v[3] };
  }

  // ---------- snapping ----------
  snap(t) {
    if (this.cropping) { this.updateCropPreview(); return; }
    const tol = (coarse() ? 10 : 6) / this.c.getZoom();
    const r = t.getBoundingRect();
    const xs = [0, this.w / 2, this.w];
    const ys = [0, this.h / 2, this.h];
    const moving = new Set(t instanceof fabric.ActiveSelection ? t.getObjects() : [t]);
    for (const o of this.objects()) {
      if (moving.has(o) || !o.visible) continue;
      const b = o.getBoundingRect();
      xs.push(b.left, b.left + b.width / 2, b.left + b.width);
      ys.push(b.top, b.top + b.height / 2, b.top + b.height);
    }
    const best = (points, cands) => {
      let hit = null;
      for (const p of points) for (const cnd of cands) {
        const d = cnd - p;
        if (Math.abs(d) < tol && (!hit || Math.abs(d) < Math.abs(hit.d))) hit = { d, at: cnd };
      }
      return hit;
    };
    const hx = best([r.left, r.left + r.width / 2, r.left + r.width], xs);
    const hy = best([r.top, r.top + r.height / 2, r.top + r.height], ys);
    this.guides = [];
    if (hx) { t.set('left', t.left + hx.d); this.guides.push({ x: hx.at }); }
    if (hy) { t.set('top', t.top + hy.d); this.guides.push({ y: hy.at }); }
    if (hx || hy) t.setCoords();
  }

  clearGuides() {
    if (this.guides.length) { this.guides = []; this.c.requestRenderAll(); }
  }

  drawGuides() {
    if (!this.guides.length) return;
    const ctx = this.c.getContext();
    const v = this.c.viewportTransform;
    const r = this.c.getRetinaScaling();
    ctx.save();
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.strokeStyle = '#e0569b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const g of this.guides) {
      if (g.x != null) { const x = Math.round(g.x * v[0] + v[4]) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, this.c.height); }
      else { const y = Math.round(g.y * v[3] + v[5]) + 0.5; ctx.moveTo(0, y); ctx.lineTo(this.c.width, y); }
    }
    ctx.stroke();
    ctx.restore();
  }

  // ---------- adding ----------
  place(o, select = true) {
    o.id = uid();
    this.c.add(o);
    if (select) this.c.setActiveObject(o);
    this.commit();
    return o;
  }

  center(o) {
    const r = o.getBoundingRect();
    o.set({ left: o.left + (this.w - r.width) / 2 - r.left, top: o.top + (this.h - r.height) / 2 - r.top });
    o.setCoords();
  }

  addText(spec) {
    const base = Math.min(this.w, this.h * 1.6);
    const size = Math.max(12, Math.round(base * spec.size));
    const width = Math.min(this.w * 0.8, Math.max(size * 3, spec.text.length * size * 0.62));
    const t = makeText({ ...spec, size, align: spec.align || 'center' }, 0, 0, width);
    this.center(t);
    this.refont(t, true);
    return this.place(t);
  }

  addShape(id) {
    const def = shapeDef(id);
    const s = Math.round(Math.min(this.w, this.h) * 0.3);
    const o = makeShape(id, { w: def.kind === 'line' ? s * 1.6 : s * (def.wide ? 1.5 : 1), h: s / (def.wide ? 1.5 : 1), fill: ACCENT });
    this.center(o);
    return this.place(o);
  }

  addSticker(emoji) {
    const size = Math.round(Math.min(this.w, this.h) * 0.18);
    const t = new fabric.Textbox(emoji, { fontSize: size, fontFamily: 'system-ui', textAlign: 'center', width: size * 1.4, name: 'Sticker' });
    this.center(t);
    return this.place(t);
  }

  /** An empty photo frame: tap a photo while it is selected and the photo drops into the shape. */
  addFrame(id) {
    const def = shapeDef(id);
    const s = Math.round(Math.min(this.w, this.h) * 0.42);
    const o = makeShape(id, { w: s * (def.wide ? 1.5 : 1), h: s / (def.wide ? 1.5 : 1), fill: FRAME_FILL });
    o.set({ frame: id, name: 'Frame' });
    this.center(o);
    return this.place(o);
  }

  /** Put a photo into a frame (an empty one, or one that already holds a photo). */
  async fillFrame(frame, url) {
    if (frame instanceof fabric.FabricImage) { this.c.setActiveObject(frame); await this.replaceImage(url, true); return frame; }
    const img = await fabric.FabricImage.fromURL(url);
    const [fw, fh] = [frame.getScaledWidth(), frame.getScaledHeight()];
    const want = fw / fh;
    let [w, h] = [img.width, img.height];
    if (w / h > want) w = h * want; else h = w / want;
    img.set({ cropX: (img.width - w) / 2, cropY: (img.height - h) / 2, width: w, height: h, scaleX: fw / w, scaleY: fh / h, angle: frame.angle, opacity: frame.opacity, name: 'Photo', frame: frame.frame, mask: frame.frame, id: uid() });
    img.setPositionByOrigin(frame.getCenterPoint(), 'center', 'center');
    this.applyClip(img);
    img.setCoords();
    const at = this.c.getObjects().indexOf(frame);
    this.c.remove(frame);
    this.c.insertAt(at, img);
    this.c.setActiveObject(img);
    this.commit();
    this.on.selection?.();
    return img;
  }

  /** A line icon from the icon library: one path, drawn with a stroke so its color and weight can change. */
  addIcon(d, name = 'Icon') {
    const size = Math.round(Math.min(this.w, this.h) * 0.22);
    const o = new fabric.Path(d, { fill: null, stroke: '#2a2438', strokeWidth: 2, strokeLineCap: 'round', strokeLineJoin: 'round', strokeUniform: false, name: 'Icon', iconName: name });
    const k = size / 24;
    o.set({ scaleX: k, scaleY: k });
    this.center(o);
    return this.place(o);
  }

  async addImage(url, at) {
    const sel = this.active();
    if (sel?.frame && !at) return this.fillFrame(sel, url);
    const img = await fabric.FabricImage.fromURL(url);
    const s = Math.min((this.w * 0.7) / img.width, (this.h * 0.7) / img.height, 1);
    img.set({ scaleX: s, scaleY: s, name: 'Photo' });
    if (at) {
      const p = fabric.util.transformPoint(new fabric.Point(at.x, at.y), fabric.util.invertTransform(this.c.viewportTransform));
      img.set({ left: p.x - img.getScaledWidth() / 2, top: p.y - img.getScaledHeight() / 2 });
    } else this.center(img);
    return this.place(img);
  }

  /** Replace the whole design with a built-in template or one of her saved ones. */
  async applyTemplate(t) {
    this.busy = true;
    this.c.discardActiveObject();
    this.c.remove(...this.c.getObjects());
    this.setSize(t.w, t.h);
    await fontsIn(t.objects || t.items);
    if (t.objects) {
      const objs = await fabric.util.enlivenObjects(JSON.parse(JSON.stringify(t.objects)));
      objs.forEach((o) => { if (!o.isBg) o.id = uid(); this.prep(o); });
      this.c.add(...objs);
    } else this.c.add(makeBg(t.w, t.h, t.bg), ...buildItems(t.items));
    if (!this.bg) this.c.insertAt(0, makeBg(t.w, t.h, '#ffffff'));
    this.busy = false;
    this.fit();
    this.commit();
    this.on.selection?.();
  }

  resizeDoc(w, h) {
    // Keep the artwork centred and scaled to the new page.
    const s = Math.min(w / this.w, h / this.h);
    const dx = (w - this.w * s) / 2;
    const dy = (h - this.h * s) / 2;
    this.c.discardActiveObject();
    for (const o of this.objects()) {
      o.set({ left: o.left * s + dx, top: o.top * s + dy, scaleX: o.scaleX * s, scaleY: o.scaleY * s });
      o.setCoords();
    }
    this.setSize(w, h);
    const photo = this.bgPhoto();
    if (photo) { // a background photo keeps covering the page
      const k = Math.max(w / photo.width, h / photo.height);
      photo.set({ scaleX: k, scaleY: k, left: (w - photo.width * k) / 2, top: (h - photo.height * k) / 2 });
      photo.setCoords();
    }
    this.fit();
    this.commit();
    this.on.selection?.();
  }

  // ---------- drawing ----------
  setDraw(opts) {
    const c = this.c;
    c.isDrawingMode = !!opts;
    this.drawing = !!opts;
    if (!opts) return;
    c.discardActiveObject();
    const b = new fabric.PencilBrush(c);
    b.color = opts.color;
    b.width = opts.size;
    b.decimate = 2;
    b.strokeLineCap = b.strokeLineJoin = 'round';
    c.freeDrawingBrush = b;
    c.requestRenderAll();
  }

  // ---------- editing ----------
  /** Redraw a text box once its bundled font has arrived (it is measured with a stand-in until then). */
  refont(o, recenter = false) {
    if (!(o instanceof fabric.Textbox)) return;
    ensureFont(o.fontFamily, o.fontWeight, o.fontStyle).then((web) => {
      if (!web || !o.canvas) return;
      const c = o.getCenterPoint();
      if (o.curve) this.applyCurve(o); else o.initDimensions();
      if (recenter || o.curve) o.setPositionByOrigin(c, 'center', 'center');
      o.setCoords();
      o.dirty = true;
      this.c.requestRenderAll();
      this.on.move?.();
    });
  }

  set(props, final = true) {
    const font = 'fontFamily' in props || 'fontWeight' in props || 'fontStyle' in props;
    for (const o of this.targets()) {
      for (const [k, v] of Object.entries(props)) {
        if (k === 'fill') o.fillSpec = v && typeof v === 'object' ? v : undefined;
        o.set(k, k === 'fill' || k === 'stroke' ? toFill(v) : v);
      }
      if (o.curve && (font || 'fontSize' in props || 'charSpacing' in props || 'text' in props)) this.applyCurve(o);
      o.setCoords();
      if (font) this.refont(o);
    }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  setBg(fill, final = true) {
    const bg = this.bg;
    bg.fillSpec = fill && typeof fill === 'object' ? fill : undefined;
    bg.set('fill', toFill(fill, tileFor(this.w, this.h)));
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  /** A photo already on the page that is acting as the background, if any. */
  bgPhoto() { return this.objects().find((o) => o.name === 'Background photo'); }

  setShadow(on) {
    this.set({ shadow: on ? new fabric.Shadow({ color: 'rgba(42,36,56,.28)', blur: 28, offsetX: 0, offsetY: 12 }) : null });
  }

  setShadowProp(patch, final = true) {
    for (const o of this.targets()) if (o.shadow) { Object.assign(o.shadow, patch); o.dirty = true; }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  setDash(style) {
    for (const o of this.targets()) o.set({ strokeDashArray: dashFor(style, o.strokeWidth || 4), strokeLineCap: style === 'dotted' || o instanceof fabric.Line ? 'round' : 'butt' });
    this.commit();
  }

  dashOf(o) {
    const d = o.strokeDashArray;
    return !d ? 'solid' : d[0] < 1 ? 'dotted' : 'dashed';
  }

  setTextCase(mode) {
    for (const o of this.targets()) {
      if (!(o instanceof fabric.Textbox)) continue;
      const t = o.text;
      o.set('text', mode === 'upper' ? t.toUpperCase() : mode === 'lower' ? t.toLowerCase() : t.toLowerCase().replace(/(^|[\s\-“"(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()));
    }
    this.commit();
  }

  setEffect(name) {
    for (const o of this.targets()) {
      if (!(o instanceof fabric.Textbox)) continue;
      const fs = o.fontSize;
      const was = o.effect;
      // Effects that borrow the fill (hollow, splice, neon) hand the color back first.
      if (was === 'hollow' || was === 'splice') o.set('fill', o.stroke);
      if (was === 'neon' && o.shadow) o.set('fill', o.shadow.color);
      const colour = typeof o.fill === 'string' && o.fill !== 'rgba(0,0,0,0)' ? o.fill : '#6a4bc4';
      const sh = (color, blur, x, y) => o.set('shadow', new fabric.Shadow({ color, blur: fs * blur, offsetX: fs * x, offsetY: fs * y }));
      const line = (color, w, first = 'stroke') => o.set({ stroke: color, strokeWidth: Math.max(1, fs * w), paintFirst: first, strokeLineJoin: 'round' });
      o.set({ shadow: null, stroke: null, strokeWidth: 0, textBackgroundColor: '', paintFirst: 'fill' });
      if (name === 'shadow') sh('rgba(42,36,56,.35)', 0.12, 0, 0.06);
      if (name === 'lift') sh('rgba(42,36,56,.28)', 0.5, 0, 0.02);
      if (name === 'glow') sh(colour, 0.4, 0, 0);
      if (name === 'echo') sh('rgba(142,111,224,.45)', 0, 0.06, 0.06);
      if (name === 'outline') line('#2a2438', 0.07);
      if (name === 'hollow') { o.fillSpec = undefined; line(colour, 0.03, 'fill'); o.set('fill', 'rgba(0,0,0,0)'); }
      if (name === 'highlight') o.set('textBackgroundColor', '#fff1b8');
      if (name === 'neon') { o.fillSpec = undefined; sh(colour, 0.45, 0, 0); o.set('fill', '#ffffff'); }
      if (name === 'block') sh(shade(colour, -0.45), 0, 0.045, 0.045);
      if (name === 'splice') { o.fillSpec = undefined; line(colour, 0.025, 'fill'); o.set('fill', 'rgba(0,0,0,0)'); sh(shade(colour, 0.45), 0, 0.05, 0.05); }
      if (name === 'sticker') { line('#ffffff', 0.16); sh('rgba(42,36,56,.3)', 0.1, 0, 0.04); }
      if (name === 'retro') { line('#2a2438', 0.05); sh('#f6a5c0', 0, 0.07, 0.07); }
      if (name === 'soft') sh(shade(colour, 0.2) , 0.22, 0, 0.09);
      if (name === 'long') sh('rgba(42,36,56,.22)', 0, 0.12, 0.12);
      if (name === 'press') sh('rgba(255,255,255,.75)', 0, 0, 0.022);
      o.effect = name === 'none' ? undefined : name;
      o.dirty = true;
    }
    this.commit();
  }

  /** Bend a line of text into an arc. amount runs from -100 (smile) to 100 (arch); 0 is straight. */
  setCurve(amount, final = true) {
    for (const o of this.targets()) {
      if (!(o instanceof fabric.Textbox)) continue;
      const c = o.getCenterPoint();
      o.curve = amount || undefined;
      this.applyCurve(o);
      o.setPositionByOrigin(c, 'center', 'center');
      o.setCoords();
    }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  applyCurve(o) {
    if (!o.curve) {
      if (o.path) { o.set('path', null); o.width = 1e5; o.initDimensions(); o.set('width', Math.min(this.w * 0.9, o.calcTextWidth() + o.fontSize * 0.3)); o.initDimensions(); }
      return;
    }
    // A full-strength curve wraps the text three quarters of the way round a circle.
    o.set('path', null); o.width = 1e5; o.initDimensions();
    const slack = o.fontSize * 0.5 + Math.abs(o.charSpacing || 0) * o.fontSize / 1000;
    const lineWidth = Math.max(40, o.calcTextWidth()) + slack;
    const angle = (Math.abs(o.curve) / 100) * Math.PI * 1.5;
    const r = Math.max(lineWidth / angle, o.fontSize * 0.6);
    const up = o.curve > 0;
    const [a0, a1] = up ? [-Math.PI / 2 - angle / 2, -Math.PI / 2 + angle / 2] : [Math.PI / 2 + angle / 2, Math.PI / 2 - angle / 2];
    const p = (a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    const path = new fabric.Path(`M ${p(a0)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${angle > Math.PI ? 1 : 0} ${up ? 1 : 0} ${p(a1)}`, { fill: '', stroke: '', strokeWidth: 0, visible: false });
    o.set({ path, pathAlign: 'center', pathSide: 'left', pathStartOffset: slack / 2 });
    o.initDimensions();
  }

  /** Recolor the whole design from a palette: lightest color to lightest, darkest to darkest. */
  applyPalette(colors) {
    const lum = (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return 0.299 * r + 0.587 * g + 0.114 * b; };
    const used = this.docColors().sort((a, b) => lum(b) - lum(a));
    if (!used.length) return 0;
    const pal = [...colors].sort((a, b) => lum(b) - lum(a));
    const at = used.map((_, i) => (used.length === 1 ? 0 : Math.round((i / (used.length - 1)) * (pal.length - 1))));
    // With more colors than the theme has, two can land on the same one. Nothing may land on the page color, or it would vanish.
    const page = typeof this.bg?.fill === 'string' ? used.indexOf(this.bg.fill.toLowerCase()) : -1;
    if (page >= 0) at.forEach((v, i) => { if (i !== page && v === at[page]) { const to = v + (i > page ? 1 : -1); at[i] = to >= 0 && to < pal.length ? to : v + (i > page ? -1 : 1); } });
    const map = new Map(used.map((c, i) => [c, pal[at[i]]]));
    const swap = (v) => (typeof v === 'string' && map.has(v.toLowerCase()) ? map.get(v.toLowerCase()) : null);
    const visit = (o) => {
      const f = swap(o.fill); if (f) o.set('fill', f);
      const st = swap(o.stroke); if (st) o.set('stroke', st);
      if (o.fillSpec?.g) { o.fillSpec = { ...o.fillSpec, g: o.fillSpec.g.map((_, i, all) => pal[Math.round((i / Math.max(1, all.length - 1)) * (pal.length - 2))]) }; o.set('fill', toFill(o.fillSpec)); }
      o.dirty = true;
      o.getObjects?.().forEach(visit);
    };
    this.c.getObjects().forEach(visit);
    this.c.requestRenderAll();
    this.commit();
    this.on.selection?.();
    return used.length;
  }

  /** Give the selected text a font style: font, weight, slant, spacing and capitals. */
  applyTextStyle(st) {
    const boxes = this.targets().filter((o) => o instanceof fabric.Textbox && o.name !== 'Sticker');
    for (const o of boxes) {
      o.set({ fontFamily: st.font, fontWeight: st.weight, fontStyle: st.italic ? 'italic' : 'normal', charSpacing: st.spacing || 0 });
      if (st.upper) o.set('text', o.text.toUpperCase());
      this.refont(o);
      o.setCoords();
    }
    if (boxes.length) { this.c.requestRenderAll(); this.commit(); this.on.selection?.(); }
    return boxes.length;
  }

  buildFilters(o) {
    const f = o.fx || {};
    const F = fabric.filters;
    const list = [];
    if (f.look && F[f.look]) list.push(new F[f.look]());
    if (f.gray) list.push(new F.Grayscale());
    if (f.sepia) list.push(new F.Sepia());
    if (f.invert) list.push(new F.Invert());
    if (f.warmth) list.push(new F.ColorMatrix({ matrix: [1 + 0.14 * f.warmth, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1 - 0.14 * f.warmth, 0, 0, 0, 0, 0, 1, 0] }));
    if (f.hue) list.push(new F.HueRotation({ rotation: f.hue }));
    if (f.brightness) list.push(new F.Brightness({ brightness: f.brightness }));
    if (f.contrast) list.push(new F.Contrast({ contrast: f.contrast }));
    if (f.saturation) list.push(new F.Saturation({ saturation: f.saturation }));
    if (f.vibrance) list.push(new F.Vibrance({ vibrance: f.vibrance }));
    if (f.sharpen) list.push(new F.Convolute({ matrix: [0, -f.sharpen, 0, -f.sharpen, 1 + 4 * f.sharpen, -f.sharpen, 0, -f.sharpen, 0] }));
    if (f.blur) list.push(new F.Blur({ blur: f.blur }));
    if (f.pixelate > 1) list.push(new F.Pixelate({ blocksize: Math.round(f.pixelate) }));
    if (f.noise) list.push(new F.Noise({ noise: f.noise }));
    if (f.tint?.alpha) list.push(new F.BlendColor({ color: f.tint.color, mode: 'tint', alpha: f.tint.alpha }));
    o.filters = list;
    o.applyFilters();
  }

  setFx(patch, final = true, replace = false) {
    for (const o of this.targets()) {
      if (!(o instanceof fabric.FabricImage)) continue;
      // Looks replace each other; a colour overlay survives a change of look.
      // A look that brings its own tint uses it, and a tint left by an earlier look goes with that look.
      const own = o.fx?.tint && !IMAGE_PRESETS.some((p) => p.fx.tint && JSON.stringify(p.fx.tint) === JSON.stringify(o.fx.tint)) ? { tint: o.fx.tint } : {};
      o.fx = replace ? { ...own, ...patch } : { ...(o.fx || {}), ...patch };
      this.buildFilters(o);
    }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  setRadius(pct, final = true) {
    for (const o of this.targets()) {
      if (o instanceof fabric.Rect) {
        const r = (pct / 100) * (Math.min(o.width, o.height) / 2);
        o.set({ rx: r, ry: r });
      } else if (o instanceof fabric.FabricImage) {
        o.radius = pct;
        o.mask = undefined;
        this.applyClip(o);
      }
    }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  radiusOf(o) {
    if (o instanceof fabric.Rect) return Math.round(((o.rx || 0) / (Math.min(o.width, o.height) / 2)) * 100);
    return o.radius || 0;
  }

  /** Cut a photo to a shape (mask) or round its corners. */
  applyClip(o) {
    const { width: w, height: h } = o;
    const centre = { originX: 'center', originY: 'center', left: 0, top: 0 };
    let clip;
    if (o.mask) {
      const def = shapeDef(o.mask);
      if (def.kind === 'ellipse') clip = new fabric.Ellipse({ rx: w / 2, ry: h / 2, ...centre });
      else if (def.kind === 'rect') { const r = ((def.rx || 0) / 100) * Math.min(w, h); clip = new fabric.Rect({ width: w, height: h, rx: r, ry: r, ...centre }); }
      else { clip = new fabric.Path(def.d, { strokeWidth: 0 }); clip.set({ scaleX: w / clip.width, scaleY: h / clip.height, ...centre }); }
    } else if (o.radius) {
      const r = (o.radius / 100) * (Math.min(w, h) / 2);
      clip = new fabric.Rect({ width: w, height: h, rx: r, ry: r, ...centre });
    }
    o.clipPath = clip;
    o.dirty = true;
  }

  setMask(id) {
    for (const o of this.targets()) {
      if (!(o instanceof fabric.FabricImage)) continue;
      if (id && Math.abs(o.width - o.height) > 1) { // start from a centred square so circles are circles
        const c = o.getCenterPoint();
        const s = Math.min(o.width, o.height);
        o.set({ cropX: o.cropX + (o.width - s) / 2, cropY: o.cropY + (o.height - s) / 2, width: s, height: s });
        o.setPositionByOrigin(c, 'center', 'center');
      }
      o.mask = id || undefined;
      if (id) o.radius = 0;
      this.applyClip(o);
      o.setCoords();
    }
    this.commit();
    this.on.selection?.();
  }

  // ---------- geometry ----------
  geom() {
    const a = this.active();
    if (!a) return null;
    const r = a.getBoundingRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(a.getScaledWidth()), h: Math.round(a.getScaledHeight()), angle: Math.round(((a.angle % 360) + 360) % 360) };
  }

  setGeom({ x, y, w, h, angle }, keepRatio = true) {
    const a = this.active();
    if (!a || this.targets().some((o) => o.locked)) return;
    if (angle != null) a.rotate(((angle % 360) + 360) % 360);
    if (w != null && w > 0) { const f = w / a.getScaledWidth(); a.set(keepRatio ? { scaleX: a.scaleX * f, scaleY: a.scaleY * f } : { scaleX: a.scaleX * f }); }
    if (h != null && h > 0) { const f = h / a.getScaledHeight(); a.set(keepRatio ? { scaleX: a.scaleX * f, scaleY: a.scaleY * f } : { scaleY: a.scaleY * f }); }
    a.setCoords();
    const r = a.getBoundingRect();
    if (x != null) a.set('left', a.left + x - r.left);
    if (y != null) a.set('top', a.top + y - r.top);
    a.setCoords();
    this.commit();
    this.on.selection?.();
  }

  rotate90(dir = 1) {
    const a = this.active();
    if (a) this.setGeom({ angle: Math.round(a.angle / 90) * 90 + 90 * dir });
  }

  /** Scale the selection to fit inside the page, or to cover it. */
  fitPage(mode) {
    const a = this.active();
    if (!a || this.targets().some((o) => o.locked)) return;
    a.rotate(0);
    const s = (mode === 'fill' ? Math.max : Math.min)(this.w / a.getScaledWidth(), this.h / a.getScaledHeight());
    a.set({ scaleX: a.scaleX * s, scaleY: a.scaleY * s });
    a.setCoords();
    this.center(a);
    this.commit();
    this.on.selection?.();
  }

  // Work on the members of a multi-selection in page coordinates.
  eachInScene(fn) {
    const a = this.active();
    if (!a) return;
    if (!(a instanceof fabric.ActiveSelection)) { fn([a], { left: 0, top: 0, width: this.w, height: this.h }); return; }
    const box = a.getBoundingRect();
    const objs = a.getObjects();
    this.c.discardActiveObject();
    fn(objs, box);
    this.c.setActiveObject(new fabric.ActiveSelection(objs, { canvas: this.c }));
  }

  align(how) {
    this.eachInScene((objs, box) => {
      for (const o of objs) {
        if (o.locked) continue;
        const r = o.getBoundingRect();
        let dx = 0;
        let dy = 0;
        if (how === 'left') dx = box.left - r.left;
        if (how === 'center') dx = box.left + box.width / 2 - (r.left + r.width / 2);
        if (how === 'right') dx = box.left + box.width - (r.left + r.width);
        if (how === 'top') dy = box.top - r.top;
        if (how === 'middle') dy = box.top + box.height / 2 - (r.top + r.height / 2);
        if (how === 'bottom') dy = box.top + box.height - (r.top + r.height);
        o.set({ left: o.left + dx, top: o.top + dy });
        o.setCoords();
      }
    });
    this.commit();
    this.on.selection?.();
  }

  /** Space three or more things evenly. axis: 'h' or 'v'. */
  distribute(axis) {
    this.eachInScene((objs) => {
      if (objs.length < 3) return;
      const k = axis === 'h' ? ['left', 'width'] : ['top', 'height'];
      const rows = objs.map((o) => ({ o, r: o.getBoundingRect() })).sort((p, q) => p.r[k[0]] - q.r[k[0]]);
      const first = rows[0].r[k[0]];
      const last = rows[rows.length - 1].r[k[0]] + rows[rows.length - 1].r[k[1]];
      const gap = (last - first - rows.reduce((s, p) => s + p.r[k[1]], 0)) / (rows.length - 1);
      let at = first;
      for (const { o, r } of rows) {
        o.set(k[0], o[k[0]] + at - r[k[0]]);
        o.setCoords();
        at += r[k[1]] + gap;
      }
    });
    this.commit();
  }

  order(how) {
    const c = this.c;
    for (const o of this.targets()) {
      if (how === 'front') c.bringObjectToFront(o);
      if (how === 'forward') c.bringObjectForward(o);
      if (how === 'backward' && c.getObjects().indexOf(o) > 1) c.sendObjectBackwards(o);
      if (how === 'back') { c.sendObjectToBack(o); c.sendObjectToBack(this.bg); }
    }
    this.commit();
  }

  /** Move a layer to a position counted from the top of the Layers list. */
  moveLayer(o, fromTop) {
    const n = this.objects().length;
    this.c.moveObjectTo(o, Math.max(1, Math.min(n, n - fromTop)));
    this.commit();
  }

  nudge(dx, dy) {
    const a = this.active();
    if (!a || this.targets().some((o) => o.locked)) return;
    a.set({ left: a.left + dx, top: a.top + dy });
    a.setCoords();
    this.c.requestRenderAll();
    this.on.move?.();
    clearTimeout(this.nudgeTimer);
    this.nudgeTimer = setTimeout(() => this.commit(), 350);
  }

  remove() {
    const objs = this.targets().filter((o) => !o.isEditing);
    if (!objs.length) return;
    this.c.discardActiveObject();
    this.c.remove(...objs);
    this.commit();
    this.on.selection?.();
  }

  async copy() {
    const a = this.active();
    if (a) this.clipboard = await a.clone(PROPS);
  }

  async paste() {
    if (!this.clipboard) return;
    const c = this.c;
    const clone = await this.clipboard.clone(PROPS);
    c.discardActiveObject();
    clone.set({ left: clone.left + 24, top: clone.top + 24, evented: true });
    if (clone instanceof fabric.ActiveSelection) {
      clone.canvas = c;
      clone.forEachObject((o) => { o.id = uid(); c.add(o); });
      clone.setCoords();
    } else {
      clone.id = uid();
      c.add(clone);
    }
    this.clipboard.set({ left: this.clipboard.left + 24, top: this.clipboard.top + 24 });
    c.setActiveObject(clone);
    this.commit();
  }

  async duplicate() {
    const keep = this.clipboard;
    await this.copy();
    await this.paste();
    this.clipboard = keep;
  }

  /** Copy the look (colour, border, shadow, font) of the selection, to paste onto something else. */
  copyStyle() {
    const o = this.targets()[0];
    if (!o) return;
    const keys = ['fill', 'stroke', 'strokeWidth', 'strokeDashArray', 'opacity', 'shadow', 'fillSpec'];
    if (o instanceof fabric.Textbox) keys.push('fontFamily', 'fontWeight', 'fontStyle', 'underline', 'linethrough', 'charSpacing', 'lineHeight', 'textBackgroundColor', 'paintFirst', 'effect');
    this.style = { props: Object.fromEntries(keys.map((k) => [k, o[k]])) };
  }

  pasteStyle() {
    if (!this.style) return;
    const textOnly = /^(font|underline|linethrough|charSpacing|lineHeight|textBackground|paintFirst|effect)/;
    for (const o of this.targets()) {
      for (const [k, v] of Object.entries(this.style.props)) {
        if (textOnly.test(k) && !(o instanceof fabric.Textbox)) continue;
        if (o instanceof fabric.FabricImage && /^fill/.test(k)) continue;
        o.set(k, k === 'shadow' && v ? new fabric.Shadow(v.toObject()) : v);
      }
      this.refont(o);
      o.dirty = true;
    }
    this.commit();
    this.on.selection?.();
  }

  selectAll() {
    const objs = this.objects().filter((o) => !o.locked && o.visible);
    if (!objs.length) return;
    this.c.discardActiveObject();
    this.c.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas: this.c }));
    this.c.requestRenderAll();
  }

  select(o) {
    this.c.discardActiveObject();
    if (o?.visible) this.c.setActiveObject(o);
    this.c.requestRenderAll();
  }

  deselect() {
    this.c.discardActiveObject();
    this.c.requestRenderAll();
  }

  editText() {
    const o = this.active();
    if (!(o instanceof fabric.Textbox) || o.locked) return;
    o.enterEditing();
    o.selectAll();
    o.hiddenTextarea?.focus();
    this.c.requestRenderAll();
    this.on.move?.();
  }

  group() {
    const a = this.active();
    if (!(a instanceof fabric.ActiveSelection)) return;
    const objs = a.removeAll();
    this.c.discardActiveObject();
    this.c.remove(...objs);
    this.place(new fabric.Group(objs, { name: 'Group' }));
  }

  ungroup() {
    const g = this.active();
    if (this.kind(g) !== 'group') return;
    const objs = g.removeAll();
    this.c.discardActiveObject();
    this.c.remove(g);
    objs.forEach((o) => { o.id ||= uid(); this.c.add(o); });
    this.c.setActiveObject(new fabric.ActiveSelection(objs, { canvas: this.c }));
    this.commit();
  }

  toggleLock(o = this.active()) {
    if (!o) return;
    for (const t of o instanceof fabric.ActiveSelection ? o.getObjects() : [o]) {
      t.locked = !t.locked;
      this.applyLock(t);
    }
    this.commit();
    this.on.selection?.();
  }

  toggleVisible(o) {
    o.visible = !o.visible;
    if (!o.visible && this.targets().includes(o)) this.c.discardActiveObject();
    this.commit();
    this.on.selection?.();
  }

  setAsBackground() {
    const o = this.active();
    if (!(o instanceof fabric.FabricImage)) return;
    const old = this.bgPhoto();
    if (old && old !== o) this.c.remove(old);
    const s = Math.max(this.w / o.width, this.h / o.height);
    o.set({ angle: 0, scaleX: s, scaleY: s, left: (this.w - o.width * s) / 2, top: (this.h - o.height * s) / 2, locked: true, radius: 0, mask: undefined, name: 'Background photo' });
    this.applyClip(o);
    this.applyLock(o);
    o.setCoords();
    this.c.sendObjectToBack(o);
    this.c.sendObjectToBack(this.bg);
    this.c.discardActiveObject();
    this.commit();
    this.on.selection?.();
  }

  removeBgPhoto() {
    const o = this.bgPhoto();
    if (!o) return;
    this.c.discardActiveObject();
    this.c.remove(o);
    this.commit();
    this.on.selection?.();
  }

  async replaceImage(url, keepShape = false) {
    const o = this.active();
    if (!(o instanceof fabric.FabricImage)) return;
    const shown = o.getScaledWidth();
    const shownH = o.getScaledHeight();
    const c = o.getCenterPoint();
    await o.setSrc(url);
    o.set({ cropX: 0, cropY: 0 });
    if (keepShape || o.frame) { // keep the frame's outline: crop the new photo to the same proportions
      const want = shown / shownH;
      let [w, h] = [o.width, o.height];
      if (w / h > want) w = h * want; else h = w / want;
      o.set({ cropX: (o.width - w) / 2, cropY: (o.height - h) / 2, width: w, height: h });
    }
    const s = shown / o.width;
    o.set({ scaleX: s, scaleY: s });
    o.setPositionByOrigin(c, 'center', 'center');
    this.buildFilters(o);
    this.applyClip(o);
    o.setCoords();
    this.commit();
    this.on.selection?.();
  }

  // ---------- colours across the whole design ----------
  docColors() {
    const seen = new Map();
    const note = (v) => { if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) seen.set(v.toLowerCase(), (seen.get(v.toLowerCase()) || 0) + 1); };
    const visit = (o) => { note(o.fill); if (o.strokeWidth) note(o.stroke); o.getObjects?.().forEach(visit); };
    this.c.getObjects().forEach(visit);
    return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  }

  /** Change one colour to another everywhere it is used. */
  replaceColor(from, to) {
    let n = 0;
    const same = (v) => typeof v === 'string' && v.toLowerCase() === from.toLowerCase();
    const visit = (o) => {
      if (same(o.fill)) { o.set('fill', to); n++; }
      if (same(o.stroke)) { o.set('stroke', to); n++; }
      o.dirty = true;
      o.getObjects?.().forEach(visit);
    };
    this.c.getObjects().forEach(visit);
    if (n) this.commit();
    this.on.selection?.();
    return n;
  }

  // ---------- pixel tools (cut out, fill) ----------
  /** While picking, each tap on the page calls back with the tapped point. */
  setPick(cb, target = null) {
    this.picking = cb || null;
    this.pickTarget = cb ? target : null;
    this.pickHold = false;
    this.c.skipTargetFind = !!cb;
    this.c.selection = !cb;
    this.c.defaultCursor = cb ? 'crosshair' : 'default';
    this.c.setCursor(this.c.defaultCursor);
  }

  /** Page point → pixel position inside a photo, or null when outside it. */
  toPixel(img, pt) {
    const l = fabric.util.transformPoint(pt, fabric.util.invertTransform(img.calcTransformMatrix()));
    if (Math.abs(l.x) > img.width / 2 || Math.abs(l.y) > img.height / 2) return null;
    return { x: Math.floor(l.x + img.width / 2 + img.cropX), y: Math.floor(l.y + img.height / 2 + img.cropY) };
  }

  /** Run a pixel function over a photo and keep the result. fn(data, w, h) returns the count changed. */
  async bake(img, fn) {
    const el = img._originalElement || img.getElement();
    const w = el.naturalWidth || el.width;
    const h = el.naturalHeight || el.height;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(el, 0, 0);
    const id = ctx.getImageData(0, 0, w, h);
    const n = fn(id.data, w, h);
    if (!n) return 0;
    ctx.putImageData(id, 0, 0);
    const keep = { cropX: img.cropX, cropY: img.cropY, width: img.width, height: img.height };
    await img.setSrc(cv.toDataURL('image/png'));
    img.set(keep);
    this.buildFilters(img);
    this.applyClip(img);
    img.setCoords();
    this.commit();
    return n;
  }

  // ---------- crop ----------
  startCrop() {
    const img = this.c.getActiveObject();
    if (!(img instanceof fabric.FabricImage) || img.locked || this.cropping) return;
    const c = this.c;
    const el = img.getElement();
    const nw = el.naturalWidth || el.width;
    const nh = el.naturalHeight || el.height;
    const before = { cropX: img.cropX, cropY: img.cropY, width: img.width, height: img.height, left: img.left, top: img.top, opacity: img.opacity };
    const m = img.calcTransformMatrix();
    const oldCenter = img.getCenterPoint();
    // Reveal the whole photo without moving the pixels already on screen.
    const fullCenter = fabric.util.transformPoint(new fabric.Point(nw / 2 - (img.cropX + img.width / 2), nh / 2 - (img.cropY + img.height / 2)), m);
    const box = new fabric.Rect({
      width: img.width * img.scaleX, height: img.height * img.scaleY, angle: img.angle,
      originX: 'center', originY: 'center', left: oldCenter.x, top: oldCenter.y,
      fill: 'rgba(0,0,0,0)', strokeWidth: 0, lockRotation: true, helper: true, lockScalingFlip: true,
      borderColor: ACCENT, cornerColor: ACCENT, cornerStrokeColor: '#fff', cornerSize: 13,
    });
    box.setControlsVisibility({ mtr: false });
    img.clipPath = undefined;
    img.set({ cropX: 0, cropY: 0, width: nw, height: nh });
    img.setPositionByOrigin(fullCenter, 'center', 'center');
    img.setCoords();
    c.discardActiveObject();
    this.cropping = { img, box, before, restore: [] };
    for (const o of c.getObjects()) {
      this.cropping.restore.push([o, o.evented, o.selectable]);
      o.set({ evented: false, selectable: false });
    }
    c.selection = false;
    c.uniformScaling = false;
    // A second copy, clipped to the crop box, sits on top of the dimmed original.
    img.clone(PROPS).then((copy) => {
      if (!this.cropping) return;
      copy.set({ helper: true, evented: false, selectable: false, opacity: 1 });
      this.cropping.copy = copy;
      img.set('opacity', 0.3);
      c.insertAt(c.getObjects().indexOf(img) + 1, copy);
      c.add(box);
      c.setActiveObject(box);
      this.updateCropPreview();
      this.on.crop?.(true);
    });
  }

  /** ratio: 0 = free, -1 = the photo's own shape, otherwise width / height. */
  setCropRatio(ratio) {
    const k = this.cropping;
    if (!k) return;
    const { box, img } = k;
    const free = !ratio;
    k.ratio = ratio;
    this.c.uniformScaling = !free;
    box.setControlsVisibility({ mtr: false, ml: free, mr: free, mt: free, mb: free });
    if (!free) {
      const iw = img.width * img.scaleX;
      const ih = img.height * img.scaleY;
      const r = ratio < 0 ? iw / ih : ratio;
      const bw = Math.min(iw, ih * r);
      const p = img.getCenterPoint();
      box.set({ width: bw, height: bw / r, scaleX: 1, scaleY: 1, left: p.x, top: p.y });
    }
    box.setCoords();
    this.updateCropPreview();
    this.c.requestRenderAll();
  }

  updateCropPreview() {
    const k = this.cropping;
    if (!k?.copy) return;
    const { box, copy } = k;
    copy.clipPath = new fabric.Rect({
      absolutePositioned: true, originX: 'center', originY: 'center',
      left: box.left, top: box.top, width: box.width * box.scaleX, height: box.height * box.scaleY, angle: box.angle,
    });
    copy.dirty = true;
  }

  endCrop(apply) {
    const k = this.cropping;
    if (!k) return;
    const { img, box, before, copy } = k;
    const c = this.c;
    c.discardActiveObject();
    if (apply) {
      const nw = img.width;
      const nh = img.height;
      const m = img.calcTransformMatrix();
      const local = fabric.util.transformPoint(box.getCenterPoint(), fabric.util.invertTransform(m));
      const rw = (box.width * box.scaleX) / img.scaleX;
      const rh = (box.height * box.scaleY) / img.scaleY;
      const x0 = Math.max(0, local.x + nw / 2 - rw / 2);
      const y0 = Math.max(0, local.y + nh / 2 - rh / 2);
      const x1 = Math.min(nw, local.x + nw / 2 + rw / 2);
      const y1 = Math.min(nh, local.y + nh / 2 + rh / 2);
      if (x1 - x0 > 4 && y1 - y0 > 4) {
        const centre = fabric.util.transformPoint(new fabric.Point((x0 + x1) / 2 - nw / 2, (y0 + y1) / 2 - nh / 2), m);
        img.set({ cropX: x0, cropY: y0, width: x1 - x0, height: y1 - y0 });
        img.setPositionByOrigin(centre, 'center', 'center');
      } else apply = false;
    }
    if (!apply) img.set(before);
    img.set('opacity', before.opacity);
    c.remove(box);
    if (copy) c.remove(copy);
    for (const [o, ev, se] of k.restore) o.set({ evented: ev, selectable: se });
    this.applyClip(img);
    img.setCoords();
    c.selection = true;
    c.uniformScaling = true;
    this.cropping = null;
    c.setActiveObject(img);
    this.on.crop?.(false);
    if (apply) this.commit();
    c.requestRenderAll();
    this.on.selection?.();
  }

  // ---------- export ----------
  withPage(transparent, fn) {
    const c = this.c;
    const v = c.viewportTransform;
    const bg = this.bg;
    c.viewportTransform = [1, 0, 0, 1, 0, 0];
    if (transparent) bg.visible = false;
    try { return fn(c); } finally {
      bg.visible = true;
      c.viewportTransform = v;
      c.requestRenderAll();
    }
  }

  renderCanvas({ multiplier = 1, transparent = false } = {}) {
    return this.withPage(transparent, (c) => c.toCanvasElement(multiplier, { left: 0, top: 0, width: this.w, height: this.h }));
  }

  render({ format = 'png', multiplier = 1, transparent = false, quality = 0.92 } = {}) {
    return this.renderCanvas({ multiplier, transparent }).toDataURL(`image/${format}`, quality);
  }

  toSVG({ transparent = false, width = this.w, height = this.h } = {}) {
    return this.withPage(transparent, (c) => {
      const clip = c.clipPath;
      c.clipPath = undefined; // the viewBox already crops to the page
      try { return c.toSVG({ width: `${width}`, height: `${height}`, viewBox: { x: 0, y: 0, width: this.w, height: this.h } }); } finally { c.clipPath = clip; }
    });
  }

  thumb() {
    return this.render({ format: 'jpeg', multiplier: Math.min(1, 480 / Math.max(this.w, this.h)), quality: 0.8 });
  }
}
