// Everything in the lair as geometry: a three-headed iron dragon, its hoard of keys, your laptop, the gate and the tickets.
// Colors mean keys: amber is yours, crimson is the dragon's own, cyan is the server's.
import { Shape, paint, pose } from '../../core/studio.js';

export const HUES = { amber: '#ffab2e', crimson: '#ff3b4e', cyan: '#33c4ff', silver: '#dfe9f2' };
export const HEADS = ['amber', 'crimson', 'cyan'];
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const M = {
  iron: paint('#39414a', .85, .36), dark: paint('#20252a', .7, .46), edge: paint('#7b858f', .95, .3), bronze: paint('#8a6139', .95, .34), bone: paint('#cfc3ad', .25, .4), tooth: paint('#e9e2d2', .1, .32), black: paint('#0c0d0f', .2, .5),
  stone: paint('#33373b', .05, .82), stone2: paint('#4a4f54', .1, .7), steel: paint('#a3abb2', 1, .3), gum: paint('#3a1216', .1, .5)
};
const lamp = (c, g = 1) => paint(HUES[c] || c, 0, .4, g);
const piece = draw => { const s = new Shape(); draw(s); return s; };

// A cross-section of the skull or jaw: half width, top, bottom.
const ring = (z, w, top, bot, o = {}) => {
  const h = top - bot, q = [[0, bot], [w * (o.b ?? .6), bot], [w * .97, bot + h * .2], [w, bot + h * .48], [w * (o.s ?? .8), bot + h * .8], [w * (o.t ?? .34), bot + h * .985], [0, top]];
  return [...q, ...q.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]);
};
const both = f => { f(1); f(-1); };

