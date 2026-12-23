// A ready-made 3D view on top of Studio: camera, zoom, dragging, tapping, labels with leader lines and the draw loop.
// Extend it, fill this.items ({ mesh, m, part, id, ... }) and write pose(dt) to place them each frame.
import { Springs } from './blocks.js';
import { Studio, glowColor } from './studio.js';
import { el } from './ui.js';

export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const NONE = [0, 0, 0];
export const at = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);
const NS = 'http://www.w3.org/2000/svg', svg = (n, c) => { const e = document.createElementNS(NS, n); if (c) e.setAttribute('class', c); return e; };

export class Viewer {
  constructor(stage, { pick, hint }) {
    this.stage = stage; this.onPick = pick; document.documentElement.style.colorScheme = 'dark';
    this.canvas = el('canvas'); this.wires = svg('svg', 'wires'); this.tags = el('div', { className: 'tags' }); this.crumbs = el('nav', { className: 'crumbs' }); this.crumbs.setAttribute('aria-label', 'Where you are');
    this.note = el('p', { className: 'cube-hint low', textContent: hint });
    const z = (t, l, f) => { const b = el('button', { type: 'button', textContent: t, onclick: () => this.zoom(f) }); b.setAttribute('aria-label', l); return b; };
    this.zoomer = el('div', { className: 'zoomer' }, z('+', 'Zoom in', 1.3), z('−', 'Zoom out', 1 / 1.3));
    stage.append(this.canvas, this.wires, this.tags, this.crumbs, this.zoomer, this.note);
    this.engine = new Studio(this.canvas); this.ok = !!this.engine.gl; this.S = new Springs(); this.user = 1; this.time = 0; this.items = []; this.flows = []; this.labels = []; this.hover = null; this.pointer = [0, 0]; this.tilt = [-4, 82]; // how far it can be tipped up and down
    this.look = { time: 0, inside: 0, floor: 0, floorFade: 1, haze: [.3, .1, .05], scan: 99 };
    for (const [n, v, k, c] of [['yaw', 40, 22, 9], ['pitch', 22, 22, 9], ['x', 0, 26, 10], ['y', 20, 26, 10], ['z', 0, 26, 10], ['far', Math.log(330), 24, 9.6], ['hr', .2, 16, 8], ['hg', .07, 16, 8], ['hb', .03, 16, 8]]) this.S.add(n, v, k, c);
    if (!this.ok) this.note.textContent = 'This browser cannot draw the 3D model. The panel still has every detail.';
  }
  // Call once the items exist.
  begin() {
    if (this.ok) {
      this.upload(); const font = '"Barlow Condensed","Arial Narrow",sans-serif'; this.engine.print(font);
      document.fonts?.load('600 40px "Barlow Condensed"', 'Aa1').then(f => { if (f.length && this.canvas.isConnected) { this.engine.print(font); this.wake(); } }).catch(() => {});
      this.canvas.addEventListener('webglcontextlost', e => e.preventDefault()); this.canvas.addEventListener('webglcontextrestored', () => { this.engine.T = null; this.engine.start(); this.upload(); this.engine.print(font); this.wake(); });
      this.input();
    }
    this.watch = new ResizeObserver(() => { this.aim(); const f = this.S.all.get('far'); f.x = f.t; this.wake(); }); this.watch.observe(this.stage);
  }
  upload() {}
  pose() {}
  destroy() { cancelAnimationFrame(this.raf); this.dead = true; this.watch?.disconnect(); document.documentElement.style.colorScheme = ''; for (const n of [this.canvas, this.wires, this.tags, this.crumbs, this.zoomer, this.note]) n.remove(); this.engine.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }

