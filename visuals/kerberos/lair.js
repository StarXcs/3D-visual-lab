// The living scene: moves the dragon's necks and heads, carries tickets, opens the gate and breathes fire.
import { mat } from '../../core/blocks.js';
import { pose as turn, glowColor } from '../../core/studio.js';
import { Viewer, calm, clamp, at, NONE } from '../../core/viewer.js';
import { shapes, HUES, HEADS } from './dragon.js';

const N = 10;                              // plates in each neck
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const face = (p, fwd, up, s = 1) => { const z = norm(fwd), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1]); };
const bez = (a, b, c, d, t) => { const u = 1 - t; return a.map((v, i) => u * u * u * v + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); };
const cat = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, a = P[Math.max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[Math.min(i + 2, n)]; return b.map((v, q) => .5 * (2 * v + (c[q] - a[q]) * f + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * f * f + (3 * v - a[q] - 3 * c[q] + d[q]) * f * f * f)); };

export const SPOTS = { you: [-31, 15, 21], gate: [36, 11, 17], hoard: [0, 11, 10], h0: [-20, 23, 21], h1: [0, 27, 21], h2: [24, 24, 21], rogue: [15, 9, 36], away: [0, -20, 0] };
const REST = [[-18.5, 30, 10], [0, 40.5, 6], [19, 32, 9]], LOOK = [[-31, 9, 24], [0, 15, 44], [37, 10, 22]], ROOT = [[-4, 17.5, -1], [0, 19.5, -2], [4, 17.5, -1]];
const GATE = turn([39, 0, 4], [0, -32, 0], 1, NONE), YOU = turn([-32, 0, 19], [0, 36, 0], 1, NONE), ROGUE = turn([15, 2.4, 35], [0, -16, 0], 1, NONE);
const BODY = [[0, 13, -5], [2, 10, -13], [10, 6, -20], [22, 4.6, -18], [25.5, 4, -7], [22, 3.4, 4], [23.5, 3, 15], [16, 2.6, 24], [3, 2.2, 27.5], [-10, 1.8, 25], [-18, 1.6, 19], [-24.5, 2.2, 13], [-27, 4.6, 8]].map(p => p);
const curveTo = (a, b, lift = 7) => [a, add(mix(a, b, .3), [0, lift, 0]), add(mix(a, b, .7), [0, lift, 0]), b];
export const ROADS = { // glowing routes between places
  'you-h0': ['amber', 'amber', curveTo(SPOTS.you, SPOTS.h0, 5)], 'h0-you': ['crimson', 'amber', curveTo(SPOTS.h0, SPOTS.you, 9)], 'you-h1': ['silver', 'crimson', curveTo(SPOTS.you, SPOTS.h1, 8)], 'h1-you': ['crimson', 'cyan', curveTo(SPOTS.h1, SPOTS.you, 13)],
  'you-h2': ['silver', 'cyan', [SPOTS.you, [-16, 12, 34], [8, 12, 36], SPOTS.h2]], 'h2-you': ['cyan', 'silver', [SPOTS.h2, [8, 19, 38], [-16, 19, 36], SPOTS.you]], 'h2-gate': ['cyan', 'cyan', curveTo(SPOTS.h2, SPOTS.gate, 2)],
  'hoard-h0': ['amber', 'amber', [SPOTS.hoard, [-8, 19, 15], [-14, 27, 14], REST[0]]], 'hoard-h1': ['crimson', 'crimson', [SPOTS.hoard, [0, 20, 15], [0, 30, 14], REST[1]]], 'gate-h2': ['cyan', 'cyan', [[39, 9, 4], [34, 17, 13], [27, 26, 13], REST[2]]],
  'rogue-h0': ['crimson', 'amber', [SPOTS.rogue, [4, 14, 38], [-10, 20, 32], SPOTS.h0]], 'h0-rogue': ['amber', 'crimson', [SPOTS.h0, [-8, 26, 30], [6, 20, 37], SPOTS.rogue]], 'rogue-h1': ['crimson', 'crimson', curveTo(SPOTS.rogue, SPOTS.h1, 6)], 'h1-rogue': ['cyan', 'crimson', [SPOTS.h1, [6, 34, 30], [14, 24, 38], SPOTS.rogue]],
  'rogue-h2': ['crimson', 'cyan', curveTo(SPOTS.rogue, SPOTS.h2, 3)], 'you-rogue': ['crimson', 'crimson', [SPOTS.you, [-18, 9, 38], [2, 9, 42], SPOTS.rogue]], 'hoard-rogue': ['crimson', 'crimson', [SPOTS.hoard, [5, 16, 20], [12, 15, 30], SPOTS.rogue]], 'gate-rogue': ['cyan', 'crimson', [[38, 9, 6], [34, 13, 24], [25, 13, 34], SPOTS.rogue]]
};