/* ---------- Heads. z points out of the mouth, y up ---------- */
function skull(k) {
  const hue = HEADS[k], glow = lamp(hue), tip = lamp(hue, .5);
  return piece(s => {
    s.loft([ring(-4.4, 1.7, 1.5, -1.3), ring(-3, 2.5, 2.35, -1.45), ring(-1.3, 2.95, 2.75, -1.05, { s: .74 }), ring(.3, 2.5, 2.5, -.5, { s: .66, t: .4 }), ring(1.7, 1.95, 1.85, -.2, { s: .7 }), ring(3.4, 1.55, 1.42, -.12, { s: .72 }), ring(5.2, 1.42, 1.2, -.02, { s: .78 }), ring(6.5, 1.25, 1.05, .1, { s: .74 }), ring(7.4, .7, .62, .22)], (r, c) => c === 0 || c === 11 ? M.gum : r > 4 ? M.iron : c === 5 || c === 6 ? M.dark : M.iron);
    both(e => {
      // Brow, eye, cheek plate, nostril
      s.loft([[-1.8, 2.5, 2.35, 1.2], [.5, 2.62, 2.42, 1], [2.4, 1.8, 1.86, .62], [3.3, 1.2, 1.45, .25]].map(([z, x, y, r]) => { const p = [[x + r * .55, y], [x, y + r * .62], [x - r * .8, y + r * .42], [x - r * .6, y - r * .25]].map(([a, b]) => [a * e, b, z]); return e > 0 ? p : p.reverse(); }), M.edge);
      s.loft([[-.1, .1], [.7, .74], [1.8, .66], [2.9, .08]].map(([z, r]) => { const x = 2.62 - z * .25, y = 1.44 - z * .1, p = [[x + .14, y - r * .55], [x + .2, y + r * .35], [x - .3, y + r * .5], [x - .3, y - r * .6]].map(([a, b]) => [a * e, b, z]); return e > 0 ? p : p.reverse(); }), glow);
      s.box(e * 2.44, 1.32, 1.3, .16, .8, .17, M.black);
      s.loft([[-3.6, 2.5, -.1, 1.5], [-1.2, 3.1, .1, 1.25], [.9, 2.35, .3, .5]].map(([z, x, y, r]) => { const p = [[x + .1, y - r * .6], [x + .22, y + r * .4], [x - .4, y + r * .6], [x - .4, y - r * .7]].map(([a, b]) => [a * e, b, z]); return e > 0 ? p : p.reverse(); }), M.dark);
      s.box(e * .62, 1.02, 6.75, .42, .2, .55, M.black, .08); s.box(e * .62, 1, 6.7, .2, .16, .3, tip);
      // Teeth
      for (let i = 0; i < 9; i++) { const z = 1.4 + i * .62, x = 1.72 - i * .085 - (i > 7 ? .28 : 0), l = i === 6 ? 1.5 : i === 3 ? 1.05 : .62 + (i % 2) * .16; s.horn([[x * e, .12, z], [x * e * .96, .12 - l, z + .08]], .17 + l * .07, .01, M.tooth, 5); }
      // Spikes behind the jaw
      for (let i = 0; i < 4; i++) s.horn([[e * 2.6, .9 - i * .72, -2.6 + i * .3], [e * (3.7 + i * .1), 1.1 - i * .85, -4.6 + i * .25], [e * (4.1 + (i % 2) * .5), 1.5 - i * 1.05, -6.6 + i * .45]], .42 - i * .05, .02, i % 2 ? M.edge : M.bone, 5, 3);
    });
    for (let i = 0; i < 6; i++) s.horn([[0, 2.5 - Math.max(0, i - 2) * .34, -3 + i * 1.35], [0, 3.6 - i * .36, -3.9 + i * 1.35]], .42 - i * .045, .02, M.edge, 4);
    if (k === 0) both(e => { // Long horns swept back
      s.horn([[e * 1.5, 2.4, -2], [e * 2.5, 4.3, -4.2], [e * 3, 5, -8], [e * 2.4, 6.6, -11.4]], .85, .04, M.bone, 7, 6); s.horn([[e * 2.3, 1.9, -2.6], [e * 3.9, 2.7, -5], [e * 4.4, 3, -8]], .5, .03, M.bone, 6, 5); s.ring(e * 2.55, 4.45, -4.6, 'z', .5, .72, .3, tip, 10);
    });
    if (k === 1) { // A crown of upright horns
      for (const [x, y, r] of [[0, 8.6, .8], [1.5, 7.6, .66], [-1.5, 7.6, .66], [2.9, 5.9, .52], [-2.9, 5.9, .52]]) s.horn([[x * .72, 2.1 - Math.abs(x) * .16, -2.4], [x * 1.05, 4.4 - Math.abs(x) * .2, -3.5], [x * 1.45, y, -4.1 - Math.abs(x) * .3]], r, .03, M.bone, 7, 5);
      s.loft([ring(-3.2, 2.7, 3, 1.4, { t: .6 }), ring(-2.1, 2.62, 3.1, 1.6, { t: .6 })], M.bronze); s.box(0, 2.95, -1.2, .7, .7, .7, glow, .2);
    }
    if (k === 2) both(e => { // Curled ram horns
      s.horn([[e * 1.9, 2.2, -2], [e * 3.9, 3.6, -3.4], [e * 5.4, 2.4, -5], [e * 5.5, -.2, -4.6], [e * 5, -1.4, -2.2], [e * 5.3, -.4, -.2]], 1.05, .05, M.bone, 8, 6); s.horn([[e * .9, 2.6, -2.4], [e * 1.3, 4.3, -4.4], [e * 1.2, 5.2, -6.6]], .46, .03, M.edge, 6, 4);
    });
  });
}
const jaw = k => piece(s => { // hinge at the origin
  s.loft([ring(-.6, 1.7, .2, -1), ring(1, 2.15, .15, -1.35), ring(2.8, 1.7, -.02, -1.1), ring(4.8, 1.38, -.05, -.88), ring(6.8, 1.24, 0, -.86), ring(8.1, .92, .06, -.82), ring(8.8, .42, .02, -.5)], (r, c) => c > 3 && c < 9 ? M.gum : c < 2 || c > 10 ? M.bronze : M.iron);
  both(e => { for (let i = 0; i < 8; i++) { const z = 3 + i * .68, l = i === 6 ? 1.25 : .5 + (i % 2) * .16; s.horn([[e * (1.5 - i * .075), -.05, z], [e * (1.52 - i * .075), l, z + .06]], .15 + l * .07, .01, M.tooth, 5); } s.horn([[e * 1.6, -.8, .6], [e * 2.4, -1.7, -.6], [e * 2.7, -2.1, -2.2]], .42, .02, M.edge, 5, 3); });
  s.horn([[0, -.7, 7.4], [0, -1.6, 7], [0, -2.6, 5.9]], .38, .02, M.edge, 5, 3); s.loft([ring(2, .8, .3, .02), ring(5, .66, .36, .08), ring(7.2, .3, .3, .14)], M.gum);
});
const maw = k => piece(s => { s.loft([ring(-2.2, .8, .7, -.9), ring(-.6, 1.3, .55, -1), ring(1.6, .9, .2, -.5)], lamp(HEADS[k], 1)); });