  show({ frame, yaw, pitch, labels = [], haze, keepZoom }) {
    const S = this.S; this.view = frame || this.view; if (!keepZoom) this.user = 1;
    if (yaw !== undefined) { const now = S.all.get('yaw').t; S.to('yaw', yaw + Math.round((now - yaw) / 360) * 360); } if (pitch !== undefined) S.to('pitch', pitch);
    if (haze) glowColor(haze).forEach((c, i) => S.to(['hr', 'hg', 'hb'][i], c));
    this.setLabels(this.ok ? labels : []); this.aim(); if (calm.matches) S.jump(); this.wake();
  }
  aim() { if (!this.view) return; const v = this.view; for (const n of ['x', 'y', 'z']) this.S.to(n, v[n]); this.S.to('far', Math.log(this.engine.distance(v.w, v.h) / this.user)); if (calm.matches) this.S.jump(); }
  zoom(f) { this.user = clamp(this.user * f, .45, 4); this.aim(); this.wake(); }
  wake() { if (!this.raf && this.ok && !this.dead) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); } }
  tick(now) {
    const raw = now - this.last, dt = clamp(raw / 1000, .001, .06), S = this.S; this.last = now; if (!calm.matches) this.time += dt; const busy = S.step(dt, now);
    if (!this.engine.gl.isContextLost()) {
      this.engine.resize(); this.pose(dt); const L = this.look; L.time = this.time; L.haze = ['hr', 'hg', 'hb'].map(n => S.get(n) * (this.mood || 1));
      this.cam = this.engine.camera({ yaw: S.get('yaw'), pitch: S.get('pitch'), x: S.get('x'), y: S.get('y'), z: S.get('z'), dist: Math.exp(S.get('far')), under: this.tilt[0] < -10 ? clamp((4 - S.get('pitch')) / 22, 0, 1) : 0 });
      this.engine.draw(this.cam, L, this.items, this.flows); this.place();
    }
    const live = !calm.matches; if (live) { this.slow = (this.slow ?? 16) * .95 + Math.min(raw, 120) * .05; this.count = (this.count || 0) + 1; if (this.count > 45 && this.slow > 27 && this.engine.scale > .8) { this.engine.scale = Math.max(.8, this.engine.scale * .82); this.count = 0; this.slow = 16; } }
    this.raf = busy || live ? requestAnimationFrame(t => this.tick(t)) : 0;
  }

  // labels: [{ key, text, on, at: () => [x, y, z], seen: () => true or false }]. seen is optional and hides a label whose part is out of sight.
  setLabels(list) {
    if (list.length === this.labels.length && list.every((l, i) => l.key === this.labels[i].key && l.text === this.labels[i].text)) { list.forEach((l, i) => { this.labels[i].on = l.on; this.labels[i].at = l.at; this.labels[i].seen = l.seen; this.labels[i].el.classList.toggle('on', !!l.on); }); return; }
    this.tags.replaceChildren(); this.wires.replaceChildren();
    this.labels = list.map(l => { const b = el('button', { type: 'button', textContent: l.text, className: 'tag' + (l.on ? ' on' : ''), onclick: () => this.onPick(l.key, true) }), line = svg('path'), dot = svg('circle'), g = svg('g'); dot.setAttribute('r', 2.6); g.append(line, dot); this.wires.append(g); this.tags.append(b); return { ...l, el: b, line, dot, g, side: 0 }; });
  }
  place() {
    const W = this.stage.clientWidth, H = this.stage.clientHeight, L = this.labels.filter(l => { const on = !l.seen || l.seen(); if (l.shown !== on) { l.shown = on; l.el.hidden = !on; l.g.style.display = on ? '' : 'none'; } return on; }); if (!L.length) return;
    for (const l of L) { [l.x, l.y] = this.engine.project(this.cam, l.at()); l.w ??= l.el.offsetWidth; }
    const mid = L.reduce((s, l) => s + l.x, 0) / L.length, half = Math.ceil(L.length / 2);
    [...L].sort((a, b) => a.x - b.x).forEach((l, i) => { const want = L.length < 5 ? (l.x < W * .5 ? -1 : 1) : i < half ? -1 : 1; if (!l.side || Math.abs(l.x - (L.length < 5 ? W * .5 : mid)) > 40) l.side = want; });
    const low = H - (this.stage.querySelector('.speech.in') ? 78 : this.note.isConnected ? 38 : 14), gap = 29;
    for (const side of [-1, 1]) {
      const col = L.filter(l => l.side === side).sort((a, b) => a.y - b.y), n = col.length; let y = side > 0 ? 116 : this.crumbs.childElementCount ? 74 : 24;
      col.forEach((l, i) => { l.ty = clamp(l.y, y, Math.max(y, low - (n - 1 - i) * gap)); y = l.ty + gap; });
      for (const l of col) { l.sy = l.sy === undefined ? l.ty : l.sy + (l.ty - l.sy) * (calm.matches ? 1 : .2); const x = side < 0 ? 10 : W - 10 - l.w, edge = side < 0 ? x + l.w + 3 : x - 3; l.el.style.transform = `translate(${x}px,${l.sy - 13}px)`; l.line.setAttribute('d', `M${edge} ${l.sy.toFixed(1)}H${edge - side * 10}L${l.x.toFixed(1)} ${l.y.toFixed(1)}`); l.dot.setAttribute('cx', l.x); l.dot.setAttribute('cy', l.y); l.g.setAttribute('class', l.on ? 'on' : ''); }
    }
  }
  input() {
    const c = this.canvas, on = new Map(), S = this.S; let moved = 0, gap = 0, wait = 0;
    const spot = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, hit = e => { const i = this.cam ? this.engine.pick(this.cam, this.items, ...spot(e)) : -1; return i < 0 ? null : this.items[i]; };
    const far = () => { const [a, b] = [...on.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.onpointerdown = e => { e.stopPropagation(); on.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (on.size === 1) moved = 0; else { moved = 99; gap = far(); } try { c.setPointerCapture(e.pointerId); } catch {} };
    c.onpointermove = e => {
      e.stopPropagation(); const p = on.get(e.pointerId), s = spot(e); this.pointer = [s[0] / c.clientWidth * 2 - 1, 1 - s[1] / c.clientHeight * 2]; this.seen = performance.now();
      if (!p) { if (e.pointerType === 'mouse' && !wait) wait = requestAnimationFrame(() => { wait = 0; if (this.dead) return; const k = hit(e)?.part ?? null; if (k !== this.hover) { this.hover = k; c.style.cursor = k ? 'pointer' : ''; this.wake(); } }); return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (on.size === 2) { const d = far(); if (gap) this.zoom(d / gap); gap = d; return; } if (moved < 7) return;
      this.note.remove(); S.to('yaw', S.all.get('yaw').t - dx * .42); S.to('pitch', clamp(S.all.get('pitch').t + dy * .3, ...this.tilt)); if (calm.matches) S.jump(); this.wake();
    };
    c.onpointerup = c.onpointercancel = e => { e.stopPropagation(); if (!on.delete(e.pointerId) || e.type !== 'pointerup' || moved >= 7) return; this.note.remove(); const h = hit(e); this.onPick(h?.part ?? null, false, h); };
    c.onpointerleave = () => { if (this.hover) { this.hover = null; this.wake(); } };
    c.onwheel = e => { e.stopPropagation(); e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0013)); };
  }
}
