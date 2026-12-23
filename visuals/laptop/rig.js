// Runs the laptop model for every view: lid, flip, screws, what is held up, what lies on the bench, and the exploded view.
import { mat } from '../../core/blocks.js';
import { pose as turn, glowColor } from '../../core/studio.js';
import { Viewer, calm, clamp, at, NONE } from '../../core/viewer.js';
import { build, SCREWS, FLOOR, HINGE, REST } from './model.js';
import { parts, jobs } from './data.js';

let model = null; // built once, shared by the views
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), smooth = t => t * t * (3 - 2 * t), move = v => turn(v, NONE, 1, NONE), OVER = turn(NONE, [0, 0, 180], 1, NONE);
const spinY = (a, c) => { const s = Math.sin(a), k = Math.cos(a); return new Float32Array([k, 0, -s, 0, 0, 1, 0, 0, s, 0, k, 0, c[0] - k * c[0] - s * c[2], 0, c[2] + s * c[0] - k * c[2], 1]); };
export const OPEN = 112, HELD = [0, 15, 3], TILT = [30, 0, 0], TRAY = [41, FLOOR, 35];

export class Rig extends Viewer {
  constructor(stage, o) {
    super(stage, o); const S = this.S; this.tilt = [-86, 86]; this.mood = 1.25; this.look.floor = FLOOR; this.look.line = [.5, .74, .95]; this.angle = 0; model ??= build(); this.groups = {};
    this.items = model.map(p => {
      const g = this.groups[p.part] ??= { id: p.part, space: p.space, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], info: parts[p.part] || {}, items: [] }, it = { p, g, part: p.part, id: p.id, m: move(NONE), glass: !!p.glass, solid: 1, ghost: 0, dim: 0, glow: 1, lit: NONE, tone: glowColor('#9fdcff'), hit: true, c: p.shape.lo.map((v, i) => (v + p.shape.hi[i]) / 2) };
      if (p.screw === undefined && p.space === g.space) for (let k = 0; k < 3; k++) { g.lo[k] = Math.min(g.lo[k], p.shape.lo[k]); g.hi[k] = Math.max(g.hi[k], p.shape.hi[k]); } g.items.push(it); return it;
    });
    this.groups.screws.lo = [-29, .6, -20]; this.groups.screws.hi = [29, 1.4, 20];
    for (const g of Object.values(this.groups)) { g.c = g.lo.map((v, i) => (v + g.hi[i]) / 2); g.hue = glowColor(g.info.job ? jobs[g.info.job].color : '#9fdcff'); for (const n of ['out', 'open', 'dim', 'lit', 'ghost', 'ex']) S.add(`${g.id}.${n}`, 0, n === 'out' ? 17 : 34, n === 'out' ? 7.6 : 10.6); S.add(g.id + '.solid', g.id === 'tray' ? 0 : 1, 40, 12); for (const n of ['tx', 'ty', 'tz', 'rx', 'ry']) S.add(`${g.id}.${n}`, 0, 24, 9.4); }
    for (const it of this.items) { it.key = `${it.part}.${it.id}`; for (const n of ['p.', 'd.']) if (!S.all.has(n + it.key)) S.add(n + it.key, 0, 60, 15); }
    SCREWS.forEach((_, i) => S.add('sc' + i, 0, 9, 5.4)); S.add('lid', 0, 15, 7.4); S.add('flip', 0, 13, 7); S.add('pw', 0, 16, 7.6); S.add('floorOn', 1, 40, 12);
    Object.assign(S.all.get('yaw'), { x: -34, t: -34 }); Object.assign(S.all.get('y'), { x: 1, t: 1 }); Object.assign(S.all.get('far'), { x: Math.log(230) });
    this.canvas.addEventListener('pointerdown', () => { this.idle = 0; }); this.begin();
  }
  upload() { for (const it of this.items) { it.mesh = this.engine.load(it.p.shape); if (it.p.screw !== undefined) { this.big = this.#button(); it.pad = this.big; } } }
  #button() { if (this.big && this.bigFor === this.engine.none) return this.big; this.bigFor = this.engine.none; const s = new model[0].shape.constructor(); s.cyl(0, .1, 0, 'y', 1.7, .3, { c: [255, 255, 255], metal: 0, rough: 1, glow: 0, kind: 0 }, 16); return this.engine.load(s); } // screws are small, so they get a larger tap target

  /* lid, flip: true or false. part(id) returns { out, to, turn, open, dim, lit, ghost, ex, solid }. piece(key) returns { dim, lit }. screws: which are out. */
  set({ lid = false, flip = false, part = () => ({}), piece = () => ({}), screws = [], wait = 0, late = 0, on = lid, ...view }) {
    const S = this.S; S.to('lid', lid ? 1 : 0); S.to('flip', flip ? 1 : 0, S.all.get('flip').t !== (flip ? 1 : 0) || S.all.get('flip').at ? wait : 0); S.to('pw', on ? 1 : 0, lid ? 420 : 0);
    for (const id in this.groups) {
      const v = part(id) || {}, out = S.all.get(id + '.out'), fresh = out.x < .02 && out.t < .5, q = { tx: v.to?.[0], ty: v.to?.[1], tz: v.to?.[2], rx: v.turn?.[0] ?? 0, ry: v.turn?.[1] ?? 0 };
      if (v.out) for (const n in q) if (q[n] !== undefined) { S.to(`${id}.${n}`, q[n]); if (fresh) { const s = S.all.get(`${id}.${n}`); s.x = q[n]; s.v = 0; } }
      S.to(id + '.out', v.out ? 1 : 0, v.wait || 0); for (const n of ['open', 'dim', 'lit', 'ghost', 'ex']) S.to(`${id}.${n}`, v[n] ?? 0); S.to(id + '.solid', v.solid ?? 1);
    }
    for (const it of this.items) { const v = piece(it.part, it.id) || {}; S.to('p.' + it.key, v.lit ?? 0); S.to('d.' + it.key, v.dim ?? 0); }
    let n = 0; SCREWS.forEach((_, i) => { const t = S.all.get('sc' + i), want = screws[i] ? 1 : 0; if ((t.at ? t.next : t.t) !== want) S.to('sc' + i, want, late + n++ * 110); }); S.to('tray.solid', screws.some(Boolean) ? 1 : 0); this.show(view);
  }

  pose(dt) {
    const S = this.S, f = clamp(S.get('flip'), 0, 1), lift = 32 * Math.sin(Math.PI * f), pw = clamp(S.get('pw'), 0, 1.1); if (this.idle > 0 && !calm.matches) { const d = Math.min(this.idle, dt * 26); this.idle -= d; S.to('yaw', S.all.get('yaw').t + d); }
    this.angle += dt * (calm.matches ? 0 : 1); const B = turn([0, REST * f + lift, 0], [0, 0, 180 * f], 1, NONE), U = mat.mul(B, OVER), H = mat.mul(B, turn(HINGE, [-OPEN * S.get('lid'), 0, 0], 1, NONE)); this.look.floorFade = clamp((S.get('pitch') + 1) / 9, 0, 1);
    for (const g of Object.values(this.groups)) {
      const k = n => S.get(`${g.id}.${n}`), ex = k('ex'), e = (g.info.ex || NONE).map(v => v * ex), up = g.space === 'under'; let m = g.space === 'lid' ? H : up ? U : g.space === 'top' ? B : move(TRAY);
      if (ex > .001) m = mat.mul(m, move(up ? e : [-e[0], -e[1], e[2]])); const t = clamp(k('out'), 0, 1);
      if (t > .0005) { const s = smooth(t), home = at(m, g.c), p = mix(home, [k('tx'), k('ty'), k('tz')], s); p[1] += Math.sin(Math.PI * s) * 5; m = turn(p, [k('rx') * s, k('ry') * s, g.space === 'top' ? 180 : 0], 1, g.c); }
      g.m = g.id === 'cpu' ? this.groups.board.m : m; g.open = k('open'); g.dim = k('dim'); g.lit = k('lit'); g.ghost = k('ghost'); g.solid = k('solid');
    }
    for (const it of this.items) {
      const { g, p } = it; it.m = p.space === g.space ? g.m : U;
      if (p.screw !== undefined) {
        const i = p.screw, [x, z] = SCREWS[i], v = clamp(S.get('sc' + i), 0, 1), a = clamp(v * 2.4, 0, 1), b = smooth(clamp((v - .34) / .66, 0, 1)), home = at(g.m, [x, 1.09, z]), q = [TRAY[0] + Math.cos(i * 2.4) * (1.1 + i * .27), FLOOR + .55, TRAY[2] + Math.sin(i * 2.4) * (1.1 + i * .27)], pos = mix([home[0], home[1] + a * 4.5, home[2]], q, b); pos[1] += Math.sin(Math.PI * b) * 9;
        it.m = turn(pos, [b * 78, a * -1260 + b * i * 47, 180 * (1 - f)], 1, NONE); it.home = home;
      } else { if (g.open > .001 && (p.move[0] || p.move[1] || p.move[2])) it.m = mat.mul(it.m, move(p.move.map(v => v * g.open))); if (p.spin) it.m = mat.mul(it.m, spinY(this.angle * p.spin.v * (g.open > .3 || S.get('cooler.out') > .5 ? .12 : .5), p.spin.c)); }
      const lit = clamp(g.lit + S.get('p.' + it.key), 0, 1.4) + (this.hover === it.part && it.part !== 'tray' ? (g.lit + g.dim > .3 ? .2 : .26) : 0); it.dim = clamp(g.dim + S.get('d.' + it.key), 0, 1); it.lit = lit > .005 ? g.hue.map(v => v * lit * .5) : NONE; it.solid = g.solid * (it.glass ? .34 : it.id === 'blank' ? clamp(1.15 - pw * 1.3 - g.open * 2, 0, 1) : 1); it.ghost = g.ghost; it.hit = it.solid > .35 && g.ghost < .05;
      const k = it.key; it.glow = k === 'screen.lcd' ? pw * 1.05 : k === 'screen.light' ? Math.max(pw * .4, g.open) : it.part === 'keys' ? (.12 + pw * .9) * (1 - it.dim * .85) : it.part === 'power' || it.part === 'cam' ? pw : k === 'ports.chglight' ? .8 : 1; if (k === 'screen.lcd') it.dim = Math.max(it.dim * .6, 1 - Math.min(pw, 1));
    }
  }
  // Where a label points: the middle of a part or of one piece.
  spot(part, id) { return () => { const g = this.groups[part]; if (part === 'screws') return this.items.find(i => i.p.screw === 4).home || NONE; if (!id) return at(g.m, parts[part]?.at || g.c); const it = g.items.filter(i => i.id === id); return at(it[0].m, parts[part].pieces?.[id]?.[2] || it[0].c); }; }
  // Where a part rests on the bench, and where it is held up.
  bench(id) { const g = this.groups[id], [x, z, a = 0] = parts[id].bench; return { to: [x, FLOOR + (g.hi[1] - g.lo[1]) / 2 + .06, z], turn: [0, a] }; }
  held(id) { return { to: HELD, turn: this.groups[id].space === 'top' ? [-TILT[0], 0] : TILT }; }
  // The middle of a part in the exploded view.
  afloat(id, E) { const g = this.groups[id], e = (g.info.ex || NONE).map(v => v * E), c = g.space === 'under' ? g.c : g.space === 'top' ? [-g.c[0], -g.c[1], g.c[2]] : [-g.c[0], -g.c[1] - HINGE[1], g.c[2] + HINGE[2]]; return [c[0] + e[0], c[1] + e[1] + REST, c[2] + e[2]]; }
  // A frame that fits a part held up in front of you, with its pieces spread out if it is open.
  hold(part, open, yaw, pitch) {
    const g = this.groups[part], a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, ax = [[Math.cos(a), 0, -Math.sin(a)], [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)], [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], m = turn(HELD, g.space === 'top' ? [-TILT[0], 0, 180] : TILT, 1, g.c);
    for (const { p } of g.items) { const w = open ? mat.mul(m, move(p.move)) : m, { lo: l, hi: h } = p.shape; for (const x of [l[0], h[0]]) for (const y of [l[1], h[1]]) for (const z of [l[2], h[2]]) { const q = at(w, [x, y, z]); ax.forEach((v, i) => { const d = v[0] * q[0] + v[1] * q[1] + v[2] * q[2]; lo[i] = Math.min(lo[i], d); hi[i] = Math.max(hi[i], d); }); } }
    const c = lo.map((v, i) => (v + hi[i]) / 2), p = [0, 1, 2].map(i => ax[0][i] * c[0] + ax[1][i] * c[1] + ax[2][i] * c[2]), slim = this.stage.clientWidth < 600; return { x: p[0], y: p[1], z: p[2], w: Math.max((hi[0] - lo[0]) * (slim ? 1.3 : 1.5), 13), h: Math.max((hi[1] - lo[1]) * 1.55, 10) };
  }
}