// One armour plate of neck, body or tail, with light showing through the gaps.
const plate = hue => piece(s => {
  const r = (z, k, d = 0) => ring(z, 2 * k, (2.05 + d) * k, -1.75 * k, { b: .66, s: .84, t: .4 });
  s.loft([r(-1.35, 1.1, .12), r(-1.05, 1.17, .16), r(.75, .93), r(1.1, .82)], (q, c) => c === 0 || c === 11 ? M.bronze : c === 5 || c === 6 ? M.dark : q === 0 ? M.edge : M.iron);
  s.loft([[-1.9, 4.1, .1], [-.3, 2.2, .16], [.9, 1.75, .1]].map(([z, y, w]) => [[w, 1.6, Math.max(z, -1) + .2], [0, y, z], [-w, 1.6, Math.max(z, -1) + .2], [0, 1.3, Math.max(z, -1) + .4]]), M.edge);
  s.loft([r(-1.62, 1.04, .1), r(-1.35, 1.1, .12)], (q, c) => c === 0 || c === 11 ? M.dark : lamp(hue, .95), false); s.cyl(0, .1, 0, 'z', 1.52, 3.1, lamp(hue, 1), 12);
});
const chest = piece(s => {
  const r = (z, w, t, b) => ring(z, w, t, b, { b: .7, s: .86, t: .5 });
  s.loft([r(-7, 3.6, 3.6, -3.4), r(-3.4, 6.2, 5.2, -5), r(.4, 7.4, 5.6, -5.8), r(3.6, 6.8, 4.9, -4.9), r(6, 5.2, 3.4, -3.2)], (q, c) => c === 0 || c === 11 ? M.bronze : c === 1 || c === 10 ? M.dark : M.iron);
  for (let i = 0; i < 5; i++) s.loft([r(-5 + i * 2.2, 5.5 + Math.sin(i * .8) * 1.9, 5 + Math.sin(i * .8) * .9, -4.9 - Math.sin(i * .8) * 1), r(-4.2 + i * 2.2, 5.3 + Math.sin(i * .8) * 1.9, 4.8 + Math.sin(i * .8) * .9, -4.7 - Math.sin(i * .8) * 1)], M.edge, false);
});
const limb = piece(s => { // right foreleg, planted beside the hoard
  s.horn([[5.6, 15, -1], [9.6, 15.2, 1.6], [12.6, 11.6, 3.6]], 3.3, 2, M.iron, 8, 4, 1); s.horn([[12.6, 12, 3.4], [13.4, 7.4, 7], [11.6, 2.4, 10.6]], 2.15, 1.35, M.iron, 8, 4, 1); s.horn([[12.8, 11.4, 2.6], [15.4, 13.2, -.6], [16.2, 15.6, -4]], 1.1, .04, M.edge, 6, 4);
  for (let i = 0; i < 4; i++) { const t = i / 3; s.loft([[0, 1.9 - t * .5], [.6, 1.75 - t * .5]].map(([d, r]) => Array.from({ length: 8 }, (_, j) => { const a = j / 8 * 6.283; return [12.9 + Math.cos(a) * (r + .35) - t * .6, 9 - t * 5.4 - d, 5.8 + t * 3.8 + Math.sin(a) * (r + .35)]; })).reverse(), M.edge); }
  s.loft([ring(8.4, 1.5, 2.6, .1), ring(11, 2.2, 2.3, 0), ring(13, 1.9, 1.5, 0)].map(r => r.map(([x, y, z]) => [x + 11.5, y, z])), M.dark);
  for (const [x, d] of [[-1.6, -.9], [-.5, -.3], [.6, .3], [1.7, .9]]) { s.horn([[11.5 + x, 1.1, 12.4], [11.5 + x + d * .5, 1.7, 14.4], [11.5 + x + d, .9, 16]], .62, .46, M.iron, 6, 3); s.horn([[11.5 + x + d, 1, 15.6], [11.5 + x + d * 1.25, 1, 17.4], [11.5 + x + d * 1.35, .05, 18.7]], .5, .02, M.bone, 6, 4); }
});
const limb2 = (() => { const s = new Shape(), o = limb; for (let i = 0; i < o.count; i++) { const k = i * 8; s.p.push(-o.p[k], o.p[k + 1], o.p[k + 2], -o.p[k + 3], o.p[k + 4], o.p[k + 5], 0, 0); } s.a = [...o.a]; for (let i = 0; i < o.i.length; i += 3) s.i.push(o.i[i], o.i[i + 2], o.i[i + 1]); s.lo = [-o.hi[0], o.lo[1], o.lo[2]]; s.hi = [-o.lo[0], o.hi[1], o.hi[2]]; return s; })();
const tail = piece(s => { s.loft([ring(-9, .06, .05, -.05), ring(-5, 2.6, .5, -.5, { s: .7 }), ring(-3, 1.5, .7, -.7), ring(0, 1.1, 1, -.9)], (r, c) => r === 0 ? M.bone : M.edge); });

