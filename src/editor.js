import * as fabric from 'fabric';
import { SHAPES } from './data.js';

const ACCENT = '#8e6fe0';
const PROPS = ['id', 'name', 'locked', 'isBg', 'fx', 'radius'];
const uid = () => Math.random().toString(36).slice(2, 10);

Object.assign(fabric.InteractiveFabricObject.ownDefaults, {
  cornerStyle: 'circle',
  cornerColor: '#ffffff',
  cornerStrokeColor: ACCENT,
  borderColor: ACCENT,
  cornerSize: 11,
  transparentCorners: false,
  borderScaleFactor: 1.5,
  strokeUniform: true,
});

export function toFill(f) {
  if (!f || typeof f === 'string') return f;
  const r = (f.a * Math.PI) / 180;
  const cx = Math.cos(r) / 2;
  const cy = Math.sin(r) / 2;
  return new fabric.Gradient({
    type: 'linear',
    gradientUnits: 'percentage',
    coords: { x1: 0.5 - cx, y1: 0.5 - cy, x2: 0.5 + cx, y2: 0.5 + cy },
    colorStops: f.g.map((color, i) => ({ offset: i / (f.g.length - 1), color })),
  });
}

export function fillCss(f) {
  if (!f) return 'transparent';
  if (typeof f === 'string') return f;
  if (f.g) return `linear-gradient(${f.a + 90}deg, ${f.g.join(', ')})`;
  if (f.colorStops) {
    const { x1, y1, x2, y2 } = f.coords;
    const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 90;
    return `linear-gradient(${a}deg, ${[...f.colorStops].sort((p, q) => p.offset - q.offset).map((s) => s.color).join(', ')})`;
  }
  return 'transparent';
}

function makeShape(shapeId, { x = 0, y = 0, w = 200, h = 200, fill = ACCENT, opacity = 1 } = {}) {
  const def = SHAPES.find((s) => s.id === shapeId) || SHAPES[0];
  const base = { left: x, top: y, fill: toFill(fill), opacity, name: def.name, strokeWidth: 0 };
  if (def.kind === 'rect') return new fabric.Rect({ ...base, width: w, height: h, rx: def.rx ? (def.rx / 100) * Math.min(w, h) : 0, ry: def.rx ? (def.rx / 100) * Math.min(w, h) : 0 });
  if (def.kind === 'ellipse') return new fabric.Ellipse({ ...base, rx: w / 2, ry: h / 2 });
  if (def.kind === 'line') return new fabric.Rect({ ...base, width: w, height: Math.max(4, Math.round(w / 60)), rx: 3, ry: 3 });
  const p = new fabric.Path(def.d, base);
  p.set({ scaleX: w / p.width, scaleY: h / p.height });
  return p;
}

function makeText(s, x, y, w) {
  return new fabric.Textbox(s.text, {
    left: x, top: y, width: w,
    fontSize: s.size, fontFamily: s.font || 'system-ui', fontWeight: s.weight || '400',
    fontStyle: s.italic ? 'italic' : 'normal', fill: toFill(s.fill || '#2a2438'),
    textAlign: s.align || 'left', charSpacing: s.spacing || 0, lineHeight: s.lh || 1.16,
  });
}

export function buildItems(items) {
  return items.map((it) => {
    let o;
    if (it.t === 'text') o = makeText(it, it.x, it.y, it.w);
    else if (it.t === 'circle') o = new fabric.Ellipse({ left: it.x, top: it.y, rx: it.r, ry: it.r, fill: toFill(it.fill), name: 'Circle' });
    else if (it.t === 'rect') o = new fabric.Rect({ left: it.x, top: it.y, width: it.w, height: it.h, rx: it.rx || 0, ry: it.rx || 0, fill: toFill(it.fill), stroke: it.stroke, strokeWidth: it.sw || 0, name: 'Rectangle' });
    else o = makeShape(it.shape, it);
    o.set({ opacity: it.opacity ?? 1, angle: it.angle || 0, id: uid() });
    return o;
  });
}

export function makeBg(w, h, fill) {
  return new fabric.Rect({ left: 0, top: 0, width: w, height: h, fill: toFill(fill), isBg: true, selectable: false, evented: false, strokeWidth: 0, hoverCursor: 'default' });
}