export class Lair extends Viewer {
  constructor(stage, o) {
    super(stage, o); const S = this.S, look = this.look; look.floor = -1.3; this.mood = 1.5; look.line = [1, .42, .16];
    this.meshes = {}; this.parts = {};
    const put = (part, shape, x = {}) => { const it = { shape, part, m: null, solid: 1, ghost: 0, dim: 0, lit: NONE, glow: 1, tone: glowColor('#ff8a4a'), hit: true, ...x, hue: glowColor(x.hue || '#ff8a4a') }; this.items.push(it); (this.parts[part] ??= []).push(it); return it; };
    this.neck = HEADS.map((h, k) => ({ plates: Array.from({ length: N }, () => put('h' + k, 'plate' + k, { hue: HUES[h] })), skull: put('h' + k, 'skull' + k, { hue: HUES[h] }), jaw: put('h' + k, 'jaw' + k, { hue: HUES[h] }), maw: put('h' + k, 'maw' + k, { hue: HUES[h] }) }));
    this.body = Array.from({ length: 46 }, () => put('body', 'plateB')); this.chest = put('body', 'chest'); this.limbs = [put('body', 'limb'), put('body', 'limb2')]; this.tail = put('body', 'tail');
    put('floor', 'dais', { hit: false, still: true }); put('hoard', 'hoard', { still: true }); put('you', 'laptop', { m: YOU, still: true }); put('gate', 'gate', { m: GATE, still: true }); this.doors = [put('gate', 'door'), put('gate', 'door')]; put('rogue', 'intruder', { m: ROGUE, still: true, hue: HUES.crimson });
    this.keys = { yours: put('ky', 'keyAmber', { hue: HUES.amber }), dragon: put('kg', 'keyCrimson', { hue: HUES.crimson }), server: put('ks', 'keyCyan', { hue: HUES.cyan }) };
    this.tokens = {}; for (const [id, mesh] of [['time', 'clock'], ['tgt', 'tgt'], ['key1', 'keySilver'], ['st', 'st'], ['key2', 'keySilver'], ['fake', 'fake'], ['yours', 'keyAmber'], ['dragon', 'keyCrimson'], ['server', 'keyCyan']]) { this.tokens[id] = { it: put('t-' + id, mesh, { hit: false }), seals: Object.fromEntries(['Amber', 'Crimson', 'Cyan', 'Silver'].map(c => [c.toLowerCase(), put('t-' + id, 'seal' + c, { hit: false })])) }; for (const n of ['x', 'y', 'z']) S.add(`t.${id}.${n}`, 0, 11, 6.4); S.add(`t.${id}.s`, 0, 60, 13); for (const c of ['amber', 'crimson', 'cyan', 'silver']) S.add(`t.${id}.${c}`, 0, 46, 12); }
    for (let k = 0; k < 3; k++) { ['x', 'y', 'z'].forEach((n, i) => { S.add(`h${k}.p${n}`, REST[k][i], 13, 6.4); S.add(`h${k}.l${n}`, LOOK[k][i], 16, 7.4); }); S.add(`h${k}.jaw`, .1, 60, 12); S.add(`h${k}.fire`, 0, 26, 9); S.add(`h${k}.glow`, .7, 30, 10); }
    for (const p of ['h0', 'h1', 'h2', 'body', 'hoard', 'you', 'gate', 'rogue', 'ky', 'kg', 'ks', 'floor']) { S.add(p + '.dim', 0, 40, 12); S.add(p + '.lit', 0, 40, 12); S.add(p + '.on', p === 'rogue' ? 0 : 1, 40, 12); S.add(p + '.ghost', 0, 40, 12); }
    S.add('open', 0, 12, 6.5); for (const id in ROADS) S.add('r.' + id, 0, 40, 12); this.road = {}; this.state = {};
    for (const it of this.items) it.m ??= turn(NONE, NONE, 1, NONE);
    this.begin();
  }
  upload() { this.meshes = {}; for (const it of this.items) it.mesh = this.meshes[it.shape] ??= this.engine.load(shapes[it.shape]); this.road = {}; this.fireMesh = null; this.emberMesh = null; }