/* ---------- Keys, tickets and seals ---------- */
export const key = (hue, g = .8) => piece(s => { const m = hue === 'silver' ? M.steel : paint(HUES[hue], .9, .28, .12), l = lamp(hue, g); s.ring(0, 2.4, 0, 'z', .95, 1.6, .5, m, 24); s.ring(0, 2.4, 0, 'z', .8, .97, .3, l, 24); s.cyl(0, -.9, 0, 'y', .3, 3.8, m, 10, .05); s.box(.75, -2.4, 0, 1.2, .5, .42, m, .08); s.box(.6, -1.5, 0, .9, .45, .42, m, .08); s.box(0, .9, 0, 1, .35, .7, m, .08); });
const hex = (r, z) => Array.from({ length: 6 }, (_, j) => { const a = j / 6 * 6.283 + .5236; return [Math.cos(a) * r, Math.sin(a) * r, z]; });
const ticket = (hue, a, b, bad) => piece(s => {
  const body = bad ? paint('#1c1416', .5, .5) : paint('#2a3037', .75, .36); s.loft([hex(3.1, -.5), hex(3.5, -.25), hex(3.5, .25), hex(3.1, .5)], body); const L = lamp(hue, 1);
  for (let j = 0; j < 6; j++) { const p = j / 6 * 6.283 + .5236, q = (j + 1) / 6 * 6.283 + .5236, u = [Math.cos(p), Math.sin(p)], v = [Math.cos(q), Math.sin(q)]; for (const z of [.51, -.51]) { const A = [u[0] * 2.95, u[1] * 2.95, z], B = [v[0] * 2.95, v[1] * 2.95, z], C = [v[0] * 2.7, v[1] * 2.7, z], D = [u[0] * 2.7, u[1] * 2.7, z]; z > 0 ? s.quad(A, B, C, D, L) : s.quad(B, A, D, C, L); } }
  for (const [z, U] of [[.52, X], [-.52, [-1, 0, 0]]]) { s.text(a, [0, b ? .5 : 0, z], U, Y, b ? 1.35 : 1.9, 3.6, body); if (b) s.text(b, [0, -.85, z], U, Y, .8, 6, body); }
});
const clock = piece(s => { const L = lamp('silver', .9); s.cyl(0, 0, 0, 'z', 2.5, .8, paint('#2a3037', .75, .36), 36, .12); s.ring(0, 0, .42, 'z', 2.1, 2.35, .06, L, 40); s.ring(0, 0, -.42, 'z', 2.1, 2.35, .06, L, 40); for (const z of [.44, -.44]) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s.box(Math.cos(a) * 1.8, Math.sin(a) * 1.8, z, .16, .16, .05, L); } s.box(0, .6, z, .16, 1.3, .06, L); s.box(.42, 0, z, .95, .16, .06, L); } });
const seal = hue => piece(s => { const L = lamp(hue, 1); s.ring(0, 0, 0, 'z', 4.5, 4.72, .22, L, 48); s.merge(piece(q => q.ring(0, 0, 0, 'z', 4.5, 4.72, .22, L, 48)), pose([0, 0, 0], [0, 60, 0], 1, [0, 0, 0])); s.merge(piece(q => q.ring(0, 0, 0, 'z', 4.5, 4.72, .22, L, 48)), pose([0, 0, 0], [0, -60, 0], 1, [0, 0, 0])); });

