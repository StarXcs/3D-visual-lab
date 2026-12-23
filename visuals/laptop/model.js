// The laptop as geometry. One unit is 5 mm, so this is a 14 inch laptop of 310 x 220 x 17 mm.
// Three drawing spaces:
//   top   - x right, y up, z towards you, laptop standing normally
//   under - the same laptop turned over: y points out of the bottom, the hinge stays at the back (z -22)
//   lid   - origin on the hinge line, lid lying closed: y out of the lid, z towards the front edge
import { Shape, paint } from '../../core/studio.js';

const X = [1, 0, 0], Z = [0, 0, 1], nX = [-1, 0, 0], nZ = [0, 0, -1];
const M = {
  alu: paint('#949ca5', 1, .3), alu2: paint('#8b939b', 1, .4), inner: paint('#727a82', .85, .5), edge: paint('#e6ebef', 1, .15), steel: paint('#a5acb2', 1, .3), dark: paint('#0b0d0f', .1, .6), film: paint('#16191d', .1, .38), rubber: paint('#101214', 0, .85),
  key: paint('#191c20', 0, .48), well: paint('#0c0f12', 0, .6), plastic: paint('#22262b', 0, .45), glossy: paint('#07080a', 0, .1), pad: paint('#8f969d', .75, .27), copper: paint('#d8834e', 1, .25), gold: paint('#d9a441', 1, .3), fin: paint('#c2c8cd', 1, .3),
  board: paint('#15323a', .1, .5, 0, 3), sub: paint('#17443a', .1, .5, 0, 5), chip: paint('#111418', .05, .55), chip2: paint('#272c32', .05, .55), die: paint('#4a525a', .9, .1), tan: paint('#a8895c', 0, .5), choke: paint('#41474e', .6, .5), white: paint('#d5dadd', 0, .5), label: paint('#dfe3e6', 0, .6),
  can: paint('#b9c0c6', 1, .36), cell: paint('#7d868e', .75, .42), blue: paint('#2b6fd6', 0, .45), yellow: paint('#d9a62e', 0, .5), red: paint('#b3322c', 0, .5), wire: paint('#0f1113', 0, .5), wire2: paint('#c8cdd1', 0, .5), ribbon: paint('#c9b48a', .1, .5), light: paint('#8fdcff', 0, .4, .9), lamp: paint('#e9f5ff', 0, .6, .8),
  grille: paint('#a2a9b0', .8, .42, 0, 2), blade: paint('#3a4249', 0, .35), amber: paint('#ffb347', 0, .4, .8)
};
const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---------- Sheet metal: rounded plates with holes and bevelled edges ---------- */
const rr = (cx, cz, w, d, r) => ({ cx, cz, w, d, r }), grow = (o, k) => ({ ...o, w: o.w + 2 * k, d: o.d + 2 * k, r: Math.max(o.r + k, .02) });
const tri = (s, P, N, m) => { const g = cross(sub(P[1], P[0]), sub(P[2], P[0])); if (Math.hypot(...g) < 1e-8) return; const f = [0, 1, 2].reduce((t, i) => t + g[i] * (N[0][i] + N[1][i] + N[2][i]), 0); s.i.push(...(f < 0 ? [0, 2, 1] : [0, 1, 2]).map(k => s.put(P[k], N[k], m, P[k][0], P[k][2]))); };
const quad = (s, P, N, m) => { tri(s, [P[0], P[1], P[2]], [N[0], N[1], N[2]], m); tri(s, [P[0], P[2], P[3]], [N[0], N[2], N[3]], m); };
const ring = (o, inset, n) => { const r = Math.max(o.r - inset, .02), a = o.w / 2 - inset - r, b = o.d / 2 - inset - r, out = []; for (let k = 0; k < 4; k++) for (let i = 0; i <= n; i++) { const t = (k + i / n) * Math.PI / 2, c = Math.cos(t), d = Math.sin(t); out.push([o.cx + [1, -1, -1, 1][k] * a + c * r, o.cz + [1, 1, -1, -1][k] * b + d * r, c, d]); } return out; };
// Sides of a plate. prof = [[inset, height], ...] from low to high. inward turns it into the wall of a hole.
function wall(s, o, prof, m, { inward = false, n = 7 } = {}) {
  const pick = typeof m === 'function' ? m : () => m, seg = prof.slice(1).map(([i, y], k) => { const a = y - prof[k][1], b = i - prof[k][0], l = Math.hypot(a, b) || 1; return [a / l, b / l]; }), rings = prof.map(([i]) => ring(o, i, n));
  const nor = (k, q) => { const a = seg[k], b = seg[k + (q ? 1 : -1)]; if (!b || a[0] * b[0] + a[1] * b[1] < .55) return a; const v = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
  for (let k = 0; k < seg.length; k++) { const A = rings[k], B = rings[k + 1], na = nor(k, 0), nb = nor(k, 1), e = inward ? -1 : 1, N = (p, v) => [p[2] * v[0] * e, v[1] * e, p[3] * v[0] * e]; for (let j = 0; j < A.length; j++) { const j2 = (j + 1) % A.length, P = [[A[j], prof[k][1]], [A[j2], prof[k][1]], [B[j2], prof[k + 1][1]], [B[j], prof[k + 1][1]]]; quad(s, P.map(([p, y]) => [p[0], y, p[1]]), [N(A[j], na), N(A[j2], na), N(B[j2], nb), N(B[j], nb)], pick(k)); } }
}
const span = (o, x) => { const q = Math.abs(x - o.cx) - (o.w / 2 - o.r), h = q <= 0 ? o.d / 2 : o.d / 2 - o.r + Math.sqrt(Math.max(0, o.r * o.r - q * q)); return [o.cz - h, o.cz + h]; };
// A flat face with holes. crown bends the shading a touch, so big metal faces catch the light like real ones.
function plate(s, y, up, o, holes, m, crown = 0, n = 7) {
  const xs = new Set(), mark = (q, n) => { for (const e of [-1, 1]) for (let i = 0; i <= n; i++) xs.add(+(q.cx + e * (q.w / 2 - q.r + q.r * Math.sin(i / n * Math.PI / 2))).toFixed(4)); };
  mark(o, n); holes.forEach(h => mark(h, h.r > 2 ? 12 : 3)); const l = o.cx - o.w / 2, xx = [...xs].filter(x => x >= l - 1e-4 && x <= l + o.w + 1e-4).sort((a, b) => a - b), N = p => [(p[0] - o.cx) * crown, up, (p[2] - o.cz) * crown];
  for (let i = 0; i < xx.length - 1; i++) {
    const a = xx[i], b = xx[i + 1], mid = (a + b) / 2; if (b - a < 1e-4) continue; const [a0, a1] = span(o, a), [b0, b1] = span(o, b); let lo = [a0, b0];
    const strip = hi => { const P = [[a, y, lo[0]], [b, y, lo[1]], [b, y, hi[1]], [a, y, hi[0]]]; quad(s, P, P.map(N), m); };
    for (const h of holes.filter(h => Math.abs(mid - h.cx) < h.w / 2).sort((p, q) => p.cz - q.cz)) { const [p0, p1] = span(h, a), [q0, q1] = span(h, b); strip([p0, q0]); lo = [p1, q1]; } strip([a1, b1]);
  }
}
// A closed rounded plate.
const slab = (s, o, y0, y1, m, { bevel = 0, holes = [], n = 5, crown = 0, edge = m } = {}) => { wall(s, o, bevel ? [[bevel, y0], [0, y0 + bevel], [0, y1 - bevel], [bevel, y1]] : [[0, y0], [0, y1]], k => bevel && k === 2 ? edge : m, { n }); const c = grow(o, -bevel); plate(s, y1, 1, c, holes, m, crown, n); plate(s, y0, -1, c, holes, m, 0, n); for (const h of holes) wall(s, h, [[0, y0], [0, y1]], m, { inward: true, n: h.r > 2 ? 12 : 3 }); };
// A flat pill on the left (-1) or right (1) side of the case, for ports.
const pill = (s, side, out, y, z, len, h, r, m) => { const P = ring(rr(z, y, len, h, r), 0, 5), x = side * out, n = [side, 0, 0]; for (let j = 0; j < P.length; j++) { const a = P[j], b = P[(j + 1) % P.length]; tri(s, [[x, y, z], [x, a[1], a[0]], [x, b[1], b[0]]], [n, n, n], m); } };
const flat = (s, pts, r, k, m) => { const t = new Shape(); t.tube(pts, r, m, 12, 7); s.merge(t, new Float32Array([1, 0, 0, 0, 0, k, 0, 0, 0, 0, 1, 0, 0, pts[0][1] * (1 - k), 0, 1])); }; // flattened tube

/* ---------- Main sizes ---------- */
const CASE = rr(0, 0, 62, 44, 2.4), WELL = rr(0, -8.4, 55.7, 21.1, .7), PAD = rr(0, 12.9, 24.3, 15.3, 1), CAVE = rr(0, 0, 58.6, 40.8, 1.5);
export const FLOOR = -1.44, HINGE = [0, 1.75, -21.4], REST = .81; // REST: how high the middle sits when the laptop lies on its lid
export const SCREWS = [[-28.2, -19.3], [-10.4, -19.6], [10.4, -19.6], [28.2, -19.3], [-28.2, 19.2], [-10.4, 19.5], [10.4, 19.5], [28.2, 19.2]];
const SW = 59.2, SH = 37, SZ = 4.5;          // the picture on the screen, and where it starts above the hinge
const CPU = [-4, -11.6], FAN = [-22, -11.4];

export function build() {
  const list = [], add = (space, part, id, draw, o = {}) => { const s = new Shape(); draw(s); list.push({ space, part, id, shape: s, ...o, move: o.move || [0, 0, 0] }); };
  const T = (p, id, d, move, o) => add('top', p, id, d, { move, ...o }), U = (p, id, d, move, o) => add('under', p, id, d, { move, ...o }), L = (p, id, d, move, o) => add('lid', p, id, d, { move, ...o });

  /* ---------- Top case ---------- */
  T('deck', 'shell', s => {
    wall(s, CASE, [[0, -.82], [0, 1.0], [.05, 1.12], [.17, 1.2]], k => k ? M.edge : M.alu, { n: 10 }); plate(s, 1.2, 1, grow(CASE, -.17), [WELL, PAD], M.alu, .006, 10);
    wall(s, WELL, [[0, .7], [0, 1.2]], M.alu2, { inward: true }); wall(s, PAD, [[0, .6], [0, 1.2]], M.dark, { inward: true }); plate(s, .7, 1, WELL, [], M.well);
    for (const e of [-1, 1]) { s.box(e * 29.45, 1.2, -8.4, 1.5, .012, 17.4, M.grille); }
    s.box(0, 1.17, 21.86, 9, .08, .34, M.alu2, .03); for (const e of [-1, 1]) s.box(e * 17.5, 1.16, -21.3, 9.6, .1, 1.1, M.dark, .04);
  });
  U('deck', 'frame', s => {
    plate(s, .82, 1, CASE, [CAVE], M.alu, 0, 10); wall(s, CAVE, [[0, -.7], [0, .82]], M.inner, { inward: true }); plate(s, -.7, 1, CAVE, [grow(PAD, -.5)], M.inner);
    for (const [x, z] of SCREWS) { s.cyl(x, .05, z, 'y', .78, 1.5, M.alu2, 20, .06); s.cyl(x, .805, z, 'y', .34, .02, M.dark, 14); }
    s.box(0, -.64, -8.6, 55, .1, 21.4, M.film, .03); const R = rng(5); for (let i = 0; i < 15; i++) for (let j = 0; j < 6; j++) s.cyl(-25.6 + i * 3.66, -.585, -17.6 + j * 3.6, 'y', .16, .03, M.steel, 10);
    for (let i = 0; i < 9; i++) s.box(-24 + i * 6, -.59, -8.6, .1, .02, 20.4, M.plastic);
    s.box(-9, -.57, 1.1, 5.4, .02, 2.6, M.ribbon); s.box(-1.5, -.57, 1.4, 2.2, .02, 2, M.ribbon);
    for (const z of [2.75, 18.75]) s.box(0, -.45, z, 43, .5, .2, M.inner, .05); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) s.box(e * 21.6, -.45, 5 + i * 3.7, .2, .5, 2.4, M.inner, .05);
  });

  /* ---------- Keyboard ---------- */
  const u = 55 / 15, x0 = -27.5, Q = [['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7'], ['F8', 'F9', 'F10', 'F11', 'F12', 'del', '~', '1'], ['2', '3', '4', '5', '6', '7', '8', '9'], ['0', '-', '=', 'back', 'tab', 'Q', 'W', 'E'], ['R', 'T', 'Y', 'U', 'I', 'O', 'P', '['], [']', '\\', 'caps', 'A', 'S', 'D', 'F', 'G'], ['H', 'J', 'K', 'L', ';', '\'', 'enter', 'shift'], ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ','], ['.', '/', 'ctrl', 'fn', 'win', 'alt', '←', '→']], find = t => { for (const q of Q) { const i = q.indexOf(t); if (i >= 0) return [q, i]; } };
  const rows = [
    [2.35, ['esc', 1], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 1]), ['del', 1], ['', 1, 'power']],
    [3.62, ...'~1234567890-='.split('').map(c => [c, 1]), ['back', 2]], [3.62, ['tab', 1.5], ...'QWERTYUIOP[]'.split('').map(c => [c, 1]), ['\\', 1.5]], [3.62, ['caps', 1.75], ...'ASDFGHJKL;\''.split('').map(c => [c, 1]), ['enter', 2.25]],
    [3.62, ['shift', 2.25], ...'ZXCVBNM,./'.split('').map(c => [c, 1]), ['shift', 2.75]], [3.62, ['ctrl', 1.25], ['fn', 1], ['win', 1], ['alt', 1.25], ['', 5.5], ['alt', 1], ['ctrl', 1], ['←', 1], ['', 1, 'updown'], ['→', 1]]
  ];
  const legend = { ...M.key, glow: .55 }, cap = (s, x, z, w, d, t) => { s.box(x, .95, z, w, .4, d, M.key, .13, 2); if (!t) return; const [q, i] = find(t), h = t.length > 1 && !/^F/.test(t) ? 1.25 : t.length > 1 ? 1.05 : 1.5; s.glyph(q, i, [x, 1.156, z], X, nZ, h, legend); };
  let g = null; T('keys', 'caps', s => {
    let z = WELL.cz - WELL.d / 2 + .25; for (const [h, ...keys] of rows) { let x = x0; for (const [t, w, what] of keys) { const cx = x + w * u / 2, cz = z + h / 2, kw = w * u - .42, kd = h - .42; if (t === 'G') g = [cx, cz, kw, kd]; else if (what === 'power') list.power = [cx, cz, kw, kd]; else if (what === 'updown') { cap(s, cx, cz - kd / 4 - .06, kw, kd / 2 - .12); cap(s, cx, cz + kd / 4 + .06, kw, kd / 2 - .12); } else cap(s, cx, cz, kw, kd, t); x += w * u; } z += h; }
  });
  T('keys', 'glowsheet', s => { s.box(0, .712, WELL.cz, 55.2, .02, 20.7, paint('#79c4ee', 0, .6, .5)); });
  const [gx, gz, gw, gd] = g;
  T('keys', 'cap', s => { cap(s, gx, gz, gw, gd, 'G'); for (const a of [-1, 1]) for (const b of [-1, 1]) s.box(gx + a * .8, .74, gz + b * .55, .3, .08, .2, M.plastic, .02); }, [0, 11, 0]);
  T('keys', 'scissor', s => { for (const e of [-1, 1]) { const o = e > 0 ? 1.02 : .8; for (const k of [-1, 1]) s.tube([[gx + k * o, .78, gz - 1.05 * e], [gx + k * o, .9, gz + 1.05 * e]], .075, M.white, 6); s.tube([[gx - o, .9, gz + 1.05 * e], [gx + o, .9, gz + 1.05 * e]], .075, M.white, 6); } s.cyl(gx - .92, .84, gz, 'x', .1, .3, M.steel, 10); s.cyl(gx + .92, .84, gz, 'x', .1, .3, M.steel, 10); }, [0, 7.6, 0]);
  T('keys', 'dome', s => { s.lathe(gx, .74, gz, 'y', [[.62, 0], [.56, .03], [.42, .13], [.26, .17], [.2, .17], [.17, .13], [0, .13]], 24, paint('#8bb8c9', 0, .35)); s.cyl(gx, .735, gz, 'y', .66, .015, paint('#8bb8c9', 0, .35), 24); }, [0, 5, 0]);
  T('keys', 'sheet', s => { s.box(gx, .728, gz, 3.5, .012, 3.4, paint('#1d3f35', 0, .4), 0); s.ring(gx, .736, gz, 'y', .16, .34, .006, M.steel, 20); s.box(gx + 1, .736, gz, 1.4, .006, .07, M.steel); s.box(gx - 1, .736, gz + .1, 1.4, .006, .07, M.steel); }, [0, 2.9, 0]);
  T('keys', 'light', s => { s.box(gx, .722, gz, 3.5, .008, 3.4, M.lamp, 0); }, [0, 1.3, 0]);
  { const [px, pz, pw, pd] = list.power; T('power', 'button', s => { s.box(px, .96, pz, pw, .42, pd, paint('#2a3037', .7, .3), .13, 2); s.ring(px, 1.172, pz, 'y', .56, .66, .012, M.light, 28); for (let i = 0; i < 4; i++) s.ring(px, 1.172, pz, 'y', .08 + i * .115, .115 + i * .115, .008, M.steel, 18); }); }

  /* ---------- Trackpad ---------- */
  T('pad', 'pglass', s => { slab(s, grow(PAD, -.16), 1.06, 1.172, M.pad, { bevel: .025, crown: .002 }); }, [0, 10, 0]);
  T('pad', 'sensor', s => { const o = grow(PAD, -.4); slab(s, o, .9, 1.0, paint('#17382f', .1, .5)); for (let i = 0; i < 23; i++) s.box(o.cx - 11.2 + i * 1.018, 1.004, o.cz, .1, .008, 13.8, M.gold); for (let i = 0; i < 14; i++) s.box(o.cx, 1.009, o.cz - 6.6 + i * 1.015, 22.8, .006, .1, M.copper); s.box(o.cx, .86, o.cz - 2, 1.8, .08, 1.8, M.chip, .02); }, [0, 5.4, 0]);
  T('pad', 'switch', s => { const o = grow(PAD, -.3); slab(s, o, .62, .7, M.steel); s.box(o.cx, .76, o.cz + 5.6, 1.7, .12, 1.1, M.plastic, .03); s.cyl(o.cx, .85, o.cz + 5.6, 'y', .3, .08, M.gold, 18); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) s.box(o.cx + e * 7, .605, o.cz - 4 + i * 4, 5, .02, .5, M.alu2, 0); s.box(o.cx + 7, .6, o.cz - 6.4, 4, .02, 1.2, M.ribbon); }, [0, .6, 0]);

  /* ---------- Ports ---------- */
  const PY = .16, sidePort = (id, side, z, len, h, r, inside) => T('ports', id, s => { pill(s, side, 31.006, PY, z, len + .2, h + .2, r + .1, M.edge); pill(s, side, 31.012, PY, z, len, h, r, M.dark); inside?.(s); });
  sidePort('usbc', -1, -11.6, 1.76, .6, .3, s => s.box(-31.02, PY, -11.6, .02, .14, 1.2, M.alu2)); sidePort('usbc', -1, -8.6, 1.76, .6, .3, s => s.box(-31.02, PY, -8.6, .02, .14, 1.2, M.alu2));
  sidePort('hdmi', -1, -4.7, 2.9, .92, .16, s => s.box(-31.02, PY + .08, -4.7, .02, .16, 2.2, M.gold)); sidePort('usba', 1, -2.3, 2.6, 1.02, .08, s => s.box(31.02, PY + .16, -2.3, .02, .34, 2, M.blue));
  sidePort('jack', 1, 1.1, .74, .74, .36, s => s.ring(31.02, PY, 1.1, 'x', .2, .25, .02, M.gold, 20)); sidePort('lock', 1, -7.4, 1.3, .5, .1);
  T('ports', 'chglight', s => { s.box(-31.01, PY, -13.6, .02, .16, .34, M.amber); });

  /* ---------- Lid and screen ---------- */
  const LID = rr(0, 21.3, 62, 43.6, 2.4), GLASS = grow(LID, -.7), VIEW = rr(0, SZ + SH / 2, SW, SH, .4);
  L('screen', 'shell', s => {
    wall(s, LID, [[.08, -.5], [0, -.42], [0, .22], [.05, .34], [.18, .45], [.4, .5]], k => k === 2 || k === 3 ? M.edge : M.alu, { n: 10 }); plate(s, .5, 1, grow(LID, -.4), [], M.alu, .0105, 10); plate(s, -.5, -1, grow(LID, -.08), [GLASS], M.edge, 0, 10); wall(s, GLASS, [[0, -.5], [0, -.36]], M.alu2, { inward: true }); plate(s, -.36, -1, GLASS, [], M.inner);
    const c = [0, .506, 21.3], q = 2.7, a = [0, 60, 120, 180, 240, 300].map(d => [Math.sin(d * Math.PI / 180) * q, Math.cos(d * Math.PI / 180) * q]), v = i => [c[0] + a[i][0], c[1], c[2] + a[i][1]], up = [0, 1, 0], N = [up, up, up, up]; // a small cube as the maker's mark
    quad(s, [c, v(5), v(0), v(1)], N, paint('#f2f6f9', 1, .12)); quad(s, [c, v(1), v(2), v(3)], N, paint('#707880', 1, .2)); quad(s, [c, v(3), v(4), v(5)], N, paint('#3d444b', 1, .25));
  });
  L('screen', 'light', s => { const o = grow(VIEW, .1); slab(s, o, -.4, -.37, M.white, { n: 3 }); plate(s, -.405, -1, o, [], paint('#eaf4ff', 0, .6, .7)); for (let i = 0; i < 40; i++) s.box(-28.3 + i * 1.45, -.42, SZ + .2, .5, .02, .22, paint('#ffffff', 0, .5, 1)); }, [0, -5.2, 0]);
  L('screen', 'lcd', s => { slab(s, grow(VIEW, .1), -.44, -.42, M.film, { n: 3 }); picture(s); }, [0, -10.2, 0], { lit: 'screen' });
  L('screen', 'blank', s => { plate(s, -.478, -1, grow(VIEW, .08), [], M.glossy); }); // the dark screen, fades away when it is switched on
  L('screen', 'glass', s => { plate(s, -.49, -1, grow(GLASS, -.04), [VIEW], M.glossy, 0, 10); plate(s, -.46, 1, grow(GLASS, -.04), [VIEW], M.film, 0, 10); s.text('LAB 14', [0, -.494, 2.5], X, Z, .9, 6, { ...M.glossy }); }, [0, -15.2, 0]);
  L('screen', 'pane', s => { plate(s, -.488, -1, grow(VIEW, .05), [], M.glossy); }, [0, -15.2, 0], { glass: true });
  L('screen', 'edp', s => { s.box(0, -.42, 2.9, 38, .06, 1.3, M.sub); for (let i = 0; i < 9; i++) s.box(-16 + i * 4, -.46, 2.9, 1.1, .03, .7, i === 4 ? M.chip2 : M.chip, .01); s.box(13, -.45, 1.6, 2.6, .03, 1.6, M.ribbon); }, [0, -7.7, 0]);
  L('screen', 'hinge', s => { for (const e of [-1, 1]) { s.cyl(e * 17.5, -.02, 0, 'x', .43, 9, M.plastic, 24, .06); s.cyl(e * 17.5, -.02, 0, 'x', .3, 9.3, M.steel, 18, .04); } });
  const CZ = 42.15, eye = (s, x, r, m) => { s.cyl(x, -.495, CZ, 'y', r, .012, m, 24); };
  L('cam', 'lens', s => { eye(s, 0, .36, M.chip2); s.cyl(0, -.503, CZ, 'y', .2, .01, paint('#1b3a6b', .3, .08), 20); s.cyl(-.05, -.51, CZ + .05, 'y', .05, .006, M.white, 10); });
  L('cam', 'ir', s => { eye(s, -2.2, .24, paint('#3a1420', .2, .15)); eye(s, 2.2, .16, paint('#3a1420', .2, .15)); });
  L('cam', 'led', s => { s.cyl(1.05, -.5, CZ, 'y', .09, .014, paint('#eafcff', 0, .4, 1), 12); });
  L('cam', 'mics', s => { for (const e of [-1, 1]) for (let i = 0; i < 3; i++) s.cyl(e * 6 + (i - 1) * .34, -.496, CZ, 'y', .09, .012, M.plastic, 10); });
  L('cam', 'shutter', s => { s.box(0, -.52, CZ + .56, .9, .05, .18, M.red, .02); });
  U('screen', 'edpcable', s => { flat(s, [[20.4, -.1, -17], [20.6, 0, -18.6], [19.2, .1, -20.2]], .55, .18, M.film); });

  /* ---------- Bottom cover and screws ---------- */
  U('cover', 'lidplate', s => {
    const o = CASE, vents = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) vents.push(rr(FAN[0] - 5.4 + i * .9, FAN[1] - 2.4 + r * 5, .42, 4.3, .2)); for (let i = 0; i < 22; i++) vents.push(rr(.8 + i * .9, -7.2, .42, 3.6, .2));
    const face = grow(o, -1.5); wall(s, o, [[0, .84], [.06, .95], [.3, 1.06], [.8, 1.15], [1.5, 1.2]], M.alu, { n: 10 }); plate(s, 1.2, 1, face, [...vents, ...SCREWS.map(([x, z]) => rr(x, z, 1.5, 1.5, .75))], M.alu, .0095, 10); plate(s, .96, -1, face, vents, M.inner, 0, 10); wall(s, grow(o, -.25), [[0, .84], [.9, .96]], M.inner, { inward: true, n: 10 });
    for (const v of vents) wall(s, v, [[0, .96], [0, 1.2]], M.dark, { inward: true, n: 3 }); for (const [x, z] of SCREWS) { wall(s, rr(x, z, 1.5, 1.5, .75), [[.12, 1.08], [0, 1.2]], M.alu2, { inward: true, n: 5 }); s.ring(x, 1.075, z, 'y', .24, .7, .02, M.inner, 20); }
    s.box(0, 1.24, -17.1, 45, .16, 1.3, M.rubber, .07, 2); for (const e of [-1, 1]) s.box(e * 20, 1.24, 16.8, 9, .16, 1.3, M.rubber, .07, 2);
    s.text('LAB 14', [0, 1.206, 6.4], X, nZ, 1.5, 6, M.alu); s.text('20 V  5 A  USB-C', [0, 1.206, 8.3], X, nZ, .8, 9, M.alu); s.box(0, 1.203, 10.6, 14, .006, .05, M.alu2); s.text('DESIGNED IN THE 3D VISUAL LAB', [0, 1.206, 11.6], X, nZ, .7, 10.6, M.alu);
  });
  SCREWS.forEach((p, i) => U('screws', 's' + i, s => { s.lathe(0, 0, 0, 'y', [[0, -1.35], [.12, -1.3], [.17, -1.15], [.17, -.12], [.36, -.12], [.56, -.04], [.56, .04], [.5, .09], [0, .09]], 22, M.steel); s.box(0, .094, 0, .62, .012, .13, M.dark); s.box(0, .095, 0, .13, .012, .62, M.dark); for (let k = 0; k < 6; k++) s.ring(0, -.28 - k * .15, 0, 'y', .16, .2, .04, M.alu2, 14); }, undefined, { screw: i }));
  add('world', 'tray', 'tray', s => { s.lathe(0, 0, 0, 'y', [[0, 0], [4.6, 0], [5.1, .2], [5.3, .8], [5.1, .85], [4.8, .3], [0, .16]], 48, paint('#2a3036', .5, .4)); s.ring(0, .17, 0, 'y', 3.9, 4, .02, M.light, 48); });

  /* ---------- Battery ---------- */
  const BZ = 10.8, bxs = [-15.55, -5.2, 5.2, 15.55];
  U('battery', 'cells', s => { for (const x of bxs) { s.box(x, -.08, BZ + .5, 10, 1.0, 13.4, M.cell, .28, 3); for (const e of [-1, 1]) s.box(x + e * 1.8, -.05, BZ - 6.4, 1, .05, .8, e > 0 ? M.copper : M.alu); } });
  U('battery', 'frame', s => { for (const e of [-1, 1]) s.box(e * 20.85, -.1, BZ + .3, .4, .9, 14.6, M.plastic, .1); s.box(0, -.1, BZ + 7.45, 42, .9, .4, M.plastic, .1); for (const e of [-1, 0, 1]) s.box(e * 10.37, -.3, BZ + .5, .25, .6, 13.6, M.plastic, .05); }, [0, -3, 0]);
  U('battery', 'wrap', s => { for (const x of bxs) s.box(x, .43, BZ + .5, 9.7, .02, 13, M.film, .008); s.box(-10.4, .45, BZ + .6, 15, .02, 7.4, M.label); s.text('LI-ION  57 Wh  15.4 V', [-10.4, .463, BZ - .9], X, nZ, 1.5, 9.4, paint('#22272c', 0, .6)); s.box(-10.4, .462, BZ - .9, 14.2, .004, 1.6, paint('#22272c', 0, .6)); for (let i = 0; i < 5; i++) s.box(-12.6 + (i % 2) * .5, .464, BZ + 1 + i * .55, 9 - i % 3 * 1.6, .004, .16, M.chip2); for (let i = 0; i < 26; i++) s.box(-6.4 + i * .13, .464, BZ + 2.4, i % 3 ? .05 : .09, .004, 2, M.chip); s.text('DO NOT PUNCTURE', [10.4, .444, BZ + .5], X, nZ, 1.1, 10, M.film); }, [0, 5.5, 0]);
  U('battery', 'guard', s => { s.box(0, -.02, BZ - 7.2, 40.6, .12, 1.2, M.sub, .02); s.box(0, -.35, BZ - 7.2, 40.9, .5, 1.3, M.plastic, .06); for (let i = 0; i < 8; i++) s.box(-14 + i * 3.4, .08, BZ - 7.2, i % 3 ? .9 : 1.5, .1, .7, i % 3 ? M.chip2 : M.chip, .02); for (const x of bxs) for (const e of [-1, 1]) s.box(x + e * 1.8, .05, BZ - 7.2, .9, .04, .9, M.steel); }, [0, 3, -4]);
  U('battery', 'plug', s => { for (let i = 0; i < 6; i++) s.tube([[-1.1 + i * .44, .1, 3.3], [-1.1 + i * .44, .3, 2.4], [-1.1 + i * .44, .16, 1.4]], .16, i < 2 ? M.red : i > 3 ? M.wire : M.yellow, 8, 5); s.box(0, .12, .9, 3.4, .42, 1.1, M.white, .06); }, [0, 3, -9]);

  /* ---------- Motherboard ---------- */
  const TOP = -.34, B = (id, draw, move) => U('board', id, draw, move);
  B('pcb', s => {
    slab(s, rr(7.4, -8.5, 43.6, 20.8, .7), -.5, TOP, M.board); slab(s, rr(-10.6, .9, 7.6, 3.6, .4), -.5, TOP, M.board);
    const R = rng(77), no = [[-10.4, -16, 2.6, -7.2], [-13.4, -16, -10.2, -7], [2.4, -18.7, 19.4, -13.7], [2.2, -14, 18.2, 0], [21.6, -18.8, 29.2, -13.6], [26.2, -13, 29.4, -2.4], [-13.6, -4.6, -7.8, .8], [-7.2, -6.6, -2.8, -2.4], [-2.4, -6.8, 1.6, -1.8], [-2.4, -.4, 2.4, 1.9], [18.4, -13, 21.6, -9]];
    for (let i = 0; i < 520; i++) { const x = -14 + R() * 42.6, z = -18.4 + R() * 19.8, k = R(); if (no.some(n => x > n[0] && x < n[2] && z > n[1] && z < n[3])) continue; k < .72 ? s.box(x, TOP + .05, z, k < .36 ? .3 : .15, .1, k < .36 ? .15 : .3, k < .24 ? M.tan : M.chip2) : k < .93 ? s.box(x, TOP + .06, z, .4 + R() * .6, .12, .4 + R() * .5, M.chip) : s.box(x, TOP + .1, z, .5, .2, .3, M.yellow); }
    for (const [x, z] of [[-13.6, -18.2], [20.4, -18.2], [28.4, 1.2], [20.6, 1.2], [-13.7, 2.1]]) { s.ring(x, TOP + .01, z, 'y', .26, .52, .02, M.gold, 18); s.cyl(x, TOP + .06, z, 'y', .42, .12, M.steel, 16, .04); s.box(x, TOP + .125, z, .42, .01, .1, M.dark); }
    s.text('MAINBOARD', [23.6, TOP + .012, -.4], X, nZ, .8, 7, M.board); s.box(23.2, TOP + .14, -6.6, 2.6, .28, 2.6, M.chip, .03);
  });
  B('vrm', s => { for (let i = 0; i < 4; i++) { s.box(-12.1, TOP + .3, -14.6 + i * 2, 1.5, .6, 1.5, M.choke, .1); s.box(-10.6, TOP + .08, -14.6 + i * 2, .7, .16, .9, M.chip, .02); } for (let i = 0; i < 6; i++) s.box(-8.6 + i * 1.6, TOP + .22, -17.4, 1.1, .44, 1.1, M.choke, .08); }, [-3, 6, -2]);
  B('ec', s => { s.box(-5, TOP + .1, -4.5, 2.5, .18, 2.5, M.chip, .02); s.text('EC', [-5, TOP + .193, -4.5], X, nZ, .8, 2.4, M.chip); for (let i = 0; i < 14; i++) for (const e of [-1, 1]) { s.box(-6.1 + i * .17, TOP + .03, -4.5 + e * 1.36, .07, .05, .22, M.steel); s.box(-5 + e * 1.36, TOP + .03, -5.6 + i * .17, .22, .05, .07, M.steel); } }, [0, 6, 3]);
  B('tpm', s => { s.box(-.6, TOP + .1, -5.6, 1.4, .18, 1.4, M.chip, .02); s.text('TPM', [-.6, TOP + .193, -5.6], X, nZ, .55, 2.4, M.chip); s.ring(-.6, TOP + .012, -5.6, 'y', 1.12, 1.2, .01, M.gold, 4); }, [0, 9, 0]);
  B('uefi', s => { s.box(-.5, TOP + .12, -2.9, 1.5, .22, 1.2, M.chip, .02); s.text('UEFI', [-.5, TOP + .233, -2.9], X, nZ, .5, 2.6, M.chip); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) s.box(-1.05 + i * .36, TOP + .03, -2.9 + e * .72, .13, .05, .28, M.steel); }, [0, 6, 4]);
  B('slots', s => {
    for (const z of [-13.75, -7.25]) { s.box(10.2, TOP + .24, z, 15, .46, .7, M.plastic, .04); for (const e of [-1, 1]) { s.box(10.2 + e * 7.35, TOP + .2, z + 3, .3, .4, 5.6, M.plastic, .05); s.box(10.2 + e * 7.5, TOP + .44, z + 3.2, .16, .16, 5, M.steel, .04); } }
    s.box(2.35, TOP + .2, -16, .9, .4, 4.6, M.plastic, .04); s.box(22.1, TOP + .2, -16.2, .9, .4, 4.6, M.plastic, .04); s.box(0, TOP + .16, .9, 4, .32, 1.3, M.dark, .04); s.box(20, TOP + .14, -11, 1.6, .28, 3, M.white, .04);
  }, [0, 3.5, 0]);
  B('jacks', s => { for (const z of [-11.6, -8.6]) { s.box(28.6, TOP + .2, z, 2.4, .62, 1.9, M.can, .12); } s.box(28.2, TOP + .3, -4.7, 3.2, .9, 3.1, M.can, .08); for (let i = 0; i < 3; i++) s.box(27 + i * .9, TOP + .76, -4.7, .4, .02, 2.2, M.alu2); }, [6, 0, 0]);

  /* ---------- Processor ---------- */
  U('cpu', 'base', s => { slab(s, rr(CPU[0], CPU[1], 9.6, 5.2, .3), TOP, TOP + .1, M.sub); const R = rng(9); for (let i = 0; i < 70; i++) { const x = (R() - .5) * 9, z = (R() - .5) * 4.6; if (Math.abs(x) < 3.9 && Math.abs(z) < 1.75) continue; s.box(CPU[0] + x, TOP + .12, CPU[1] + z, .2, .05, .11, R() < .6 ? M.tan : M.chip2); } });
  U('cpu', 'cores', s => { s.box(CPU[0] - 1.5, TOP + .15, CPU[1], 4, .1, 2.9, M.die, .01); });
  U('cpu', 'hub', s => { s.box(CPU[0] + 2.3, TOP + .14, CPU[1], 2.4, .08, 2.6, paint('#59626b', .9, .16), .01); });

  /* ---------- Cooling ---------- */
  const [fx, fz] = FAN, C = (id, draw, move) => U('cooler', id, draw, move), house = rr(fx, fz - .3, 11.6, 11.2, 3.4);
  C('housing', s => { slab(s, house, -.62, -.56, M.alu2, { n: 8 }); wall(s, house, [[0, -.56], [0, .56]], M.plastic, { n: 8 }); for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { s.box(fx + e * 6.1, -.5, fz - 3 + i * 6.4, 1.1, .16, 1.2, M.alu2, .05); s.cyl(fx + e * 6.2, -.36, fz - 3 + i * 6.4, 'y', .34, .16, M.steel, 14, .03); } });
  C('grillplate', s => { slab(s, house, .56, .62, M.film, { n: 8, holes: [rr(fx, fz, 8.4, 8.4, 4.2)] }); s.ring(fx, .625, fz, 'y', 4.2, 4.34, .02, M.alu2, 48); for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; s.tube([[fx + Math.cos(a) * 1.2, .59, fz + Math.sin(a) * 1.2], [fx + Math.cos(a + .25) * 4.3, .59, fz + Math.sin(a + .25) * 4.3]], .11, M.film, 6); } s.cyl(fx, .59, fz, 'y', 1.3, .05, M.film, 28); }, [0, 8.5, 0]);
  C('blades', s => { s.cyl(fx, 0, fz, 'y', 1.55, .92, M.plastic, 30, .12); s.cyl(fx, .47, fz, 'y', 1.1, .02, M.alu2, 28); s.blades(fx, 0, fz, 'y', 1.5, 4.15, 41, M.blade, { chord: .05, pitch: .84, sweep: .5 }); s.ring(fx, -.1, fz, 'y', 4.08, 4.16, .5, M.blade, 48); }, [0, 4.6, 0], { spin: { c: [fx, 0, fz], v: 9 } });
  C('fins', s => { for (let i = 0; i < 46; i++) s.box(fx - 5.4 + i * .24, -.18, fz - 7.6, .04, .84, 2.1, M.fin); s.box(fx, -.6, fz - 7.6, 11, .05, 2.1, M.alu2); }, [0, 0, -6]);
  C('pipes', s => { const y = .38; flat(s, [[fx - 5.3, y, fz - 8.05], [fx + 2, y, fz - 8.05], [fx + 7, y, fz - 7.4], [-11.4, y, -15.2], [-8.4, y, -12.5], [-4, y, -12.5], [.2, y, -12.5]], .5, .42, M.copper); flat(s, [[fx - 5.3, y, fz - 7], [fx + 1.6, y, fz - 7], [fx + 6, y, fz - 6.3], [-12, y, -13.4], [-9, y, -10.8], [-4, y, -10.8], [.2, y, -10.8]], .5, .42, M.copper); }, [0, 3.4, 0]);
  C('plate', s => { const [x, z] = CPU; s.box(x, .1, z, 9.2, .22, 5.6, M.alu2, .05); s.box(x, -.06, z, 7.6, .14, 3.6, M.copper, .03); for (const a of [-1, 1]) for (const b of [-1, 1]) { s.box(x + a * 5, .1, z + b * 2.9, 2, .1, .9, M.alu2, .03); s.cyl(x + a * 5.6, .2, z + b * 2.9, 'y', .42, .3, M.steel, 16, .05); s.box(x + a * 5.6, .355, z + b * 2.9, .5, .01, .11, M.dark); for (let k = 0; k < 3; k++) s.ring(x + a * 5.6, -.05 - k * .08, z + b * 2.9, 'y', .26, .34, .03, M.steel, 14); } s.box(x + 2.3, .22, z, 3, .02, 1, M.label); });
  C('paste', s => s.box(CPU[0] - .6, -.15, CPU[1], 5.8, .03, 2.8, paint('#9aa2a8', .2, .75), .01), [0, -3.6, 0]);
  C('fanplug', s => { s.tube([[fx + 5.4, -.3, fz + 3.6], [fx + 6.8, -.2, fz + 5.4], [-14, -.1, -5.6], [-13, 0, -5.3]], .14, M.wire, 6, 6); s.box(-12.7, -.1, -5.3, .9, .34, 1.1, M.white, .04); }, [0, 1.6, 0]);

  /* ---------- Memory ---------- */
  const stick = (z, twin) => {
    const x = 10.2, y = .06, zc = z + 3.15, I = (id, draw, move) => U('ram', twin ? 'stick2' : id, draw, twin ? [0, -4, 3] : move, { twin });
    I('rboard', s => { slab(s, rr(x, zc, 13.9, 5.9, .12), y - .05, y + .05, paint('#123a4a', .1, .5, 0, 5), { n: 2 }); for (const e of [-1, 1]) s.cyl(x + e * 6.95, y, zc + 1, 'y', .36, .115, M.dark, 16); });
    I('contacts', s => { for (let i = 0; i < 78; i++) if (Math.abs(i - 30) > 1) s.box(x - 6.6 + i * .171, y + .056, zc - 2.66, .1, .012, .5, M.gold); }, [0, 0, -2.4]);
    I('chips', s => { for (let i = 0; i < 4; i++) s.box(x - 5.1 + i * 3.4 + (i > 1 ? 0 : 0), y + .12, zc + .5, 2, .15, 2.6, M.chip, .02); }, [0, 3, 0]);
    I('pmic', s => { s.box(x, y + .1, zc - 1.4, .9, .1, .9, M.chip2, .02); s.box(x + 1.4, y + .1, zc - 1.4, .7, .14, .6, M.choke, .02); s.box(x - 1.3, y + .08, zc - 1.4, .4, .08, .3, M.tan); }, [0, 5, -1]);
    I('tag', s => { s.box(x + 1.7, y + .2, zc + .5, 7.6, .01, 2.2, M.label); s.box(x + 1.7, y + .206, zc + .2, 7, .004, 1.1, M.chip2); s.text('DDR5  16 GB', [x + 1.7, y + .21, zc + .2], X, nZ, .95, 6.6, M.chip2); }, [0, 6.4, 0]);
  };
  stick(-13.4); stick(-6.9, true);

  /* ---------- SSD ---------- */
  const sx = 10.8, sz = -16, D = (id, draw, move) => U('ssd', id, draw, move), sg = paint('#10252c', .05, .6, 0, 5);
  D('sboard', s => { slab(s, rr(sx, sz, 16, 4.4, .15), -.06, .04, sg, { n: 2 }); });
  D('m2edge', s => { for (let i = 0; i < 34; i++) if (i < 26 || i > 29) s.box(sx - 7.7, .046, sz - 1.9 + i * .115, .5, .012, .07, M.gold); }, [-2.4, 0, 0]);
  D('sctrl', s => { s.box(sx - 4.9, .12, sz, 2.7, .16, 2.7, M.chip2, .03); s.text('CTRL', [sx - 4.9, .204, sz], X, nZ, .8, 3, M.chip2); }, [0, 2.6, 0]);
  D('sdram', s => { s.box(sx - 2, .1, sz, 1.7, .13, 2.4, M.chip, .02); }, [0, 3.6, 0]);
  D('nand', s => { for (const e of [.9, 4.6]) { s.box(sx + e, .13, sz, 3, .18, 3.6, M.chip, .03); s.text('NAND', [sx + e, .224, sz], X, nZ, .8, 3.4, M.chip); } }, [0, 4.8, 0]);
  D('sticker', s => { s.box(sx - .2, .235, sz, 13.4, .012, 3.8, M.label, 0); s.box(sx - 3.4, .243, sz - .7, 6.4, .004, 1.6, M.chip2); s.text('NVMe  1 TB', [sx - 3.4, .248, sz - .7], X, nZ, 1.2, 5, M.chip2); for (let i = 0; i < 30; i++) s.box(sx + 2.2 + i * .13, .243, sz + .7, i % 3 ? .05 : .09, .004, 1.2, M.chip); }, [0, 7.6, 0]);
  D('sscrew', s => { s.cyl(sx + 7.9, .1, sz, 'y', .52, .14, M.steel, 20, .04); s.box(sx + 7.9, .175, sz, .6, .01, .13, M.dark); s.box(sx + 7.9, .176, sz, .13, .01, .6, M.dark); s.cyl(sx + 7.9, -.16, sz, 'y', .22, .4, M.gold, 14); }, [1.6, 3, 0]);

  /* ---------- Wi-Fi ---------- */
  const wx = 25.4, wz = -16.2, W = (id, draw, move) => U('wifi', id, draw, move);
  W('wboard', s => { slab(s, rr(wx, wz, 6, 4.4, .15), -.06, .04, paint('#17443a', .1, .5, 0, 5), { n: 2 }); for (let i = 0; i < 34; i++) if (i < 6 || i > 9) s.box(wx - 2.75, .046, wz - 1.9 + i * .115, .4, .012, .07, M.gold); });
  W('radio', s => { s.box(wx - .3, .1, wz + .2, 2.3, .12, 2.3, M.chip, .02); s.box(wx + 1.3, .09, wz + .7, .7, .1, .9, M.chip2); }, [0, 2.4, 0]);
  W('shield', s => { s.box(wx - .1, .2, wz + .15, 3.9, .1, 3.4, M.can, .04); s.text('Wi-Fi 7', [wx - .1, .255, wz + .1], X, nZ, 1, 3.6, M.can); }, [0, 4.8, 0]);
  W('plugs', s => { for (const e of [-1, 1]) { const x = wx + 2.45, z = wz + e * .95; s.cyl(x, .16, z, 'y', .34, .24, M.gold, 18, .04); s.cyl(x, .29, z, 'y', .16, .02, e > 0 ? M.white : M.dark, 12); } s.tube([[wx + 2.5, .3, wz - .95], [wx + 2.9, .34, wz - 1.8], [wx + 1.2, .3, wz - 3], [wx - 1, .2, wz - 3.8]], .13, M.wire, 8, 7); s.tube([[wx + 2.5, .3, wz + .95], [wx + 3.3, .36, wz - .2], [wx + 3, .32, wz - 2.3], [wx + 1.2, .3, wz - 3.3], [wx - 1, .2, wz - 4.1]], .13, M.wire2, 8, 7); }, [1.4, 3, 0]);

  /* ---------- Speakers, I/O board, clock battery ---------- */
  for (const e of [-1, 1]) {
    const x = e * 25.6, K = (id, draw, move) => U('speakers', id, draw, move);
    K('box', s => { s.box(x, -.12, 11, 6.4, .96, 12.6, M.plastic, .3, 3); s.box(x, .365, 14.6, 4.8, .02, 3.4, M.film); for (const z of [5.4, 16.6]) s.cyl(x + e * 2.6, .3, z, 'y', .4, .24, M.rubber, 16, .05); });
    K('cone', s => { s.ring(x, .37, 9, 'y', 1.8, 2.25, .12, M.steel, 36); s.lathe(x, .36, 9, 'y', [[1.8, .03], [1.6, .08], [1.4, .02], [.8, -.08], [.7, -.02], [0, .05]], 32, M.film); }, [0, 4, 0]);
    K('swire', s => { s.tube([[x - e * 2.4, 0, 5], [x - e * 3.4, .1, 3.6], [e * 19.6, .1, 2.3], [e > 0 ? 16.6 : -13, 0, 1.4]], .12, M.wire, 6, 6); s.tube([[x - e * 2.1, 0, 5], [x - e * 3.1, .12, 3.9], [e * 19.6, .12, 2.55], [e > 0 ? 16.6 : -13, 0, 1.7]], .12, M.red, 6, 6); }, [0, 1.4, 0]);
  }
  const O = (id, draw, move) => U('io', id, draw, move);
  O('iboard', s => { slab(s, rr(-26.4, -1, 5.6, 6.8, .4), -.5, TOP, M.board); const R = rng(3); for (let i = 0; i < 26; i++) { const x = -28.6 + R() * 4.4, z = -4 + R() * 6; if (x < -25.4) continue; s.box(x, TOP + .05, z, .3, .1, .16, R() < .5 ? M.tan : M.chip2); } s.box(-24.6, TOP + .1, -.6, 1, .18, 1.2, M.chip, .02); });
  O('usb', s => { s.box(-27.7, TOP + .42, -2.3, 3, 1, 2.8, M.can, .08); s.box(-26.18, TOP + .42, -2.3, .02, .6, 2, M.dark); }, [-3, 1.6, 0]);
  O('audio', s => { s.box(-27.6, TOP + .4, 1.1, 2.6, .8, 1.5, M.plastic, .08); s.cyl(-29.1, TOP + .4, 1.1, 'x', .4, .5, M.gold, 18, .05); }, [-3, 1.6, 1.4]);
  O('ribbon', s => { flat(s, [[-24.4, -.1, .9], [-22, .1, 1.6], [-18, .1, 1.8], [-13.6, -.1, 1.4]], .7, .06, M.ribbon); for (const x of [-24.2, -13.4]) s.box(x, -.22, x < -20 ? .9 : 1.4, .8, .2, 1.7, M.white, .03); }, [0, 3, 0]);
  U('coin', 'cell', s => { s.cyl(-10.6, -.12, -1.9, 'y', 1.95, .4, M.steel, 40, .07); s.ring(-10.6, -.12, -1.9, 'y', 1.93, 1.99, .22, M.yellow, 40); s.text('3 V', [-10.6, .084, -1.9], X, nZ, 1.1, 2.4, M.steel); });
  U('coin', 'lead', s => { s.tube([[-9, -.1, -3], [-7.8, .05, -2.6], [-6.8, 0, -1.2], [-5.6, -.1, -.6]], .1, M.red, 6, 6); s.tube([[-9, -.1, -2.7], [-7.9, .05, -2.2], [-7, 0, -.9], [-5.6, -.1, -.3]], .1, M.wire, 6, 6); s.box(-5.2, -.18, -.45, .8, .28, .8, M.white, .04); });
  return list;
}

