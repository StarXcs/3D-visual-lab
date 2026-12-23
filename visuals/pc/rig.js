// Runs the PC model for all four views: where each part is, how solid it looks, the camera, labels and glowing routes.
import { Springs, mat } from '../../core/blocks.js';
import { Studio, pose, glowColor } from '../../core/studio.js';
import { el } from '../../core/ui.js';
import { build, routes } from './model.js';
import { parts, jobs, kinds } from './data.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const STAGE = [0, 23, 30]; // where a part is held while it is open
let model = null;          // built once, shared by the views
const zero = [0, 0, 0], ICE = glowColor('#7fdcff');

function turning(axis, a, c) { // spin about an axis through c
  const s = Math.sin(a), k = Math.cos(a), R = axis === 'x' ? [1, 0, 0, 0, k, s, 0, -s, k] : axis === 'y' ? [k, 0, -s, 0, 1, 0, s, 0, k] : [k, s, 0, -s, k, 0, 0, 0, 1];
  return new Float32Array([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, ...[0, 1, 2].map(i => c[i] - R[i] * c[0] - R[3 + i] * c[1] - R[6 + i] * c[2]), 1]);
}
const apply = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);

export class Rig {
  constructor(stage, { pick, hint }) {
    this.stage = stage; this.onPick = pick;
    document.documentElement.style.colorScheme = 'dark'; // this topic always runs in the dark, so the light paths read well
    this.canvas = el('canvas'); this.wires = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.wires.setAttribute('class', 'wires');
    this.tags = el('div', { className: 'tags' }); this.crumbs = el('nav', { className: 'crumbs' }); this.crumbs.setAttribute('aria-label', 'Where you are');
    this.note = el('p', { className: 'cube-hint low', textContent: hint });
    const z = (t, l, f) => { const b = el('button', { type: 'button', textContent: t, onclick: f }); b.setAttribute('aria-label', l); return b; };
    this.zoomer = el('div', { className: 'zoomer' }, z('+', 'Zoom in', () => this.zoom(1.3)), z('−', 'Zoom out', () => this.zoom(1 / 1.3)));
    stage.append(this.canvas, this.wires, this.tags, this.crumbs, this.zoomer, this.note);
    model ??= build();
    this.engine = new Studio(this.canvas); this.ok = !!this.engine.gl;
    this.S = new Springs(); this.user = 1; this.time = 0; this.angle = 0; this.hover = null; this.flowMesh = {}; this.labels = [];
    this.groups = {};
    this.items = model.map(p => {
      const g = this.groups[p.part] ??= { id: p.part, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], info: parts[p.part] || { out: zero } };
      for (let k = 0; k < 3; k++) { g.lo[k] = Math.min(g.lo[k], p.shape.lo[k]); g.hi[k] = Math.max(g.hi[k], p.shape.hi[k]); }
      return { p, g, glass: !!p.glass, tone: ICE, lit: zero, solid: 0, ghost: 0, dim: 0, glow: 1, c: p.shape.lo.map((v, i) => (v + p.shape.hi[i]) / 2) };
    });
    for (const g of Object.values(this.groups)) { g.c = g.lo.map((v, i) => (v + g.hi[i]) / 2); g.r = Math.hypot(...g.hi.map((v, i) => v - g.lo[i])) / 2; for (const n of ['ex', 'open', 'solid', 'ghost', 'dim', 'lit']) this.S.add(`${g.id}.${n}`, 0, 62, 15.2); for (const n of ['ox', 'oy', 'oz']) this.S.add(`${g.id}.${n}`, 0, 52, 14); }
    for (const it of this.items) { it.key = `${it.p.part}.${it.p.id}`; if (!this.S.all.has('p.' + it.key)) for (const n of ['p.', 'd.', 's.']) this.S.add(n + it.key, n === 's.' ? 1 : 0, 80, 17); }
    for (const id in routes) this.S.add('f.' + id, 0, 50, 14);
    this.S.add('yaw', 58, 26, 9.6); this.S.add('pitch', 24, 26, 9.6); for (const n of ['x', 'y', 'z']) this.S.add(n, n === 'y' ? 23 : 0, 34, 11.4); this.S.add('far', Math.log(260), 30, 10.6);
    this.S.add('spin', 1, 20, 9); this.S.add('inside', 1, 40, 12); this.S.add('floor', 1, 40, 12); for (const n of ['hr', 'hg', 'hb']) this.S.add(n, .3, 20, 9);
    if (this.ok) {
      this.upload(); const font = '"Barlow Condensed","Arial Narrow",sans-serif'; this.engine.print(font);
      document.fonts?.load('600 40px "Barlow Condensed"', 'Aa1').then(f => { if (f.length && this.canvas.isConnected) { this.engine.print(font); this.wake(); } }).catch(() => {});
      this.canvas.addEventListener('webglcontextlost', e => e.preventDefault()); this.canvas.addEventListener('webglcontextrestored', () => { this.flowMesh = {}; this.engine.T = null; this.engine.start(); this.upload(); this.engine.print(font); this.wake(); });
      this.input();
    } else { this.note.textContent = 'This browser cannot draw the 3D model. The panel still has every detail.'; }
    this.scan = calm.matches ? 99 : -4;
    this.watch = new ResizeObserver(() => { this.aim(); this.S.all.get('far').x = this.S.all.get('far').t; this.wake(); }); this.watch.observe(stage);
  }
  upload() { for (const it of this.items) it.mesh = this.engine.load(it.p.shape); }
  destroy() {
    cancelAnimationFrame(this.raf); this.dead = true; this.watch.disconnect(); document.documentElement.style.colorScheme = '';
    for (const n of [this.canvas, this.wires, this.tags, this.crumbs, this.zoomer, this.note]) n.remove();
    this.engine.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }

  /* What to show. part(id) returns { solid, ghost, dim, lit, ex, off }. piece(key) may return { hide, dim, lit }. */
  set({ part, piece = () => ({}), open = null, frame, yaw, pitch, flows = [], labels = [], spin = 1, haze = '#2f6f8f', floor = 1, keepZoom }) {
    const S = this.S; this.open = open; this.view = frame; if (!keepZoom) this.user = 1;
    for (const id in this.groups) {
      const v = part(id) || {}, o = v.off || zero;
      S.to(id + '.ex', v.ex ?? 0); S.to(id + '.open', open === id ? 1 : 0); S.to(id + '.solid', v.solid ?? 0); S.to(id + '.ghost', v.ghost ?? 0); S.to(id + '.dim', v.dim ?? 0); S.to(id + '.lit', v.lit ?? 0);
      if (v.jump) for (const [n, k] of [['ox', 0], ['oy', 1], ['oz', 2]]) { const q = S.all.get(`${id}.${n}`); q.x = v.jump[k]; q.v = 0; }
      S.to(id + '.ox', o[0]); S.to(id + '.oy', o[1]); S.to(id + '.oz', o[2]);
    }
    const seen = new Set();
    for (const it of this.items) { if (seen.has(it.key)) continue; seen.add(it.key); const v = piece(it.p.part, it.p.id) || {}; S.to('p.' + it.key, v.lit ?? 0); S.to('d.' + it.key, v.dim ?? 0); S.to('s.' + it.key, v.hide ? 0 : 1); }
    for (const id in routes) S.to('f.' + id, flows.includes(id) ? 1 : 0);
    if (yaw !== undefined) { const now = S.all.get('yaw').t; S.to('yaw', yaw + Math.round((now - yaw) / 360) * 360); } if (pitch !== undefined) S.to('pitch', pitch);
    S.to('spin', spin); S.to('floor', floor); S.to('inside', open || (part('case')?.ex ?? 0) > .1 ? 0 : 1); glowColor(haze).forEach((c, i) => S.to(['hr', 'hg', 'hb'][i], c));
    this.setLabels(this.ok ? labels : []); this.aim(); if (calm.matches) S.jump(); this.wake();
  }
  aim() { if (!this.view) return; const v = this.view; for (const n of ['x', 'y', 'z']) this.S.to(n, v[n]); this.S.to('far', Math.log(this.engine.distance(v.w, v.h) / this.user)); if (calm.matches) this.S.jump(); }
  zoom(f) { this.user = clamp(this.user * f, .45, 4); this.aim(); this.wake(); }
  // A frame that fits parts and routes, seen from an angle.
  fit(ids, flows, yaw, pitch, { min = 30, pad = 1.16 } = {}) {
    const pts = [], a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, box = (lo, hi) => { for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) pts.push([x, y, z]); };
    for (const k of ids) { const [p, q] = k.split('.'); if (q) this.items.filter(i => i.p.part === p && i.p.id === q).forEach(i => box(i.p.shape.lo, i.p.shape.hi)); else if (this.groups[p] && p !== 'board') box(this.groups[p].lo, this.groups[p].hi); }
    for (const f of flows) for (const l of routes[f].lines) pts.push(...l);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = lo.map((v, i) => (v + hi[i]) / 2), d = hi.map((v, i) => v - lo[i]);
    return { x: c[0], y: c[1], z: c[2], w: Math.max((d[0] * Math.cos(a) + d[2] * Math.abs(Math.sin(a))) * pad, min), h: Math.max((d[1] * Math.cos(b) + (d[2] * Math.cos(a) + d[0] * Math.abs(Math.sin(a))) * Math.sin(b)) * pad, min * .8) };
  }

  // A frame that fits an opened part with all its pieces spread out.
  fitOpen(id) {
    const g = this.groups[id], o = g.info.open, a = o.yaw * Math.PI / 180, b = o.pitch * Math.PI / 180, ax = [[Math.cos(a), 0, -Math.sin(a)], [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)], [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const { p } of g.items ??= this.items.filter(i => i.g === g)) { const m = pose(STAGE, o.rot, 1, g.c.map((c, i) => c - p.move[i])), { lo: l, hi: h } = p.shape; for (const x of [l[0], h[0]]) for (const y of [l[1], h[1]]) for (const z of [l[2], h[2]]) { const q = apply(m, [x, y, z]); ax.forEach((v, i) => { const d = v[0] * q[0] + v[1] * q[1] + v[2] * q[2]; lo[i] = Math.min(lo[i], d); hi[i] = Math.max(hi[i], d); }); } }
    const c = lo.map((v, i) => (v + hi[i]) / 2), at = [0, 1, 2].map(i => ax[0][i] * c[0] + ax[1][i] * c[1] + ax[2][i] * hi[2] * .7 + ax[2][i] * c[2] * .3);
    return { x: at[0], y: at[1], z: at[2], w: (hi[0] - lo[0]) * (this.stage.clientWidth < 600 ? 1.3 : 1.55), h: (hi[1] - lo[1]) * 1.32 };
  }

  /* ---------- Every frame ---------- */
  wake() { if (!this.raf && this.ok && !this.dead) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); } }
  tick(now) {
    const dt = clamp((now - this.last) / 1000, .001, .06), raw = now - this.last, S = this.S; this.last = now; this.time += dt;
    const busy = S.step(dt, now); if (this.scan < 90) { this.scan += dt * 27; if (this.scan > 54) this.scan = 99; }
    this.angle += dt * S.get('spin'); this.render();
    const live = !calm.matches && (S.get('spin') > .02 || Object.keys(routes).some(id => S.get('f.' + id) > .01) || this.scan < 90);
    // If the device is struggling, draw fewer pixels rather than fewer frames.
    if (live) { this.slow = (this.slow ?? 16) * .95 + Math.min(raw, 120) * .05; this.count = (this.count || 0) + 1; if (this.count > 45 && this.slow > 27 && this.engine.scale > .8) { this.engine.scale = Math.max(.8, this.engine.scale * .82); this.count = 0; this.slow = 16; } }
    this.raf = busy || live ? requestAnimationFrame(t => this.tick(t)) : 0;
  }
  camera() { const S = this.S; return this.engine.camera({ yaw: S.get('yaw'), pitch: S.get('pitch'), x: S.get('x'), y: S.get('y'), z: S.get('z'), dist: Math.exp(S.get('far')) }); }
  render() {
    const S = this.S, e = this.engine; if (e.gl.isContextLost()) return;
    for (const g of Object.values(this.groups)) {
      const k = n => S.get(`${g.id}.${n}`), open = k('open'), ex = k('ex'), I = g.info, home = g.c.map((c, i) => c + I.out[i] * ex + [k('ox'), k('oy'), k('oz')][i]);
      g.open = open; g.ex = ex; g.at = home.map((v, i) => v + (STAGE[i] - v) * open); g.rot = (I.open?.rot || zero).map(v => v * open); g.solid = k('solid'); g.ghost = k('ghost'); g.dim = k('dim'); g.lit = k('lit');
    }
    const scanning = this.scan < 90 ? 1 : 0;
    for (const it of this.items) {
      const { g, p } = it, key = it.key, tone = g.info.job ? jobs[g.info.job].color : '#7fdcff';
      const apart = Math.max(g.open, p.part === 'case' ? g.ex * .8 : p.part === 'fans' && p.id === 'exhaust' ? g.ex * 0 : 0), extra = p.part === 'fans' && p.id === 'exhaust' ? -2 * g.info.out[0] * g.ex : 0;
      it.m = pose([g.at[0] + extra, g.at[1], g.at[2]], g.rot, 1, g.c.map((c, i) => c - p.move[i] * apart));
      if (p.spin) it.m = mat.mul(it.m, turning(p.spin.axis, this.angle * p.spin.v, p.spin.c));
      const show = S.get('s.' + key), lit = clamp(g.lit + S.get('p.' + key), 0, 1.4) + (this.hover === (this.open ? key : p.part) ? .35 : 0);
      it.solid = g.solid * show; it.ghost = Math.max(g.ghost * show, scanning * g.solid * .55 * show); it.dim = clamp(g.dim + S.get('d.' + key), 0, 1); it.lit = lit > .005 ? (it.hue ??= glowColor(tone)).map(v => v * lit * .55) : zero;
      if (p.part === 'case' && p.id === 'screws') it.solid *= clamp(1 - g.ex * 2.4, 0, 1);
      if (it.glass) it.solid *= clamp(1 - g.ex * 1.6, 0, 1) * (scanning ? clamp((this.scan - 40) / 12, 0, 1) : 1);
      it.glow = 1 - it.dim * .4; it.hit = it.solid > .35 || it.ghost > .1 && !scanning; if (this.open) it.hit = p.part === this.open && it.solid > .35;
    }
    const flows = []; for (const id in routes) { const on = S.get('f.' + id); if (on > .01) { const r = routes[id], c = kinds[r.type]; flows.push({ mesh: this.flowMesh[id] ??= e.loadFlow(r.lines, r.type === 'air' ? .34 : r.type === 'heat' ? .24 : .16), on, a: glowTone(c[1]), b: glowTone(c[2]) }); } }
    e.resize(); this.cam = this.camera();
    e.draw(this.cam, { time: this.time, inside: S.get('inside'), floor: -1.25, floorFade: S.get('floor'), haze: [S.get('hr'), S.get('hg'), S.get('hb')], scan: this.scan }, this.items, flows);
    this.place();
  }

  /* ---------- Labels with leader lines ---------- */
  setLabels(list) {
    const same = list.length === this.labels.length && list.every((l, i) => l.key === this.labels[i].key && l.text === this.labels[i].text);
    if (same) { list.forEach((l, i) => { this.labels[i].on = l.on; this.labels[i].el.classList.toggle('on', !!l.on); }); return; }
    this.tags.replaceChildren(); this.wires.replaceChildren();
    this.labels = list.map(l => {
      const [part, id] = l.key.split('.'), items = this.items.filter(i => i.p.part === part && (!id || i.p.id === id)), g = this.groups[part], b = el('button', { type: 'button', textContent: l.text, className: 'tag' + (l.on ? ' on' : ''), onclick: () => this.onPick(part, id, true) });
      const at = id ? [0, 1, 2].map(k => (Math.min(...items.map(i => i.p.shape.lo[k])) + Math.max(...items.map(i => i.p.shape.hi[k]))) / 2) : g.info.at || g.c;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 2.6); const G = document.createElementNS('http://www.w3.org/2000/svg', 'g'); G.append(line, dot); this.wires.append(G); this.tags.append(b);
      return { ...l, el: b, line, dot, G, at, item: items[0], side: 0 };
    });
  }
  place() {
    const W = this.stage.clientWidth, H = this.stage.clientHeight, L = this.labels; if (!L.length) return;
    for (const l of L) { const p = this.engine.project(this.cam, apply(l.item.p.spin ? pose([l.item.g.at[0], l.item.g.at[1], l.item.g.at[2]], l.item.g.rot, 1, l.item.g.c.map((c, i) => c - l.item.p.move[i] * l.item.g.open)) : l.item.m, l.at)); l.x = p[0]; l.y = p[1]; l.w ??= l.el.offsetWidth; }
    const mid = L.reduce((s, l) => s + l.x, 0) / L.length, sorted = [...L].sort((a, b) => a.x - b.x), half = Math.ceil(L.length / 2);
    sorted.forEach((l, i) => { const want = i < half ? -1 : 1; if (!l.side || (Math.abs(i - half + .5) > 1 && want !== l.side) || Math.abs(l.x - mid) > 26) l.side = want; });
    const top = 74, low = H - (this.note.isConnected ? 38 : 14), gap = 29;
    for (const side of [-1, 1]) {
      const col = L.filter(l => l.side === side).sort((a, b) => a.y - b.y), n = col.length, start = side > 0 ? Math.max(top, 116) : top; let y = start;
      col.forEach((l, i) => { l.ty = clamp(l.y, y, Math.max(y, low - (n - 1 - i) * gap)); y = l.ty + gap; });
      for (const l of col) { l.sy = l.sy === undefined ? l.ty : l.sy + (l.ty - l.sy) * (calm.matches ? 1 : .25); const x = side < 0 ? 10 : W - 10 - l.w, edge = side < 0 ? x + l.w + 3 : x - 3, bend = edge + side * -10; l.el.style.transform = `translate(${x}px,${l.sy - 13}px)`; l.line.setAttribute('d', `M${edge} ${l.sy.toFixed(1)}H${bend}L${l.x.toFixed(1)} ${l.y.toFixed(1)}`); l.dot.setAttribute('cx', l.x); l.dot.setAttribute('cy', l.y); l.G.setAttribute('class', l.on ? 'on' : ''); }
    }
  }

  /* ---------- Fingers and mouse ---------- */
  input() {
    const c = this.canvas, on = new Map(), S = this.S; let moved = 0, gap = 0, wait = 0;
    const at = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const hit = e => { const i = this.cam ? this.engine.pick(this.cam, this.items, ...at(e)) : -1; return i < 0 ? null : this.items[i]; };
    const far = () => { const [a, b] = [...on.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.onpointerdown = e => { e.stopPropagation(); on.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (on.size === 1) moved = 0; else { moved = 99; gap = far(); } try { c.setPointerCapture(e.pointerId); } catch {} };
    c.onpointermove = e => {
      e.stopPropagation(); const p = on.get(e.pointerId);
      if (!p) { if (e.pointerType === 'mouse' && !wait) wait = requestAnimationFrame(() => { wait = 0; if (this.dead) return; const h = hit(e), k = h ? (this.open ? h.key : h.p.part) : null; if (k !== this.hover) { this.hover = k; c.style.cursor = k ? 'pointer' : ''; this.wake(); } }); return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (on.size === 2) { const d = far(); if (gap) this.zoom(d / gap); gap = d; return; } if (moved < 7) return;
      this.note.remove(); S.to('yaw', S.all.get('yaw').t - dx * .42); S.to('pitch', clamp(S.all.get('pitch').t + dy * .3, -12, 82)); if (calm.matches) S.jump(); this.wake();
    };
    c.onpointerup = c.onpointercancel = e => { e.stopPropagation(); if (!on.delete(e.pointerId) || e.type !== 'pointerup' || moved >= 7) return; const h = hit(e); this.note.remove(); this.onPick(h?.p.part ?? null, h?.p.id); };
    c.onpointerleave = () => { if (this.hover) { this.hover = null; this.wake(); } };
    c.onwheel = e => { e.stopPropagation(); e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0013)); };
  }
}
const glowTone = h => glowColor(h).map(v => Math.pow(v, .6));