  /* set({ heads: [{ at, look, jaw, fire, glow }], parts: { id: { dim, lit, on, ghost } }, tokens: { id: { at, seal, from } }, roads, open, keys, ... }) */
  set({ heads = [], parts = {}, tokens = {}, roads = [], open = 0, keys = true, ...view }) {
    const S = this.S;
    for (let k = 0; k < 3; k++) { const h = heads[k] || {}, p = h.at || REST[k], l = h.look || LOOK[k]; ['x', 'y', 'z'].forEach((n, i) => { S.to(`h${k}.p${n}`, p[i]); S.to(`h${k}.l${n}`, l[i]); }); S.to(`h${k}.jaw`, h.jaw ?? .08); S.to(`h${k}.fire`, h.fire ?? 0); S.to(`h${k}.glow`, h.glow ?? .75); }
    for (const p of ['h0', 'h1', 'h2', 'body', 'hoard', 'you', 'gate', 'rogue', 'ky', 'kg', 'ks', 'floor']) { const v = parts[p] || {}; S.to(p + '.dim', v.dim ?? 0); S.to(p + '.lit', v.lit ?? 0); S.to(p + '.ghost', v.ghost ?? 0); S.to(p + '.on', v.on ?? (p === 'rogue' ? 0 : p[0] === 'k' ? (keys ? 1 : 0) : 1)); }
    for (const id in this.tokens) {
      const t = tokens[id], n = `t.${id}.`; S.to(n + 's', t ? t.size ?? 1 : 0); for (const c of ['amber', 'crimson', 'cyan', 'silver']) S.to(n + c, t?.seal === c ? 1 : 0);
      if (!t) continue; const p = Array.isArray(t.at) ? t.at : add(SPOTS[t.at], t.off || NONE), hidden = S.get(n + 's') < .05, from = t.from && (Array.isArray(t.from) ? t.from : SPOTS[t.from]);
      ['x', 'y', 'z'].forEach((a, i) => { const s = S.all.get(n + a); if (from && (hidden || t.again)) { s.x = from[i]; s.v = 0; } else if (hidden) { s.x = p[i]; s.v = 0; } S.to(n + a, p[i]); });
    }
    for (const id in ROADS) S.to('r.' + id, roads.includes(id) ? 1 : 0); S.to('open', open); this.show(view);
  }