// What the screen shows: a calm wallpaper, a clock, one window and a dock. All drawn as small colored tiles.
function picture(s) {
  const y = -.446, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), N = [0, -1, 0], at = (u, v, d = 0) => [u, y - d, SZ + SH / 2 + v];
  const tone = (u, v) => { // u -1..1, v -1..1
    let c = mix([10, 16, 44], [18, 62, 108], v * .5 + .5); const wave = (h, a, f, p, col, k) => { const d = v - (h + a * Math.sin(u * f + p) + a * .5 * Math.sin(u * f * 2.3 + p * 2)); c = mix(c, col, Math.max(0, Math.min(1, (d < 0 ? Math.exp(d * 2.2) : Math.exp(-d * 34)) * k))); };
    wave(.42, .16, 2.1, .4, [44, 158, 196], .62); wave(.1, .2, 1.7, 2.2, [104, 86, 214], .74); wave(-.28, .16, 2.5, 4, [232, 92, 138], .7); wave(-.66, .12, 2.2, 5.4, [255, 172, 92], .72); return c;
  };
  const nx = 84, ny = 54, base = s.count, m = { metal: 0, rough: .35, glow: .4, kind: 0 };
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, v = j / ny * 2 - 1; s.put(at(u * SW / 2, v * SH / 2), N, { ...m, c: tone(u, v).map(Math.round) }); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i; s.i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const box = (u, v, w, h, c, d = .006, r = .3, glow = .42) => { const P = ring(rr(u, v, w, h, r), 0, 3), q = { ...m, ...paint(c, 0, .4, glow) }; for (let j = 0; j < P.length; j++) { const a = P[j], b = P[(j + 1) % P.length]; tri(s, [at(u, v, d), at(a[0], a[1], d), at(b[0], b[1], d)], [N, N, N], q); } };
  const say = (t, u, v, h, wide, c, d) => s.text(t, at(u, v, d), X, Z, h, wide, paint(c, 0, .4, .75));
  s.text('10:24', at(-16.6, 9.2, .012), X, Z, 7.4, 3, paint('#dfeaf4', 0, .4, .55, 6)); // sits on the wallpaper
  box(9.4, 1.6, 33, 23, '#0a0f16', .008, .7, .3); box(9.4, 11.9, 33, 2.4, '#1b2531', .012, .7, .5); ['#ff6b61', '#ffc14d', '#4fd07c'].forEach((c, i) => box(-5.6 + i * 1.3, 11.9, .72, .72, c, .018, .35)); say('HARDWARE CHECK', 9.4, 11.9, 1.3, 9, '#1b2531', .016);
  [['CPU', .42, '#4aa8ff'], ['RAM', .63, '#ff7ab8'], ['SSD', .31, '#3fe0d0'], ['BATTERY', .87, '#ffb02e']].forEach(([t, f, c], i) => { const v = 8.2 - i * 2.5; say(t, -2.2, v, 1.15, 4.6, '#0e141c', .014); box(13.2, v, 20, .9, '#26313d', .014, .4, .5); box(3.2 + f * 10, v, 20 * f, .9, c, .02, .4, .8); });
  const R = rng(21); for (let i = 0; i < 26; i++) { const h = 1.2 + Math.abs(Math.sin(i * .42)) * 4 + R() * 1.6; box(-4.6 + i * 1.12, -8.6 + h / 2, .7, h, i > 20 ? '#5fd4ff' : '#2d6d96', .014, .12, .6); }
  box(0, -16.4, 23, 2.7, '#101722', .008, .9, .4); ['#4aa8ff', '#ff7ab8', '#3fe0d0', '#ffb02e', '#b79bff', '#7ee08a', '#e8eef3'].forEach((c, i) => box(-9 + i * 3, -16.4, 1.7, 1.7, c, .016, .4, .5));
}