/* ---------- The lair ---------- */
function rng(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
const hoard = piece(s => {
  s.lathe(0, 0, 10, 'y', [[7.6, 0], [7.4, 1], [6.6, 1.3], [6.4, 2], [6.9, 2.3], [6.9, 2.7], [6, 2.7], [5.6, 2.1], [0, 2.1]], 40, M.stone2); s.ring(0, 1.65, 10, 'y', 6.45, 6.62, .3, lamp('crimson', .8), 48);
  const R = rng(41), ks = ['amber', 'cyan', 'silver'].map(h => piece(q => { const m = h === 'silver' ? M.steel : paint(HUES[h], .9, .3, .1); q.ring(0, 2.4, 0, 'z', .9, 1.6, .5, m, 10); q.cyl(0, -.9, 0, 'y', .3, 3.8, m, 5); q.box(.75, -2.4, 0, 1.2, .5, .42, m); q.box(.6, -1.5, 0, .9, .45, .42, m); })); for (let i = 0; i < 64; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 4.9, h = 2.5 + (1 - d / 4.9) * 2.1 * R(); s.merge(ks[i % 3], pose([Math.cos(a) * d, h, 10 + Math.sin(a) * d], [80 + R() * 30, R() * 360, R() * 40], .5, [0, 0, 0])); }
});
const laptop = piece(s => {
  s.lathe(0, 0, 0, 'y', [[6.4, 0], [6.2, .8], [4.4, 1.4], [4, 5.4], [5, 6.2], [5, 6.7], [0, 6.7]], 8, M.stone2); s.ring(0, 6.3, 0, 'y', 4.95, 5.12, .2, lamp('amber', .8), 40);
  s.box(0, 7, .8, 9, .5, 6, M.steel, .2); s.box(0, 7.28, .1, 7.8, .06, 2.8, M.black); for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) s.box(-3.5 + c * .78, 7.34, -.7 + r * .8, .6, .08, .58, M.dark); s.box(0, 7.28, 2.5, 2.6, .06, 1.6, M.dark);
  const T = piece(q => { q.box(0, 3, 0, 9, 6, .35, M.steel, .15); q.box(0, 3, .2, 8.4, 5.4, .04, paint('#0d2a38', 0, .3, .3)); q.cyl(0, 3.7, .24, 'z', .85, .05, lamp('amber', .9), 24); q.box(0, 2.2, .24, 2.6, 1, .05, lamp('amber', .9), .02); q.box(0, 1, .24, 4.2, .5, .05, paint('#2c6c86', 0, .4, .6)); }); s.merge(T, pose([0, 7.2, -2], [-14, 0, 0], 1, [0, 0, 0]));
});
const gate = piece(s => { // faces +z
  for (const e of [-1, 1]) { s.box(e * 7.6, .7, 0, 5, 1.4, 5.4, M.stone2, .2); s.box(e * 7.6, 10, 0, 3.6, 18, 4, M.stone, .25); s.box(e * 7.6, 19.4, 0, 4.6, 1.2, 5, M.stone2, .2); for (let i = 0; i < 5; i++) s.box(e * 7.6, 3.6 + i * 3.2, 2.03, 2.2, .3, .12, lamp('cyan', .8)); s.horn([[e * 7.6, 20, 0], [e * 8.6, 23.4, 0], [e * 7, 27, 0]], 1.1, .04, M.edge, 6, 4); }
  const arch = (r, z) => Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return [Math.cos(a) * r, 13 + Math.sin(a) * r * .9, z]; });
  for (let i = 0; i < 14; i++) { const o = arch(9, 1.8), n = arch(6.4, 1.8), O = arch(9, -1.8), N = arch(6.4, -1.8); s.quad(n[i], o[i], o[i + 1], n[i + 1], i % 2 ? M.stone : M.stone2); s.quad(o[i], O[i], O[i + 1], o[i + 1], M.stone2); s.quad(N[i], n[i], n[i + 1], N[i + 1], M.stone); s.quad(O[i], N[i], N[i + 1], O[i + 1], M.stone); }
  s.box(0, .35, 1, 12, .7, 5, M.stone2, .1);
  // The server behind the doors
  s.box(0, 8.4, -4.6, 9.6, 15.4, 5, M.dark, .2); for (let i = 0; i < 8; i++) { s.box(0, 2.4 + i * 1.7, -2.06, 8.8, 1.4, .1, i % 2 ? M.iron : M.black); for (let j = 0; j < 9; j++) s.box(-3.6 + j * .42, 2.4 + i * 1.7, -1.98, .2, .2, .06, (i * 5 + j * 3) % 4 ? lamp('cyan', .7) : lamp('silver', .9)); s.box(2.6, 2.4 + i * 1.7, -1.98, 2.6, .5, .06, M.edge); }
});
const door = piece(s => { // hinge on the left edge
  s.box(3.2, 8.6, 0, 6.3, 16.2, .8, M.iron, .15); for (const y of [2.6, 8.4, 14.2]) s.box(3.2, y, .1, 6.1, 1, 1, M.bronze, .12); for (let i = 0; i < 5; i++) for (const y of [2.6, 8.4, 14.2]) s.cyl(.8 + i * 1.2, y, .65, 'z', .24, .2, M.edge, 10, .05); s.ring(5.3, 8.4, .8, 'z', .55, .82, .22, lamp('cyan', .9), 20);
});
const dais = piece(s => { s.lathe(0, -.5, 0, 'y', [[31, -.8], [30.4, .3], [29.6, .5], [0, .5]], 72, M.stone); s.ring(0, .03, 0, 'y', 27.6, 28, .06, lamp('#ff7a2e', .7), 96); for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; s.merge(piece(q => { q.box(0, 0, 0, .16, .06, i % 3 ? .9 : 2.2, lamp('#ff7a2e', .6)); if (i % 3 === 0) q.box(.5, 0, .4, .9, .06, .16, lamp('#ff7a2e', .6)); }), pose([Math.sin(a) * 25.6, .05, Math.cos(a) * 25.6], [0, a * 57.296, 0], 1, [0, 0, 0])); } });
const intruder = piece(s => { // a dark laptop
  s.box(0, 1, 0, 8, .5, 5.4, M.black, .2); const T = piece(q => { q.box(0, 2.7, 0, 8, 5.4, .35, M.black, .15); q.box(0, 2.7, .2, 7.4, 4.8, .04, paint('#2a0709', 0, .3, .4)); both(e => q.horn([[e * .5, 3.2, .25], [e * 1.9, 3.7, .25]], .3, .3, lamp('crimson', 1), 4)); for (let i = 0; i < 6; i++) q.horn([[-1.3 + i * .52, 1.8, .25], [-1.3 + i * .52, 1.2, .25]], .22, .01, lamp('crimson', 1), 4); }); s.merge(T, pose([0, 1.2, -2.5], [-14, 0, 0], 1, [0, 0, 0])); s.lathe(0, -2.4, 0, 'y', [[5, 0], [4.6, 1], [3.6, 3], [0, 3]], 7, M.stone);
});

export const shapes = {
  skull0: skull(0), skull1: skull(1), skull2: skull(2), jaw0: jaw(0), jaw1: jaw(1), jaw2: jaw(2), maw0: maw(0), maw1: maw(1), maw2: maw(2),
  plate0: plate('amber'), plate1: plate('crimson'), plate2: plate('cyan'), plateB: plate('#ff6a2a'), chest, limb, limb2, tail,
  keyAmber: key('amber', 1), keyCrimson: key('crimson', 1), keyCyan: key('cyan', 1), keySilver: key('silver', 1), tgt: ticket('crimson', 'TGT', 'YOUR DAY PASS'), st: ticket('cyan', 'TICKET', 'FILE SERVER'), fake: ticket('crimson', 'TICKET', 'FORGED', true), clock,
  sealAmber: seal('amber'), sealCrimson: seal('crimson'), sealCyan: seal('cyan'), sealSilver: seal('silver'), hoard, laptop, gate, door, dais, intruder
};