export async function renderTemplateThumb(t, max = 360) {
  const el = document.createElement('canvas');
  const sc = new fabric.StaticCanvas(el, { width: t.w, height: t.h, enableRetinaScaling: false });
  sc.add(makeBg(t.w, t.h, t.bg), ...buildItems(t.items));
  const url = sc.toDataURL({ format: 'png', multiplier: max / Math.max(t.w, t.h) });
  sc.dispose();
  return url;
}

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
    this.clip = null;
    this.busy = false;
    const c = (this.c = new fabric.Canvas(canvasEl, {
      preserveObjectStacking: true,
      controlsAboveOverlay: true,
      selectionColor: 'rgba(142,111,224,.12)',
      selectionBorderColor: ACCENT,
      selectionLineWidth: 1,
      stopContextMenu: true,
      fireRightClick: true,
      targetFindTolerance: 6,
    }));

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(stageEl);

    const sel = () => this.on.selection?.();
    c.on('selection:created', sel);
    c.on('selection:updated', sel);
    c.on('selection:cleared', sel);
    c.on('object:modified', () => { this.clearGuides(); this.commit(); });
    c.on('text:changed', () => this.on.change?.());
    c.on('object:moving', (e) => this.snap(e.target));
    c.on('mouse:up', () => this.clearGuides());
    c.on('after:render', () => { this.syncShadow(); this.drawGuides(); });
    c.on('object:scaling', (e) => this.cropping && this.updateCropPreview());
    c.on('mouse:wheel', (opt) => {
      const e = opt.e;
      e.preventDefault();
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey) {
        const z = Math.min(8, Math.max(0.05, c.getZoom() * Math.exp(-e.deltaY * 0.01)));
        c.zoomToPoint(new fabric.Point(e.offsetX, e.offsetY), z);
      } else {
        c.relativePan(new fabric.Point(-e.deltaX, -e.deltaY));
      }
      this.on.zoom?.();
    });
    // Hold Space (or use the middle button) and drag to pan, like every Mac design app.
    c.on('mouse:down', (opt) => {
      if (this.spaceDown || opt.e.button === 1) {
        this.panning = { x: opt.e.clientX, y: opt.e.clientY };
        c.selection = false;
        c.setCursor('grabbing');
      }
    });
    c.on('mouse:move', (opt) => {
      if (!this.panning) return;
      c.relativePan(new fabric.Point(opt.e.clientX - this.panning.x, opt.e.clientY - this.panning.y));
      this.panning = { x: opt.e.clientX, y: opt.e.clientY };
      c.setCursor('grabbing');
    });
    c.on('mouse:up', () => {
      if (this.panning) { this.panning = null; c.selection = !this.cropping && !this.spaceDown; }
    });
  }

  setPan(on) {
    this.spaceDown = on;
    this.c.selection = !on && !this.cropping;
    this.c.skipTargetFind = on;
    this.c.defaultCursor = on ? 'grab' : 'default';
    this.c.setCursor(on ? 'grab' : 'default');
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
    return 'shape';
  }

  setSize(w, h) {
    this.w = w;
    this.h = h;
    this.c.clipPath = new fabric.Rect({ left: 0, top: 0, width: w, height: h, strokeWidth: 0 });
    this.bg?.set({ width: w, height: h });
    this.bg?.setCoords();
  }

  async load(doc) {
    this.busy = true;
    this.c.discardActiveObject();
    this.c.remove(...this.c.getObjects());
    this.setSize(doc.w, doc.h);
    const objs = doc.objects?.length ? await fabric.util.enlivenObjects(doc.objects) : [makeBg(doc.w, doc.h, doc.bg || '#ffffff')];
    objs.forEach((o) => this.prep(o));
    this.c.add(...objs);
    if (!this.bg) { const b = makeBg(doc.w, doc.h, '#ffffff'); this.c.insertAt(0, b); }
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

  serialize() {
    // Go through the canvas so objects inside a multi-selection are saved with page coordinates.
    return this.c.toObject(PROPS).objects;
  }

  reset() {
    this.undoStack = [JSON.stringify({ w: this.w, h: this.h, objects: this.serialize() })];
    this.redoStack = [];
  }

  commit() {
    if (this.busy || this.cropping) return;
    const snap = JSON.stringify({ w: this.w, h: this.h, objects: this.serialize() });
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
    if (!this.canUndo() || this.busy) return;
    this.redoStack.push(this.undoStack.pop());
    await this.restore(this.undoStack[this.undoStack.length - 1]);
  }
  async redo() {
    if (!this.canRedo() || this.busy) return;
    const s = this.redoStack.pop();
    this.undoStack.push(s);
    await this.restore(s);
  }
  async restore(snap) {
    const sizeChanged = JSON.parse(snap).w !== this.w || JSON.parse(snap).h !== this.h;
    await this.load(JSON.parse(snap));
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
  }

  fit() {
    const { clientWidth: cw, clientHeight: ch } = this.stage;
    const z = Math.min((cw - 96) / this.w, (ch - 96) / this.h, 2);
    this.c.setViewportTransform([z, 0, 0, z, (cw - this.w * z) / 2, (ch - this.h * z) / 2]);
    this.fitted = true;
    this.on.zoom?.();
  }

  zoomBy(f) {
    const { clientWidth: cw, clientHeight: ch } = this.stage;
    const z = Math.min(8, Math.max(0.05, this.c.getZoom() * f));
    this.c.zoomToPoint(new fabric.Point(cw / 2, ch / 2), z);
    this.fitted = false;
    this.on.zoom?.();
  }

  zoom() { return this.c.getZoom(); }

  syncShadow() {
    const v = this.c.viewportTransform;
    Object.assign(this.shadow.style, { transform: `translate(${v[4]}px, ${v[5]}px)`, width: `${this.w * v[0]}px`, height: `${this.h * v[0]}px` });
  }

  // ---------- snapping ----------
  snap(t) {
    if (this.cropping) { this.updateCropPreview(); return; }
    const z = this.c.getZoom();
    const tol = 6 / z;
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
    const t = makeText({ ...spec, size, align: 'center' }, 0, 0, width);
    this.center(t);
    return this.place(t);
  }

  addShape(id) {
    const s = Math.round(Math.min(this.w, this.h) * 0.3);
    const o = makeShape(id, { w: id === 'line' ? s * 1.6 : s, h: s, fill: ACCENT });
    this.center(o);
    return this.place(o);
  }

  addSticker(emoji) {
    const size = Math.round(Math.min(this.w, this.h) * 0.18);
    const t = new fabric.Textbox(emoji, { fontSize: size, fontFamily: 'system-ui', textAlign: 'center', width: size * 1.4, name: 'Sticker' });
    this.center(t);
    return this.place(t);
  }

  async addImage(url, at) {
    const img = await fabric.FabricImage.fromURL(url);
    const s = Math.min((this.w * 0.7) / img.width, (this.h * 0.7) / img.height, 1);
    img.set({ scaleX: s, scaleY: s, name: 'Photo' });
    if (at) {
      const p = fabric.util.transformPoint(new fabric.Point(at.x, at.y), fabric.util.invertTransform(this.c.viewportTransform));
      img.set({ left: p.x - img.getScaledWidth() / 2, top: p.y - img.getScaledHeight() / 2 });
    } else this.center(img);
    return this.place(img);
  }

  async applyTemplate(t) {
    this.busy = true;
    this.c.discardActiveObject();
    this.c.remove(...this.c.getObjects());
    this.setSize(t.w, t.h);
    this.c.add(makeBg(t.w, t.h, t.bg), ...buildItems(t.items));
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
    this.fit();
    this.commit();
    this.on.selection?.();
  }

  // ---------- editing ----------
  set(props, final = true) {
    for (const o of this.targets()) {
      for (const [k, v] of Object.entries(props)) o.set(k, k === 'fill' || k === 'stroke' ? toFill(v) : v);
      o.setCoords();
    }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  setBg(fill, final = true) {
    this.bg.set('fill', toFill(fill));
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  setShadow(on) {
    this.set({ shadow: on ? new fabric.Shadow({ color: 'rgba(42,36,56,.28)', blur: 28, offsetX: 0, offsetY: 12 }) : null });
  }

  setFx(patch, final = true, replace = false) {
    for (const o of this.targets()) {
      if (!(o instanceof fabric.FabricImage)) continue;
      o.fx = replace ? { ...patch } : { ...(o.fx || {}), ...patch };
      const f = o.fx;
      const F = fabric.filters;
      const list = [];
      if (f.gray) list.push(new F.Grayscale());
      if (f.sepia) list.push(new F.Sepia());
      if (f.warmth) list.push(new F.ColorMatrix({ matrix: [1 + 0.14 * f.warmth, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1 - 0.14 * f.warmth, 0, 0, 0, 0, 0, 1, 0] }));
      if (f.brightness) list.push(new F.Brightness({ brightness: f.brightness }));
      if (f.contrast) list.push(new F.Contrast({ contrast: f.contrast }));
      if (f.saturation) list.push(new F.Saturation({ saturation: f.saturation }));
      if (f.blur) list.push(new F.Blur({ blur: f.blur }));
      o.filters = list;
      o.applyFilters();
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
        this.roundImage(o);
      }
    }
    this.c.requestRenderAll();
    if (final) this.commit();
  }

  roundImage(o) {
    const pct = o.radius || 0;
    const r = (pct / 100) * (Math.min(o.width, o.height) / 2);
    o.clipPath = pct ? new fabric.Rect({ width: o.width, height: o.height, rx: r, ry: r, originX: 'center', originY: 'center', left: 0, top: 0 }) : undefined;
    o.dirty = true;
  }

  radiusOf(o) {
    if (o instanceof fabric.Rect) return Math.round(((o.rx || 0) / (Math.min(o.width, o.height) / 2)) * 100);
    return o.radius || 0;
  }

  align(how) {
    const a = this.active();
    if (!a) return;
    const multi = a instanceof fabric.ActiveSelection;
    const box = multi ? a.getBoundingRect() : { left: 0, top: 0, width: this.w, height: this.h };
    const move = (o, r) => {
      const d = { x: 0, y: 0 };
      if (how === 'left') d.x = box.left - r.left;
      if (how === 'center') d.x = box.left + box.width / 2 - (r.left + r.width / 2);
      if (how === 'right') d.x = box.left + box.width - (r.left + r.width);
      if (how === 'top') d.y = box.top - r.top;
      if (how === 'middle') d.y = box.top + box.height / 2 - (r.top + r.height / 2);
      if (how === 'bottom') d.y = box.top + box.height - (r.top + r.height);
      return d;
    };
    if (multi) {
      // Positions inside a selection are relative to it, so work in scene space.
      const objs = a.getObjects();
      this.c.discardActiveObject();
      for (const o of objs) {
        const d = move(o, o.getBoundingRect());
        o.set({ left: o.left + d.x, top: o.top + d.y });
        o.setCoords();
      }
      this.c.setActiveObject(new fabric.ActiveSelection(objs, { canvas: this.c }));
    } else {
      const d = move(a, a.getBoundingRect());
      a.set({ left: a.left + d.x, top: a.top + d.y });
      a.setCoords();
    }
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

  nudge(dx, dy) {
    const a = this.active();
    if (!a || this.targets().some((o) => o.locked)) return;
    a.set({ left: a.left + dx, top: a.top + dy });
    a.setCoords();
    this.c.requestRenderAll();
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

  selectAll() {
    const objs = this.objects().filter((o) => !o.locked && o.visible);
    if (!objs.length) return;
    this.c.discardActiveObject();
    this.c.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas: this.c }));
    this.c.requestRenderAll();
  }

  select(o) {
    this.c.discardActiveObject();
    if (o.visible) this.c.setActiveObject(o);
    this.c.requestRenderAll();
  }

  deselect() {
    this.c.discardActiveObject();
    this.c.requestRenderAll();
  }

  group() {
    const a = this.active();
    if (!(a instanceof fabric.ActiveSelection)) return;
    const objs = a.removeAll();
    this.c.discardActiveObject();
    this.c.remove(...objs);
    const g = new fabric.Group(objs, { name: 'Group' });
    this.place(g);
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
    const s = Math.max(this.w / o.width, this.h / o.height);
    o.set({ angle: 0, scaleX: s, scaleY: s, left: (this.w - o.width * s) / 2, top: (this.h - o.height * s) / 2, locked: true, radius: 0 });
    this.roundImage(o);
    this.applyLock(o);
    o.setCoords();
    this.c.sendObjectToBack(o);
    this.c.sendObjectToBack(this.bg);
    this.c.discardActiveObject();
    this.commit();
    this.on.selection?.();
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
    // A second copy, clipped to the crop box, sits on top of the dimmed original.
    img.clone(PROPS).then((copy) => {
      if (!this.cropping) return;
      copy.set({ helper: true, evented: false, selectable: false, opacity: 1 });
      this.cropping.copy = copy;
      img.set('opacity', 0.3);
      const i = c.getObjects().indexOf(img);
      c.insertAt(i + 1, copy);
      c.add(box);
      c.setActiveObject(box);
      this.updateCropPreview();
      this.on.crop?.(true);
    });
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
    this.roundImage(img);
    img.setCoords();
    c.selection = true;
    this.cropping = null;
    c.setActiveObject(img);
    this.on.crop?.(false);
    if (apply) this.commit();
    c.requestRenderAll();
    this.on.selection?.();
  }

  // ---------- export ----------
  render({ format = 'png', multiplier = 1, transparent = false, quality = 0.92 } = {}) {
    const c = this.c;
    const v = c.viewportTransform;
    const bg = this.bg;
    c.viewportTransform = [1, 0, 0, 1, 0, 0];
    if (transparent) bg.visible = false;
    const url = c.toDataURL({ format, quality, multiplier, left: 0, top: 0, width: this.w, height: this.h, enableRetinaScaling: false });
    bg.visible = true;
    c.viewportTransform = v;
    c.requestRenderAll();
    return url;
  }

  thumb() {
    return this.render({ format: 'jpeg', multiplier: Math.min(1, 480 / Math.max(this.w, this.h)), quality: 0.8 });
  }
}