  pose() {
    const S = this.S, t = this.time, breath = Math.sin(t * 1.15), three = n => ['x', 'y', 'z'].map(a => S.get(n + a)), follow = !calm.matches && performance.now() - (this.seen || -1e5) < 4000 && this.curious ? 1 : 0;
    this.watchful = (this.watchful || 0) + (follow - (this.watchful || 0)) * .05;
    // Body: one long armoured coil that ends in front of the hoard
    const n = this.body.length; this.along ??= spread(n); for (let i = 0; i < n; i++) { const [u, girth] = this.along[i], p = cat(BODY, u), q = cat(BODY, Math.min(1, u + .012)), s = girth * (1 + breath * .012 * (1 - u)); p[1] += Math.sin(t * .8 - u * 9) * .25 * u; this.body[i].m = face(p, sub(p, q), [0, 1, u < .06 ? -.6 : 0], s); }
    { const p = cat(BODY, .992), q = cat(BODY, .95), w = Math.sin(t * 1.3) * 1.2; this.tail.m = face([p[0], p[1] + .2 + w * .3, p[2]], sub(q, [p[0], p[1] + w, p[2]]), [0, 1, 0], .8); }
    this.chest.m = turn([0, 13.6 + breath * .16, -2], [-26, 0, 0], 1 + breath * .008, NONE); for (const l of this.limbs) l.m = turn([0, 0, 0], NONE, 1, NONE);
    // Necks and heads
    for (let k = 0; k < 3; k++) {
      const h = this.neck[k], ph = k * 2.1, fire = S.get(`h${k}.fire`), sway = [Math.sin(t * .62 + ph) * 1.1, Math.sin(t * .9 + ph * 1.7) * .8 + breath * .3, Math.cos(t * .5 + ph) * .8], P = add(three(`h${k}.p`), sway, 1 - fire * .6);
      let L = three(`h${k}.l`); if (this.watchful > .01) L = mix(L, add(P, [this.pointer[0] * 34 + 0, this.pointer[1] * 22 - 10, 40]), this.watchful * .55); L = add(L, [Math.sin(t * .7 + ph) * 1.4, Math.sin(t * .47 + ph) * 1, 0]);
      const F = norm(sub(L, P)), R = ROOT[k], up = [F[0] * -.1, 1, 0], back = add(P, F, -3.6), reach = Math.hypot(...sub(back, R)), side = (k - 1) * 9, C1 = [R[0] + side, R[1] + reach * .42, R[2] - 9 + Math.sin(t * .8 + ph) * 1.2], C2 = add(back, F, -reach * .42).map((v, i) => i === 1 ? v + 3.4 : v);
      const at2 = u => bez(R, C1, C2, back, u); let len = [0], pts = [R]; for (let i = 1; i <= 30; i++) { pts.push(at2(i / 30)); len.push(len[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1]))); }
      const size = i => 1.62 - .62 * i / (N - 1), total = Array.from({ length: N }, (_, i) => size(i)).reduce((a, b) => a + b), step = len[30] / total; let run = 0, j = 0;
      for (let i = 0; i < N; i++) { const d = (run + size(i) / 2) * step; run += size(i); while (j < 29 && len[j + 1] < d) j++; const f = (d - len[j]) / (len[j + 1] - len[j] || 1), p = mix(pts[j], pts[j + 1], f), u = d / len[30], T = norm(sub(at2(Math.min(1, u + .02)), at2(Math.max(0, u - .02)))); h.plates[i].m = face(p, T, mix([0, .35, -1], up, Math.min(1, u * 1.15)), size(i)); h.plates[i].pulse = fire * Math.max(0, Math.sin(u * 7 - t * 9)); }
      const gape = S.get(`h${k}.jaw`) + fire * .5 + Math.max(0, Math.sin(t * .55 + ph * 2)) * .05, H = face(P, F, up, 1.06), lift = turn(NONE, [-gape * 13, 0, 0], 1, NONE); h.m = H; h.skull.m = mat.mul(H, lift); h.jaw.m = mat.mul(H, turn([0, -1, -1.9], [gape * 27, 0, 0], 1, NONE)); h.maw.m = mat.mul(H, turn([0, -.15, 0], NONE, .3 + gape * .75, NONE)); h.P = P;
      const g = S.get(`h${k}.glow`); for (const it of [h.skull, h.jaw, h.maw]) it.level = g * (1 + fire); for (const it of h.plates) it.level = g * (.62 + it.pulse * 1.6);
    }
    for (const it of [...this.body, this.chest]) it.level = .5 + breath * .12;
    const open = S.get('open') * 112; this.doors[0].m = mat.mul(GATE, turn([-6.4, 0, 1.5], [0, -open, 0], 1, NONE)); this.doors[1].m = mat.mul(GATE, turn([6.4, 0, 1.5], [0, 180 + open, 0], 1, NONE));
    const bob = (p, i, s = 1) => turn([p[0], p[1] + Math.sin(t * 1.4 + i) * .5, p[2]], [0, t * 38 + i * 60, 0], s, NONE);
    this.keys.yours.m = bob([-32, 19.5, 18.6], 0, .85 * S.get('ky.on')); this.keys.dragon.m = bob([0, 9.6, 10], 1, 1.15 * S.get('kg.on')); this.keys.server.m = bob([39, 24.6, 5.6], 2, .95 * S.get('ks.on'));
    // Tickets
    for (const id in this.tokens) {
      const k = this.tokens[id], b = `t.${id}.`, s = clamp(S.get(b + 's'), 0, 1.4), p = three(b), v = Math.hypot(...['x', 'y', 'z'].map(a => S.all.get(b + a).v)), w = [p[0], p[1] + Math.sin(t * 1.5) * .35 + Math.min(v * .12, 5), p[2]], spin = Math.sin(t * .9) * 24 + (S.get('yaw') * .8); k.w = w;
      k.it.m = turn(w, [0, spin, 0], Math.max(s, .001) * .92, NONE); k.it.solid = s > .03 ? 1 : 0;
      for (const c in k.seals) { const o = clamp(S.get(b + c), 0, 1.3); k.seals[c].m = turn(w, [t * 34, t * 58, 0], Math.max(s, .001) * (1.6 - .7 * o) * .92, NONE); k.seals[c].solid = 0; k.seals[c].ghost = o * s * 3.2; k.seals[c].tone = glowColor(HUES[c]); }
    }
    for (const it of this.items) {
      if (it.part.startsWith('t-')) { it.glow = 1; continue; } const p = it.part, on = S.get(p + '.on'), lit = S.get(p + '.lit') + (this.hover === p && p !== 'floor' ? .35 : 0);
      it.solid = on; it.ghost = S.get(p + '.ghost'); if (it.ghost > .01) it.solid = on * (1 - Math.min(1, it.ghost * 2)); it.dim = S.get(p + '.dim'); it.lit = lit > .005 ? it.hue.map(v => v * lit * .5) : NONE; it.glow = (it.level ?? 1) * (1 + lit * .8);
    }
    // Roads, fire and drifting embers
    const F = this.flows = []; for (const id in ROADS) { const on = S.get('r.' + id); if (on > .01) { const [a, b, pts] = ROADS[id]; F.push({ mesh: this.road[id] ??= this.engine.loadFlow([pts], .24), on, a: glowColor(HUES[a]), b: glowColor(HUES[b]), speed: 1 }); } }
    for (let k = 0; k < 3; k++) { const f = S.get(`h${k}.fire`); if (f > .02) F.push({ mesh: this.fireMesh ??= this.engine.loadFlow(flames(), .95), on: f * .3, tail: 1, a: glowColor(['#ffcf5a', '#ff9a6a', '#9fe6ff'][k]), b: glowColor(['#ff5a10', '#ff1530', '#1478ff'][k]), speed: 4.2, m: this.neck[k].m }); }
    F.push({ mesh: this.emberMesh ??= this.engine.loadFlow(embers(), .07), on: .34, a: glowColor('#ffb060'), b: glowColor('#ff5a20'), speed: .4 });
  }
  lens({ frame: f, yaw, pitch }) { const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; return [f.x + Math.sin(a) * 80, f.y + Math.sin(b) * 80, f.z + Math.cos(a) * 80]; } // where the viewer stands
  spot(part) { // where a label points
    const k = this.neck, m = { h0: () => at(k[0].m, [0, 2, 1]), h1: () => at(k[1].m, [0, 2, 1]), h2: () => at(k[2].m, [0, 2, 1]), body: () => [11, 13, -4], hoard: () => [0, 4, 13], you: () => at(YOU, [0, 9, 0]), gate: () => at(GATE, [0, 19, 1]), rogue: () => at(ROGUE, [0, 4, 0]), ky: () => [-32, 20, 18.6], kg: () => [0, 10, 10], ks: () => [39, 25, 5.6] };
    return m[part] || (() => this.tokens[part.slice(2)]?.w || NONE);
  }
}
// Places body plates so that big ones get more room than small ones. Returns [position along the curve, size].
function spread(n) {
  const size = i => 2.3 - 1.8 * Math.pow(i / (n - 1), .85), len = [0]; let last = cat(BODY, 0); for (let i = 1; i <= 240; i++) { const p = cat(BODY, i / 240); len.push(len[i - 1] + Math.hypot(...sub(p, last))); last = p; }
  const total = Array.from({ length: n }, (_, i) => size(i)).reduce((a, b) => a + b), step = len[240] * .985 / total; let run = 0, j = 0;
  return Array.from({ length: n }, (_, i) => { const d = (run + size(i) / 2) * step; run += size(i); while (j < 239 && len[j + 1] < d) j++; return [(j + (d - len[j]) / (len[j + 1] - len[j] || 1)) / 240, size(i)]; });
}
function flames() { const out = []; for (let i = 0; i < 24; i++) { const a = i * 2.4, r = Math.sqrt(i / 24), L = 28 - r * 9 + (i % 3) * 2; out.push([[0, -.1, 3.4], [Math.cos(a) * r * .8, Math.sin(a) * r * .5 - .1, 8], [Math.cos(a + .5) * r * 2.6, Math.sin(a + .5) * r * 2.2, 8 + L * .55], [Math.cos(a + 1.1) * r * 5.4, Math.sin(a + 1.1) * r * 4.6 + 2, 8 + L]]); } return out; }
function embers() { const out = []; for (let i = 0; i < 18; i++) { const a = i * 2.39996, r = 16 + (i * 7) % 34, x = Math.sin(a) * r, z = Math.cos(a) * r - 4, h = 26 + (i * 11) % 28; out.push([[x, 0, z], [x + 2.4 * Math.sin(i), h * .33, z + 1.6], [x - 2.2 * Math.cos(i * 2), h * .66, z - 1.8], [x + 1.5, h, z]]); } return out; }
