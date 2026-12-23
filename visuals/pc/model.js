// The PC as geometry, in centimetres, seen through the open side: back of the case on the left, front on the right.
// x runs back to front, y runs up, z comes towards you. Sizes follow the ATX standard and common parts.
import { Shape, paint } from '../../core/studio.js';

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], nX = [-1, 0, 0], nZ = [0, 0, -1];
const M = {
  shell: paint('#59626b', .7, .42), shell2: paint('#2c3238', .4, .55), silver: paint('#c3cad0', .85, .36), coat: paint('#3b434b', .3, .5), steel: paint('#8b9298', 1, .34), dark: paint('#0d0f11', .1, .6), plastic: paint('#24292e', 0, .42),
  board: paint('#1d252c', .15, .5, 0, 3), alu: paint('#aab1b7', 1, .33, 0, 4), alu2: paint('#7d868e', 1, .38, 0, 4), fin: paint('#b9c0c6', 1, .3), copper: paint('#d07a45', 1, .26), gold: paint('#d9a441', 1, .3),
  chip: paint('#111418', .05, .62), chip2: paint('#23282d', .05, .6), white: paint('#c9ced2', 0, .5), blue: paint('#2b6fd6', 0, .45), mesh: paint('#59626b', .5, .5, 0, 2), blade: paint('#39424a', 0, .3),
  light: paint('#5fd4ff', 0, .4, 1), dim: paint('#2c5f70', .2, .45, .16), rubber: paint('#0a0b0c', 0, .9), cap: paint('#1c2126', .3, .4), choke: paint('#3a3f45', .6, .5), tan: paint('#a8895c', 0, .5), yellow: paint('#c79a2e', 0, .6), green: paint('#1f7a4d', 0, .5, .15)
};
export const bx = v => v - 20.5, by = v => v + 13.2, TOP = -6.9; // board corner and surface
export const CPU = [bx(11.5), by(22.5)];

function rng(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }

export function build() {
  const list = [], add = (part, id, draw, o = {}) => { const s = new Shape(); draw(s); list.push({ part, id, shape: s, move: [0, 0, 0], ...o }); };
  const fan = (part, id, x, y, z, axis, size, o = {}) => { // frame, light ring and a turning rotor
    const h = size / 2, r = h - .35, sp = AX[axis];
    add(part, id, s => {
      s.frame(x, y, z, axis, h, h, r, .5, M.plastic); const e = o.t ?? 1; s.frame(x + sp[0] * e, y + sp[1] * e, z + sp[2] * e, axis, h, h, r, .35, M.plastic); s.frame(x - sp[0] * e, y - sp[1] * e, z - sp[2] * e, axis, h, h, r, .35, M.plastic);
      s.ring(x, y, z, axis, r - .02, r + .25, e * 2, M.dark); if (o.lit !== false) s.ring(x + sp[0] * (e + .2), y + sp[1] * (e + .2), z + sp[2] * (e + .2), axis, r - .28, r + .02, .12, M.light, 64);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .6, [p, q] = PERP[axis], c = Math.cos(a), d = Math.sin(a); s.tube([[x, y, z].map((v, i) => v + p[i] * c * 1.6 + q[i] * d * 1.6 - sp[i] * e), [x, y, z].map((v, i) => v + p[i] * c * r + q[i] * d * r - sp[i] * e)], .16, M.plastic, 6); }
    }, o);
    add(part, id, s => { s.cyl(x, y, z, axis, size * .16, 1.7, M.plastic, 28, .15); s.cyl(x + sp[0] * .88, y + sp[1] * .88, z + sp[2] * .88, axis, size * .11, .06, M.alu2, 28); s.blades(x, y, z, axis, size * .15, r - .18, o.n ?? 9, M.blade, { dir: o.dir ?? 1, pitch: o.pitch ?? 1.5 }); }, { ...o, spin: { axis, c: [x, y, z], v: (o.dir ?? 1) * (o.speed ?? 5) } });
  };

  /* ---------- Motherboard ---------- */
  const B = (id, draw, move = [0, 0, 0]) => add('board', id, draw, { move });
  B('pcb', s => {
    s.box(bx(12.2), by(15.25), -7, 24.4, 30.5, .2, M.board);
    for (const [x, y] of [[.9, 29.9], [.9, 14.2], [.9, .9], [15.6, 29.9], [15.6, 14.2], [15.6, .9], [23.7, 29.9], [23.7, 14.2], [23.7, 1.4]]) s.ring(bx(x), by(y), TOP, 'z', .2, .45, .06, M.gold, 20);
    const bus = (a, b, n, gap, dir) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap, p = [a[0] + (dir ? o : 0), a[1] + (dir ? 0 : o)], q = [b[0] + (dir ? o : 0), b[1] + (dir ? 0 : o)]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, w = .035; const P = (u, t) => [u[0] - uy * w * t, u[1] + ux * w * t, TOP + .012]; s.quad(P(p, -1), P(q, -1), P(q, 1), P(p, 1), M.dim); } };
    bus([bx(14.2), by(22.5)], [bx(18.2), by(22.5)], 34, .22, 0); bus([bx(11.4), by(20)], [bx(11.4), by(14.8)], 14, .2, 1); bus([bx(9.6), by(20)], [bx(9.6), by(11.4)], 12, .16, 1);
    bus([bx(13.6), by(19.8)], [bx(16.2), by(9.4)], 6, .22, 1); bus([bx(19), by(5.4)], [bx(23), by(5.4)], 8, .3, 0); bus([bx(14.6), by(4.2)], [bx(16.4), by(4.2)], 5, .2, 0); bus([bx(3.6), by(18.6)], [bx(8.6), by(18.6)], 5, .22, 0);
    const R = rng(77), no = [[0, 14, 4.2, 31], [4.2, 16.5, 9.2, 30.5], [8, 18, 15, 31], [17.4, 15.4, 24.4, 30], [5, 10, 14.6, 12], [4.6, 2.8, 14.6, 7.6], [14.4, 2.6, 21.4, 9.6], [7, 12.2, 17, 15], [10, 7, 13, 9.6], [22.6, 4, 24.4, 10], [20, 0, 24.4, 1.8]];
    for (let i = 0; i < 420; i++) { const x = .6 + R() * 23.2, y = .5 + R() * 29.4, k = R(); if (no.some(n => x > n[0] && x < n[2] && y > n[1] && y < n[3])) continue; k < .7 ? s.box(bx(x), by(y), TOP + .05, k < .35 ? .22 : .11, k < .35 ? .11 : .22, .1, k < .2 ? M.tan : M.chip2) : k < .9 ? s.box(bx(x), by(y), TOP + .06, .4 + R() * .4, .4 + R() * .3, .12, M.chip) : s.cyl(bx(x), by(y), TOP + .35, 'z', .3, .7, M.cap, 16, .06); }
    s.text('ATX MAINBOARD', [bx(19), by(12.6), TOP + .02], X, Y, .7, 7, M.board);
  });
  B('socket', s => {
    const [x, y] = CPU; s.box(x, y, TOP + .2, 5, 5.6, .4, M.plastic, .08); s.box(x, y, TOP + .42, 3.9, 3.9, .04, M.gold);
    for (const [a, b, w, h] of [[0, 2.45, 4.9, .55], [0, -2.45, 4.9, .55], [2.2, 0, .5, 4.6], [-2.2, 0, .5, 4.6]]) s.box(x + a, y + b, TOP + .52, w, h, .12, M.steel, .05);
    s.tube([[x + 2.75, y - 2.8, TOP + .3], [x + 2.75, y + 2.4, TOP + .35], [x + 3.1, y + 2.9, TOP + .45]], .09, M.steel, 8, 4);
    for (const a of [-1, 1]) for (const b of [-1, 1]) s.cyl(x + a * 3.7, y + b * 3.7, TOP + .15, 'z', .32, .3, M.steel, 18, .05);
  }, [0, 0, 5]);
  B('dimm', s => { [18.2, 19.2, 20.2, 21.2].forEach((x, i) => { const m = i % 2 ? M.alu2 : M.plastic; s.box(bx(x), by(22.7), TOP + .45, .64, 13.8, .9, m, .08); s.box(bx(x), by(22.7), TOP + .92, .16, 13.2, .04, M.dark); for (const e of [15.5, 29.9]) s.box(bx(x), by(e), TOP + .7, .6, .6, 1.4, M.white, .1); }); }, [5, 0, 7]);
  B('pcie', s => { s.box(bx(9.65), by(10.8), TOP + .55, 8.9, .76, 1.1, M.alu2, .1); s.box(bx(9.65), by(10.8), TOP + 1.11, 8.5, .18, .03, M.dark); s.box(bx(14.4), by(10.8), TOP + .5, .6, .5, 1, M.white, .1); s.box(bx(6.5), by(6.6), TOP + .5, 2.5, .72, 1, M.plastic, .08); s.box(bx(9.65), by(2.2), TOP + .5, 8.9, .72, 1, M.plastic, .08); }, [-5, -4, 9]);
  B('m2slot', s => { s.box(bx(7.6), by(13.6), TOP + .28, .7, 2.2, .55, M.plastic, .05); s.cyl(bx(16.5), by(13.6), TOP + .25, 'z', .35, .5, M.steel, 18, .05); }, [0, 0, 5]);
  B('chipset', s => { s.box(bx(17.9), by(6.1), TOP + .5, 6, 6, 1, M.alu2, .22, 3); for (let i = 0; i < 6; i++) s.box(bx(15.6 + i * .5), by(6.1), TOP + 1.02, .12, 5.2, .05, M.dark); s.box(bx(19.9), by(6.1), TOP + 1.03, .1, 4.6, .05, M.light); s.text('CHIPSET', [bx(19.3), by(6.1), TOP + 1.03], Y, nX, .5, 5, M.alu2); }, [3, -3, 8]);
  B('vrm', s => {
    s.box(bx(6), by(22.6), TOP + 1.3, 2.4, 11.2, 2.6, M.alu2, .25, 3); for (let i = 0; i < 9; i++) s.box(bx(6), by(18 + i * 1.15), TOP + 2.62, 2.1, .3, .12, M.dark); s.box(bx(12), by(29), TOP + 1.2, 8.6, 1.9, 2.4, M.alu2, .25, 3); for (let i = 0; i < 7; i++) s.box(bx(8.7 + i * 1.1), by(29), TOP + 2.42, .3, 1.6, .12, M.dark);
    for (let i = 0; i < 7; i++) s.box(bx(8), by(18.9 + i * 1.2), TOP + .45, .95, .95, .9, M.choke, .12); for (let i = 0; i < 5; i++) s.box(bx(9.6 + i * 1.2), by(27.2), TOP + .45, .95, .95, .9, M.choke, .12);
  }, [-6, 5, 9]);
  B('io', s => {
    s.box(bx(1.8), by(22.4), TOP + 2.3, 3.5, 15.2, 4.6, M.shell, .3, 3); s.box(bx(3.1), by(22.4), TOP + 4.62, .1, 12.6, .05, M.light); s.box(bx(-.05), by(22.4), TOP + 2.3, .12, 15.6, 4.7, M.steel);
    const port = (y, z, h, d, m) => { s.box(bx(-.16), by(y), TOP + z, .2, h, d, M.dark, .04); s.box(bx(-.27), by(y), TOP + z, .06, h * .55, d * .35, m); };
    [27.9, 26.9, 24.9, 23.9].forEach(y => { port(y, 1.4, .62, 1.3, M.blue); port(y, 3.2, .62, 1.3, M.blue); }); port(22, 1.5, .5, .95, M.white); port(20.6, 2, 1.3, 1.6, M.gold); [18.6, 17.4, 16.2].forEach((y, i) => { s.cyl(bx(-.2), by(y), TOP + 1.6, 'x', .34, .2, [M.green, M.blue, paint('#c25a6c')][i], 18); s.cyl(bx(-.32), by(y), TOP + 1.6, 'x', .17, .05, M.dark, 14); });
  }, [-9, 0, 7]);
  B('uefi', s => { s.box(bx(13.7), by(4.3), TOP + .13, .9, .75, .2, M.chip, .03); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) s.box(bx(13.42 + i * .19), by(4.3 + e * .43), TOP + .06, .07, .14, .06, M.steel); }, [-2, -3, 8]);
  B('battery', s => { s.cyl(bx(11.6), by(8.5), TOP + .15, 'z', 1.15, .3, M.plastic, 32, .05); s.cyl(bx(11.6), by(8.5), TOP + .38, 'z', 1, .3, M.steel, 36, .06); s.text('3 V', [bx(11.6), by(8.5), TOP + .55], X, Y, .6, 2.5, M.steel); }, [0, -2, 8]);
  B('atx', s => { s.box(bx(23.6), by(21), TOP + .6, 1, 5.4, 1.2, M.plastic, .06); for (let i = 0; i < 12; i++) for (const e of [-.22, .22]) s.box(bx(23.6 + e), by(18.6 + i * .43), TOP + 1.2, .28, .28, .06, M.dark); }, [8, 0, 6]);
  B('eps', s => { s.box(bx(5.2), by(29.7), TOP + .6, 1.9, 1, 1.2, M.plastic, .06); for (let i = 0; i < 4; i++) for (const e of [-.22, .22]) s.box(bx(4.55 + i * .43), by(29.7 + e), TOP + 1.2, .28, .28, .06, M.dark); }, [-2, 8, 6]);
  B('sata', s => { for (let i = 0; i < 4; i++) { s.box(bx(23.6), by(4.8 + i * 1.3), TOP + .5, 1.5, 1.05, 1, M.plastic, .06); s.box(bx(24.36), by(4.8 + i * 1.3), TOP + .5, .06, .6, .3, M.gold); } }, [8, -3, 6]);
  B('fp', s => { s.box(bx(21.6), by(.8), TOP + .12, 1.4, .56, .22, M.plastic); for (let i = 0; i < 5; i++) for (const e of [-.13, .13]) s.box(bx(21.09 + i * .255), by(.8 + e), TOP + .45, .07, .07, .7, M.gold); }, [5, -7, 7]);

  /* ---------- Processor ---------- */
  const [cx, cy] = CPU, C = (id, draw, move) => add('cpu', id, draw, { move });
  C('pads', s => { for (let i = 0; i < 22; i++) for (let j = 0; j < 22; j++) { const x = cx + (i - 10.5) * .165, y = cy + (j - 10.5) * .165, r = .055; if (i > 7 && i < 14 && j > 7 && j < 14) continue; s.box(x, y, -6.42, r * 2, r * 2, .02, M.gold); } }, [0, 0, -1.7]);
  C('substrate', s => { s.box(cx, cy, -6.34, 4, 4, .12, paint('#1a4236', .1, .6, 0, 5), .02); const R = rng(9); for (let i = 0; i < 46; i++) { const a = R() * 6.28, x = Math.cos(a) * 1.72, y = Math.sin(a) * 1.72; s.box(cx + Math.max(-1.8, Math.min(1.8, x * 1.3)), cy + Math.max(-1.8, Math.min(1.8, y * 1.3)), -6.25, .12, .07, .06, M.tan); } }, [0, 0, 0]);
  C('cores', s => { for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x = cx - .72 + i * .92, y = cy + .84 - j * .56; s.box(x, y, -6.22, .5, .5, .1, M.chip2); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) s.box(x - .17 + a * .113, y - .17 + b * .113, -6.165, .085, .085, .012, (a * 3 + b * 5 + i + j) % 4 ? M.dim : M.light); } }, [0, 0, 2]);
  C('cache', s => { s.box(cx - .26, cy, -6.22, .34, 2.24, .1, paint('#33203c', .2, .35)); for (let i = 0; i < 16; i++) s.box(cx - .26, cy - 1.02 + i * .136, -6.165, .27, .07, .012, paint('#d18cff', 0, .4, .5)); }, [0, 0, 3.4]);
  C('ctrl', s => { s.box(cx + .82, cy, -6.22, .62, 2.24, .1, paint('#16303a', .2, .35)); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) s.box(cx + .68 + j * .28, cy - .93 + i * .31, -6.165, .2, .2, .012, i < 3 ? paint('#ffb55c', 0, .4, .45) : M.dim); }, [2, 0, 2.6]);
  C('lid', s => { s.box(cx, cy, -5.98, 3.5, 3.5, .3, M.alu, .1, 3); s.box(cx, cy, -6.12, 3.8, 3.8, .12, M.alu, .04); s.text('CPU', [cx, cy + .45, -5.822], X, Y, .95, 4, M.alu); s.text('8 CORES  5 GHz', [cx, cy - .55, -5.822], X, Y, .42, 7, M.alu); }, [0, 0, 5.6]);

  /* ---------- Cooler ---------- */
  const K = (id, draw, move) => add('cooler', id, draw, { move });
  K('paste', s => s.box(cx, cy, -5.81, 3.1, 3.1, .04, paint('#8f979d', .2, .75), .01), [0, 0, -4]);
  K('base', s => { s.box(cx, cy, -5.3, 4.2, 4.2, .9, M.copper, .1); s.box(cx, cy, -4.6, 5.4, 3.8, .5, M.alu2, .1); s.box(cx, cy, -4.35, 1, 9.4, .22, M.steel, .06); for (const e of [-1, 1]) { s.cyl(cx, cy + e * 4.3, -4.9, 'z', .28, 1.6, M.steel, 16, .05); s.cyl(cx, cy + e * 4.3, -4.05, 'z', .45, .4, M.alu2, 18, .06); } }, [0, 0, 0]);
  K('pipes', s => { for (let i = 0; i < 5; i++) { const a = cy + (i - 2) * .78, b = cy + (i - 2) * 2.3; s.tube([[cx - 2.4, b, 9.6], [cx - 2.4, b, 2], [cx - 2.4, b, -1.6], [cx - 2.2, (a + b) / 2, -3.6], [cx - 1.2, a, -5.05], [cx + 1.2, a, -5.05], [cx + 2.2, (a + b) / 2, -3.6], [cx + 2.4, b, -1.6], [cx + 2.4, b, 2], [cx + 2.4, b, 9.6]], .3, M.copper, 12, 6); for (const e of [-1, 1]) s.cyl(cx + e * 2.4, b, 9.65, 'z', .3, .2, M.copper, 12, .08); } }, [0, 0, 5]);
  K('fins', s => { for (let i = 0; i < 40; i++) s.box(cx, cy, -1.6 + i * .27, 7, 12, .05, M.fin); s.box(cx, cy, 9.25, 7.1, 12.1, .26, M.coat, .1); s.box(cx - 3, cy, 9.4, .12, 10.4, .05, M.light); s.text('TOWER COOLER', [cx + .4, cy, 9.395], Y, nX, .8, 8, M.coat); }, [0, 0, 17]);
  fan('cooler', 'cfan', cx + 4.95, cy, 3.65, 'x', 12, { move: [9, 0, 17], dir: -1, n: 9 });

  /* ---------- Memory ---------- */
  const stick = (x, id2) => {
    const part = 'ram', y = by(22.7), z = -4.4, I = (id, draw, move) => add(part, id2 || id, draw, { move: id2 ? [-8, 0, 0] : move, twin: !!id2 });
    I('rboard', s => { s.box(x, y, z - .1, .12, 13.3, 3.1, paint('#17382c', .1, .6, 0, 5)); s.text('DDR5', [x + .065, y, z + .9], Y, Z, .5, 3, paint('#17382c', .1, .6)); }, [0, 0, 0]);
    I('contacts', s => { for (let i = 0; i < 74; i++) if (Math.abs(i - 34) > 1) for (const e of [-1, 1]) s.box(x + e * .066, y - 6.4 + i * .173, z - 1.45, .012, .1, .36, M.gold); }, [0, 0, -1.7]);
    I('chips', s => { for (let i = 0; i < 8; i++) for (const e of [-1, 1]) s.box(x + e * .12, y - 5.6 + i * 1.52 + (i > 3 ? .6 : 0), z + .05, .12, 1, 1.15, M.chip, .02); }, [2.6, 0, 0]);
    I('pmic', s => { s.box(x + .11, y + .3, z + .5, .1, .5, .5, M.chip2, .02); s.box(x + .11, y + .3, z - .3, .1, .35, .35, M.choke, .02); }, [4.2, 0, 0]);
    I('spreader', s => { for (const e of [-1, 1]) { s.box(x + e * .3, y, z + .35, .2, 13.4, 3.2, M.alu, .06); for (let i = 0; i < 5; i++) s.box(x + e * .41, y - 4.4 + i * 2.2, z + .35, .04, .16, 2.4, M.alu2); } }, [6.2, 0, 0]);
    I('bar', s => { s.box(x, y, z + 2.2, .74, 13.4, .5, M.light, .16); }, [0, 0, 3]);
  };
  stick(bx(19.2)); stick(bx(21.2), 'stick2');

  /* ---------- NVMe SSD ---------- */
  const sx = bx(12.2), sy = by(13.6), D = (id, draw, move) => add('ssd', id, draw, { move }), sg = paint('#1a2127', .05, .72, 0, 5);
  D('sboard', s => { s.box(sx, sy, -6.36, 8, 2.2, .1, sg); s.ring(sx + 3.98, sy, -6.36, 'z', .16, .32, .12, M.gold, 18); s.cyl(sx + 4.05, sy, -6.24, 'z', .3, .12, M.steel, 16, .03); s.text('NVMe', [sx + 3.15, sy + .6, -6.305], X, Y, .4, 3, sg); }, [0, 0, 0]);
  D('m2edge', s => { for (let i = 0; i < 17; i++) if (i !== 13) s.box(sx - 3.8, sy - .9 + i * .112, -6.3, .4, .07, .02, M.gold); }, [-1.2, 0, 0]);
  D('sctrl', s => { s.box(sx - 2.5, sy, -6.24, 1.35, 1.35, .13, M.chip2, .03); s.text('CTRL', [sx - 2.5, sy, -6.17], X, Y, .42, 3, M.chip2); }, [0, 0, 1.4]);
  D('sdram', s => { s.box(sx - 1.05, sy, -6.25, .85, 1.25, .1, M.chip, .02); }, [0, 0, 2.1]);
  D('nand', s => { for (const e of [.35, 2.15]) { s.box(sx + e, sy, -6.24, 1.5, 1.8, .13, M.chip, .03); s.text('NAND', [sx + e, sy, -6.17], X, Y, .42, 3.4, M.chip); } }, [0, 0, 2.8]);

  /* ---------- Graphics card ---------- */
  const gy = by(10.8), G = (id, draw, move) => add('gpu', id, draw, { move });
  G('gboard', s => { s.box(-8.8, gy, -.5, 24, .16, 10.6, M.board); s.box(bx(9.65), gy, -6.35, 8.5, .16, 1.1, M.board); const R = rng(31); for (let i = 0; i < 90; i++) s.box(-20 + R() * 22, gy - .13, -5 + R() * 9.6, .25, .1, .14, R() < .5 ? M.tan : M.chip2); }, [0, 9, 0]);
  G('gedge', s => { for (let i = 0; i < 44; i++) if (i !== 7) for (const e of [-1, 1]) s.box(bx(5.7) + i * .185, gy + e * .085, -6.55, .12, .012, .55, M.gold); }, [0, 9, -2.4]);
  G('gchip', s => { s.box(-8.5, gy - .16, 0, 4.6, .14, 4.6, paint('#16382e', .1, .4)); s.box(-8.5, gy - .3, 0, 2.7, .14, 2.7, paint('#3a4148', .9, .1)); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) s.box(-9.56 + i * .265, gy - .374, -1.06 + j * .265, .19, .012, .19, (i * 7 + j * 3) % 5 ? M.dim : M.light); }, [0, 6, 0]);
  G('vram', s => { for (const [x, z] of [[-3.7, -1.6], [-3.7, 0], [-3.7, 1.6], [3.7, -1.6], [3.7, 0], [3.7, 1.6], [-1.3, 3.5], [1.3, 3.5]]) s.box(-8.5 + x, gy - .18, z, Math.abs(z) > 3 ? 1.7 : 1.2, .16, Math.abs(z) > 3 ? 1.2 : 1.35, M.chip, .02); }, [0, 7.4, 0]);
  G('gvrm', s => { for (let i = 0; i < 9; i++) { s.box(-2.2, gy - .4, -4.4 + i * 1.05, .9, .6, .85, M.choke, .1); s.cyl(-.9, gy - .4, -4.4 + i * 1.05, 'y', .34, .7, M.cap, 14, .05); s.box(.3, gy - .15, -4.4 + i * 1.05, .7, .14, .6, M.chip); } }, [2.5, 7.4, 0]);
  G('gsink', s => { for (let i = 0; i < 62; i++) s.box(-20 + i * .46, gy - 2.1, .2, .06, 2.8, 11.2, M.fin); s.box(-8.5, gy - .55, 0, 5.2, .36, 5.2, M.copper, .05); for (let i = 0; i < 5; i++) s.tube([[-19.6, gy - 1.5 - i % 2 * .9, -3.6 + i * 1.9], [-12, gy - 1.3, -3 + i * 1.6], [-8.5, gy - .95, -1.8 + i * .95], [-5, gy - 1.3, -3 + i * 1.6], [8.2, gy - 1.5 - i % 2 * .9, -3.6 + i * 1.9]], .3, M.copper, 10, 6); }, [0, -3, 0]);
  G('shroud', s => {
    const y = gy - 4.6; for (const x of [-16.2, -6.1, 4]) s.frame(x, y, .3, 'y', 6.2, 5.05, 4.65, .4, M.shell); s.box(-6.1, gy - 2.5, 6.45, 30.3, 4.4, .4, M.silver, .18, 3); s.box(-6.1, gy - 2.5, -5.85, 30.3, 4.4, .4, M.shell, .18, 3); s.box(9.1, gy - 2.5, .3, .4, 4.4, 12.6, M.silver, .18, 3);
    s.box(-6.1, gy - .42, 6.68, 27, .14, .06, M.light); s.box(-6.1, gy - 1.4, 6.66, 28, .5, .05, M.alu2); s.box(-9.5, gy - 2.7, 6.64, 12.4, 2, .06, M.shell2, .03); s.text('GRAPHICS 16 GB', [-9.5, gy - 2.7, 6.675], X, Y, 1.3, 8.5, M.shell2); for (let i = 0; i < 7; i++) s.box(3 + i * .7, gy - 2.8, 6.66, .28, 1.8, .06, M.dark);
  }, [0, -8, 0]);
  for (const [i, x] of [-16.2, -6.1, 4].entries()) add('gpu', 'gfans', s => { s.cyl(x, gy - 4.2, .3, 'y', 1.6, 1.1, M.plastic, 28, .15); s.cyl(x, gy - 4.77, .3, 'y', 1.1, .05, M.alu2, 28); s.blades(x, gy - 4.2, .3, 'y', 1.5, 4.5, 11, M.blade, { pitch: 1.1, chord: .5, dir: i === 1 ? -1 : 1 }); s.ring(x, gy - 4.2, .3, 'y', 4.42, 4.56, .7, M.blade, 48); }, { move: [0, -13, 0], spin: { axis: 'y', c: [x, gy - 4.2, .3], v: i === 1 ? -5 : 5 } });
  G('backplate', s => { s.box(-6.1, gy + .3, .3, 30.2, .18, 12.6, M.coat, .08); for (let i = 0; i < 9; i++) s.box(4 + i * .5, gy + .4, .3, .2, .03, 8, M.dark); s.box(-14, gy + .4, 4.6, 12, .03, .12, M.light); s.text('PCI EXPRESS X16', [-12, gy + .4, 2.4], X, nZ, 1.4, 9, M.coat); }, [0, 16, 0]);
  G('outputs', s => { s.box(-21.45, gy - 2, .6, .14, 5.7, 12.4, M.steel, .04); for (let i = 0; i < 4; i++) { s.box(-21.56, gy - 1, -3.6 + i * 2.3, .12, .62, 1.65, M.dark, .05); s.box(-21.63, gy - 1, -3.6 + i * 2.3, .04, .24, 1.2, i ? M.white : M.gold); } for (let i = 0; i < 14; i++) s.box(-21.54, gy - 3.4, -4.6 + i * .8, .06, 1.6, .36, M.dark); }, [-7, 0, 0]);
  G('gpower', s => { s.box(1.2, gy - .55, 6.1, 2.1, .95, 1, M.plastic, .06); for (let i = 0; i < 6; i++) for (const e of [-.18, .2]) s.box(.42 + i * .31, gy - .55 + e, 6.61, .2, .22, .05, M.gold); }, [0, 9, 5]);

  /* ---------- Power supply ---------- */
  const px = -13.3, W = (id, draw, move) => add('psu', id, draw, { move });
  W('pshell', s => { s.box(px, 5.9, 7.45, 16, 8.6, .16, M.coat, .05); s.box(px, 5.9, -7.45, 16, 8.6, .16, M.coat, .05); s.box(px, 1.66, 0, 16, .16, 15, M.shell2, .05); s.box(px, 6, 7.55, 11, 5.2, .04, M.alu2); s.text('850 W', [px, 6.9, 7.58], X, Y, 2.1, 5, M.alu2); s.text('12 V   80 PLUS GOLD', [px, 4.7, 7.58], X, Y, .85, 10.4, M.alu2); }, [0, -5, 0]);
  W('inlet', s => { s.box(-21.25, 5.9, 0, .16, 8.6, 15, M.shell2, .04); s.box(-21.38, 4.2, -4.4, .14, 2.5, 3, M.dark, .1); for (const [a, b] of [[0, .45], [-.7, -.3], [.7, -.3]]) s.box(-21.5, 4.2 + b, -4.4 + a, .1, .6, .18, M.gold); s.box(-21.38, 8.2, -4.4, .16, 1.5, 2.4, M.plastic, .08); s.text('I  O', [-21.47, 8.2, -4.4], Z, Y, .8, 2.6, M.plastic); for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) s.box(-21.34, 2.5 + j * .68, -1.6 + i * .8 + j % 2 * .4, .05, .42, .5, M.dark); }, [-6, 0, 0]);
  W('filter', s => { s.lathe(-18.4, 3.6, -3.6, 'y', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2 * Math.PI; return [1.15 - .45 * Math.cos(a) * -1, -.55 * Math.sin(a)]; }), 26, M.copper); s.box(-18.2, 3.4, .2, 1.9, 1.9, 1.1, M.yellow, .1); s.box(-18.2, 3.2, 2.4, 1.6, 1.5, .9, M.blue, .1); }, [-1.5, 1.5, 0]);
  W('caps', s => { for (const z of [2.6, 5.4]) { s.cyl(-14.6, 4.8, z, 'y', 1.25, 4.6, M.cap, 30, .15); s.cyl(-14.6, 7.12, z, 'y', .95, .04, M.steel, 26); s.text('400 V', [-14.6, 5, z + 1.262], X, Y, .55, 3.2, M.cap); } for (let i = 0; i < 6; i++) s.cyl(-7.4, 3.6, -5.6 + i * 1.3, 'y', .45, 2.1, M.cap, 18, .06); }, [0, 4, 3]);
  W('switches', s => { for (const [x, z] of [[-15.6, -1.4], [-9, .6]]) { s.box(x, 4.7, z - (x < -12 ? 2.4 : 0), .3, 4.2, 5.4, M.alu2, .04); for (let i = 0; i < 9; i++) s.box(x + .5, 4.9, z - (x < -12 ? 2.4 : 0) - 2.3 + i * .58, .8, 3.8, .08, M.alu2); } }, [0, 6, -2]);
  W('transformer', s => { s.box(-11.9, 4.2, -1.4, 3.2, 3.2, 3.6, M.yellow, .2); s.box(-11.9, 4.2, -1.4, 3.8, 1.1, 4.2, M.dark, .08); s.box(-11.9, 5.95, -1.4, 3.7, .4, 1.6, M.dark, .06); s.box(-11.9, 2.7, -1.4, 3.7, .4, 1.6, M.dark, .06); }, [0, 3, 0]);
  W('pboard', s => { s.box(px + .2, 2.2, 0, 15, .16, 14, paint('#143326', .1, .5, 0, 3)); }, [0, 0, 0]);
  W('pout', s => { s.box(-5.38, 5.9, 0, .16, 8.6, 15, M.shell2, .04); for (const [y, z, w] of [[8.6, -4.6, 4.4], [8.6, 1, 3.4], [8.6, 5.2, 3], [6.4, -5, 3], [6.4, -.8, 3], [6.4, 3.6, 3], [4.2, -4, 3.4], [4.2, 1.4, 3.4]]) { s.box(-5.24, y, z, .2, 1.3, w, M.dark, .06); for (let i = 0; i < w / .5 - 1; i++) for (const e of [-.26, .26]) s.box(-5.13, y + e, z - w / 2 + .5 + i * .5, .04, .3, .3, M.gold); } }, [5, 0, 0]);
  fan('psu', 'pfan', px, 9.5, 0, 'y', 13.4, { move: [0, 10, 0], lit: false, t: .5, dir: -1, n: 9, pitch: .9, speed: 3 });

  /* ---------- Hard drive ---------- */
  const hx = 10, H = (id, draw, move) => add('hdd', id, draw, { move }), disc = paint('#8f9aa4', 1, .1);
  H('hbody', s => { s.box(hx, 2.75, 0, 14.7, .5, 10.1, M.alu2, .1); for (const e of [-1, 1]) s.box(hx, 3.6, e * 4.9, 14.7, 2, .3, M.alu2, .08); for (const e of [-1, 1]) s.box(hx + e * 7.2, 3.6, 0, .3, 2, 10.1, M.alu2, .08); }, [0, 0, 0]);
  H('hlid', s => { s.box(hx, 4.72, 0, 14.7, .2, 10.1, M.alu, .08); s.box(hx + .3, 4.84, 0, 9.5, .03, 7, M.white); s.text('HARD DRIVE 4 TB', [hx + .3, 4.87, -1.2], X, nZ, 1.2, 7, paint('#3a4046', 0, .6)); s.text('7200 RPM', [hx + .3, 4.87, 1.4], X, nZ, .9, 5, paint('#3a4046', 0, .6)); for (const a of [-1, 1]) for (const b of [-1, 0, 1]) s.cyl(hx + b * 6.9, 4.85, a * 4.6, 'y', .22, .08, M.steel, 14); }, [0, 9, -10]);
  add('hdd', 'platters', s => { for (const y of [3.35, 3.85, 4.35]) s.lathe(hx + 1.9, y, 0, 'y', [[1.2, -.05], [4.6, -.05], [4.6, .05], [1.2, .05]], 72, disc); }, { move: [0, 3, 0], spin: { axis: 'y', c: [hx + 1.9, 3.85, 0], v: 9 } });
  H('spindle', s => { s.cyl(hx + 1.9, 3.8, 0, 'y', 1.25, 1.6, M.steel, 36, .1); for (let i = 0; i < 6; i++) s.cyl(hx + 1.9 + Math.cos(i * 1.047) * .8, 4.62, Math.sin(i * 1.047) * .8, 'y', .13, .06, M.dark, 10); }, [0, 6.2, 0]);
  H('arm', s => { const p = [hx - 5.2, 3.6]; s.cyl(p[0], 3.9, p[1], 'y', .8, 1.5, M.steel, 28, .08); for (const y of [3.6, 4.1, 4.55]) { s.tube([[p[0], y, p[1]], [hx - 2.4, y, 1.7], [hx - .1, y, .5]], .16, M.alu, 8, 4); s.box(hx + .05, y - .06, .42, .3, .08, .22, M.gold); } s.box(p[0] - .6, 4, p[1] - 1.9, 2.4, .9, 1.9, M.dark, .2); s.tube([[p[0] - 1.5, 4, p[1] - 1.2], [p[0] - .6, 4, p[1] - 2.3], [p[0] + .5, 4, p[1] - 1.2]], .2, M.copper, 8, 6); }, [0, 5.4, 0]);
  H('hboard', s => { s.box(hx - 1.6, 2.38, 0, 10, .14, 9, paint('#143326', .1, .5, 0, 3)); s.box(hx - 1.6, 2.26, 0, 1.6, .12, 1.6, M.chip); s.box(hx - 7, 2.7, 2.4, .8, .5, 4.4, M.plastic, .05); }, [0, -3.4, 0]);

  /* ---------- Case fans ---------- */
  for (const y of [8, 20.6, 33.2]) fan('fans', 'intake', 20, y, 0, 'x', 12.2, { dir: -1, move: [7, 0, 0] });
  fan('fans', 'exhaust', -20.4, 37.2, 4.3, 'x', 12, { dir: -1, move: [-7, 0, 0] });

  /* ---------- Cables ---------- */
  const sleeve = paint('#2a2f35', 0, .7), sleeve2 = paint('#59626b', 0, .7), L = (id, draw) => add('cables', id, draw, { move: [0, 0, 0] });
  L('c24', s => { for (let i = 0; i < 8; i++) { const o = (i - 3.5) * .56; s.tube([[-5, 8.6, -4.6 + o * .7], [-1, 8.4, -6 + o * .5], [4.4, 12, -9.4], [6.2 + o * .1, 22, -9.4], [6.4, by(21) + o, -8.4], [6, by(21) + o, -5.6], [4.4, by(21) + o, -4.4], [bx(23.6), by(21) + o, -5.5]], .22, i % 2 ? sleeve : sleeve2, 8, 6); } });
  L('ceps', s => { for (let i = 0; i < 4; i++) { const o = (i - 1.5) * .46; s.tube([[-5, 6.4, -5 + o], [-1, 6, -7], [2, 14, -9.6], [-2, 36, -9.6 + o * .2], [-12, 45, -9.4], [bx(5.2) + o, 45, -7.4], [bx(5.2) + o, 44.6, -5.2], [bx(5.2) + o, by(29.7), -5.4]], .2, i % 2 ? sleeve : sleeve2, 8, 6); } });
  L('cgpu', s => { for (let i = 0; i < 6; i++) { const o = (i - 2.5) * .34; s.tube([[-5, 6.4, 3.6 + o], [-1, 6.2, 5 + o], [6, 9, 8.6], [11.4, 16, 9 + o * .4], [9.6, 22.6, 9.2], [4 + o, 23.8, 9], [1.2 + o, gy - .55, 7.8], [1.2 + o, gy - .55, 6.7]], .19, i % 2 ? sleeve : sleeve2, 8, 6); } });
  L('csata', s => { const b = paint('#1f4f9e', 0, .6); s.tube([[2.4, 2.8, 3.6], [.6, 3.6, 5], [1.6, 9, 5.4], [6.6, 15, 0], [6.6, by(5), -4.6], [bx(24.6), by(4.8), TOP + .5]], .24, b, 8, 7); s.tube([[2.4, 2.8, 1.4], [0, 3.4, 2], [-3, 4, .6], [-5, 4.2, 1.4]], .3, sleeve, 8, 6); });

  /* ---------- Case ---------- */
  const F = (id, draw, move, o) => add('case', id, draw, { move, ...o });
  F('frame', s => {
    s.box(0, .15, 0, 44, .3, 22, M.shell, .08); s.box(-4, 28.7, -7.9, 35.6, 33.4, .16, M.coat); s.box(0, 23, -10.95, 44, 45.8, .16, M.coat, .04);
    const back = (y0, y1, z0, z1) => s.box(-21.9, (y0 + y1) / 2, (z0 + z1) / 2, .16, y1 - y0, z1 - z0, M.shell);
    back(43.4, 46, -11, 11); back(.2, 43.4, -11, -7.6); back(27.7, 31.1, -2.1, 11); back(31.1, 43.4, 10.4, 11); back(31.1, 43.4, -2.1, -1.8); back(10.4, 14.4, -7.6, 11); back(.2, 1.4, -7.6, 11); back(.2, 10.4, 7.7, 11); back(14.4, 27.7, 7, 11); back(27.7, 28.4, -7.6, -2.1);
    s.frame(-21.9, 37.2, 4.3, 'x', 6.2, 6.1, 5.6, .16, M.shell); for (const e of [-1, 1]) s.box(0, 45.8, e * 10.4, 44, .5, 1.2, M.shell, .15); for (const x of [-21.2, 21.2]) s.box(x, 45.8, 0, 1.6, .5, 20, M.shell, .15); s.box(0, 45.75, 0, 41, .1, 19.8, M.mesh);
    for (const [x, z] of [[21.6, 10.5], [21.6, -10.5], [-21.5, 10.6]]) s.box(x, 23, z, .8, 45.6, .8, M.shell, .15); s.box(10, 2.1, 0, 16.6, .12, 11, M.shell2); s.box(18.4, 3.6, 5.3, .3, 3, .3, M.shell); s.box(1.9, 3.6, 5.3, .3, 3, .3, M.shell);
    for (const x of [-18, 18]) for (const z of [-8, 8]) s.cyl(x, -.6, z, 'y', 1.7, 1.2, M.rubber, 28, .2); s.box(6.6, 33.8, -7.8, 1.6, 7, .1, M.rubber, .04); s.box(6.6, 20, -7.8, 1.6, 6, .1, M.rubber, .04);
  }, [0, 0, 0]);
  F('slots', s => { for (let i = 0; i < 7; i++) if (i !== 1 && i !== 2) s.box(-21.85, 26.6 - i * 2.03, .4, .14, 1.8, 12.4, M.steel, .04); }, [-9, 0, 0]);
  F('front', s => { s.box(22.5, 23, 0, .7, 45.8, 21.6, M.shell, .3, 3); s.quad([22.87, 1.5, 9.6], [22.87, 1.5, -9.6], [22.87, 44.5, -9.6], [22.87, 44.5, 9.6], M.mesh, [[0, 0], [19.2, 0], [19.2, 43], [0, 43]]); s.box(22.9, 23, 10.1, .1, 42, .12, M.light); }, [12, 0, 0]);
  F('power', s => { s.cyl(18, 46.1, 7.4, 'y', .95, .34, M.alu, 36, .08); s.ring(18, 46.1, 7.4, 'y', 1, 1.18, .24, M.light, 40); for (const x of [14.6, 12.4]) { s.box(x, 46.06, 7.4, 1.4, .08, .6, M.dark, .03); s.box(x, 46.1, 7.4, 1.1, .04, .2, M.blue); } s.cyl(10.6, 46.08, 7.4, 'y', .3, .08, M.dark, 18); }, [0, 6, 0]);
  F('glass', s => { s.box(0, 23, 11.2, 43.6, 45.2, .4, paint('#9fc4d4', 0, .05), .15); }, [0, 0, 22], { glass: true });
  F('screws', s => { for (const x of [-20.6, 20.6]) for (const y of [1.8, 44.2]) s.cyl(x, y, 11.5, 'z', .62, .4, M.steel, 24, .08); }, [0, 0, 22]);

  /* ---------- Things plugged in from outside (shown only when a signal goes there) ---------- */
  const O = (id, draw) => add('outside', id, draw, { move: [0, 0, 0] });
  O('monitor', s => {
    const c = [-47, 27, 2]; s.box(...c, 38, 22, .9, M.shell, .3, 3); s.box(c[0], c[1], c[2] + .47, 37, 21, .04, paint('#0c2430', 0, .3, .22)); s.box(c[0], 10, 0, 3, 14, .8, M.shell, .2); s.box(c[0], 2.6, 1.5, 14, .5, 9, M.shell, .2);
    const w = (x, y, a, b, m) => s.box(c[0] + x, c[1] + y, c[2] + .52, a, b, .03, m), t = paint('#1d6d8c', 0, .4, .5); w(-6.5, 1.6, 20, 13.6, paint('#123c4e', 0, .4, .4)); w(-6.5, 7.6, 20, 1.2, t); for (let i = 0; i < 6; i++) w(-8 + (i % 2), 5.2 - i * 1.7, 13 - i % 3 * 3, .6, i ? t : M.light); w(11, 3.4, 11, 9.4, paint('#16506a', 0, .4, .45)); for (let i = 0; i < 7; i++) w(7 + i * 1.35, .2 + [1, 2, 1.4, 3, 2.4, 3.6, 4.2][i] / 2, .8, [1, 2, 1.4, 3, 2.4, 3.6, 4.2][i], M.light); w(0, -9.2, 36, 1.2, t);
  });
  O('keys', s => { s.box(-47, 1, 16, 30, .9, 10, M.shell, .3, 3); for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) s.box(-60.2 + k * 2.2 + r * .1, 1.65, 12.6 + r * 2.1, 1.8, .5, 1.7, M.plastic, .12); s.box(-47, 1.65, 20.3, 12, .4, .8, M.plastic, .1); s.box(-28, 1.4, 16.4, 5, 2.2, 8.4, M.shell, 1, 4); s.box(-28, 2.55, 13.8, .5, .2, 1.4, M.light, .08); });
  return list;
}
const AX = { x: X, y: Y, z: Z }, PERP = { x: [Y, Z], y: [Z, X], z: [X, Y] };

/* ---------- Routes for data, power, heat and air ---------- */
const zt = TOP + .35, fan5 = (n, f) => Array.from({ length: n }, (_, i) => f(i - (n - 1) / 2, i));
const chip = [bx(17.9), by(6.1)], uefi = [bx(13.7), by(4.3)];
export const routes = {
  ramcpu: { type: 'data', lines: fan5(6, o => [[bx(19.2), CPU[1] + o * 1.6, zt], [bx(16.2), CPU[1] + o * 1.2, zt], [CPU[0] + 1.4, CPU[1] + o * .5, zt + .5]]) },
  cpuram: { type: 'data', lines: fan5(6, o => [[CPU[0] + 1.4, CPU[1] + o * .5, zt + .5], [bx(16.2), CPU[1] + o * 1.2, zt], [bx(19.2), CPU[1] + o * 1.6, zt]]) },
  ssdcpu: { type: 'data', lines: fan5(4, o => [[bx(9.6) + o * .5, by(13.8), zt + .3], [bx(11) + o * .4, by(17), zt], [CPU[0] + o * .5, CPU[1] - 1.6, zt + .5]]) },
  cpussd: { type: 'data', lines: fan5(4, o => [[CPU[0] + o * .5, CPU[1] - 1.6, zt + .5], [bx(11) + o * .4, by(17), zt], [bx(9.6) + o * .5, by(13.8), zt + .3]]) },
  cpugpu: { type: 'data', lines: fan5(5, o => [[CPU[0] - .4 + o * .4, CPU[1] - 1.6, zt + .5], [bx(9.4) + o * .4, by(17), zt], [bx(9.4) + o * .5, by(11.2), zt + .3], [bx(9.8) + o * .5, by(10.75), -4], [-8.5 + o * .4, by(10.6), 0]]) },
  gpucpu: { type: 'data', lines: fan5(3, o => [[-8.5 + o * .4, by(10.6), 0], [bx(9.8) + o * .5, by(10.75), -4], [bx(9.4) + o * .5, by(11.2), zt + .3], [bx(9.4) + o * .4, by(17), zt], [CPU[0] - .4 + o * .4, CPU[1] - 1.6, zt + .5]]) },
  vram: { type: 'data', lines: [[-3.7, -1.6], [-3.7, 0], [-3.7, 1.6], [3.7, -1.6], [3.7, 0], [3.7, 1.6], [-1.3, 3.5], [1.3, 3.5]].map(([x, z], i) => { const a = [-8.5 + x, by(10.5), z], b = [-8.5, by(10.4), 0]; return i % 2 ? [a, b] : [b, a]; }) },
  screen: { type: 'data', lines: fan5(2, o => [[-8.5, by(10.4), 0], [-15, by(10.2), 1 + o], [-21.5, by(9.8), 1 + o], [-26, 20, 0], [-34, 18, -3], [-46, 22, -1], [-47 + o * 4, 27, 1.4]]) },
  usbin: { type: 'signal', lines: [[[-32, 2, 13], [-29, 6, 4], [-25, 30, -3], [-20.8, by(24.4), TOP + 2.3], [bx(3.8), by(20), zt], [bx(5), by(9), zt], [bx(13), by(9.4), zt], [chip[0] - 2, chip[1] + 1, zt + .6]]] },
  chipcpu: { type: 'data', lines: fan5(3, o => [[chip[0] + o * .5, chip[1] + 2.6, zt + .6], [bx(16.4) + o * .4, by(12), zt], [bx(14) + o * .4, by(19.6), zt], [CPU[0] + 1.2 + o * .3, CPU[1] - 1.4, zt + .5]]) },
  cpuchip: { type: 'data', lines: fan5(3, o => [[CPU[0] + 1.2 + o * .3, CPU[1] - 1.4, zt + .5], [bx(14) + o * .4, by(19.6), zt], [bx(16.4) + o * .4, by(12), zt], [chip[0] + o * .5, chip[1] + 2.6, zt + .6]]) },
  uefi: { type: 'data', lines: fan5(2, o => [[uefi[0], uefi[1] + o * .3, zt], [bx(14.8), uefi[1] + o * .4, zt], [chip[0] - 2.4, uefi[1] + .4 + o * .5, zt + .5]]) },
  chiphdd: { type: 'data', lines: [[[chip[0] + 2.6, chip[1] - .4, zt + .6], [bx(23.8), by(4.8), zt + .4], [6.6, by(5), -4.6], [6.6, 15, 0], [1.6, 9, 5.4], [.6, 3.6, 5], [2.6, 2.9, 3.4], [6, 3.8, 1.5]]] },
  button: { type: 'signal', lines: [[[18, 46.4, 7.4], [18, 44.6, 6], [16, 43, -9.2], [10, 26, -9.2], [6.4, 15.5, -8.6], [3.2, 14.3, -6], [bx(21.6), by(.8), zt + .4]], [[bx(21.4), by(1.2), zt], [bx(20.4), by(2.4), zt], [chip[0] + 1.5, chip[1] - 1.6, zt + .6]]] },
  pson: { type: 'signal', lines: [[[chip[0] + 2, chip[1] + 2.4, zt + .5], [bx(21.8), by(13), zt], [bx(23.4), by(18.6), zt + .5]], [[bx(23.6), by(19), -5.4], [6, 34, -5.6], [6.3, 22, -9.4], [4.4, 12, -9.4], [-1, 8.4, -6], [-5, 8.6, -4.6]]] },
  wall: { type: 'power', lines: [[[-46, .4, -8], [-34, .6, -7], [-25, 3, -5], [-21, 4.2, -4.4], [-17, 4, -3.4], [-12, 4.6, -1.4]]] },
  p24: { type: 'power', lines: fan5(3, o => [[-9, 6, -3], [-5, 8.6, -4.6 + o], [-1, 8.4, -6 + o * .5], [4.4, 12, -9.3], [6.2, 22, -9.3], [6.4, by(21) + o * 1.4, -8.4], [6, by(21) + o * 1.4, -5.5], [bx(23.6), by(21) + o * 1.4, -5.3]]) },
  peps: { type: 'power', lines: fan5(2, o => [[-9, 6, -3], [-5, 6.4, -5 + o], [-1, 6, -7], [2, 14, -9.5], [-2, 36, -9.5], [-12, 45, -9.3], [bx(5.2) + o * .6, 45, -7.4], [bx(5.2) + o * .6, 44.6, -5.1], [bx(5.2) + o * .6, by(29.6), -5.2]]) },
  vrm: { type: 'power', lines: fan5(6, (o, i) => [[bx(5.2), by(29.4), zt + .4], [bx(6), by(26) + o * .9, zt + .6], [bx(8), CPU[1] + o * 1.2, zt + .6], [CPU[0] - 1.2, CPU[1] + o * .45, zt + .6]]) },
  pgpu: { type: 'power', lines: fan5(3, o => [[-9, 6, 2], [-5, 6.4, 3.6 + o * .5], [-1, 6.2, 5 + o * .5], [6, 9, 8.6], [11.4, 16, 9 + o * .3], [9.6, 22.6, 9.2], [4 + o * .5, 23.8, 9], [1.2 + o * .5, by(10.25), 7.4], [-1.6, by(10.4), 2 + o], [-6.6, by(10.4), o]]) },
  psata: { type: 'power', lines: [[[-9, 5, 1], [-5, 4.2, 1.4], [-3, 4, .6], [0, 3.4, 2], [2.6, 2.8, 1.4], [8, 3.4, 0]]] },
  heat: { type: 'heat', lines: fan5(5, o => [[CPU[0], CPU[1] + o * .3, -6], [CPU[0] - 1.2, CPU[1] + o * .78, -5], [CPU[0] - 2.2, CPU[1] + o * 1.5, -3.6], [CPU[0] - 2.4, CPU[1] + o * 2.3, -1.6], [CPU[0] - 2.4, CPU[1] + o * 2.3, 9]]).concat(fan5(5, o => [[CPU[0], CPU[1] + o * .3, -6], [CPU[0] + 1.2, CPU[1] + o * .78, -5], [CPU[0] + 2.2, CPU[1] + o * 1.5, -3.6], [CPU[0] + 2.4, CPU[1] + o * 2.3, -1.6], [CPU[0] + 2.4, CPU[1] + o * 2.3, 9]])) },
  gheat: { type: 'heat', lines: fan5(6, (o, i) => [[-8.5, by(10.3), o * .4], [-8.5 + (i % 2 ? 5 : -5), by(9.6), o * 1.4], [-8.5 + (i % 2 ? 13 : -9), by(9.2), o * 1.8]]) },
  air: { type: 'air', lines: [[33.2, -3.4], [36, .5], [38.6, 4.6], [33.4, 6.4], [30.6, 2]].map(([y, z], i) => [[40, y - 1, z], [24, y, z], [12, 35.7 + (i - 2) * 2, 3.6 + z * .5], [-4, 35.7 + (i - 2) * 2.1, 3.6 + (z - 1.6) * .8], [-13.4, 36 + (i - 2) * 2, 3.8 + (z - 1.6) * .7], [-24, 37.4 + (i - 2) * 1.8, 4.3 + (z - 1.6) * .6], [-38, 41 + (i - 2) * 3.2, 5 + (z - 1.6) * 1.6]]) },
  gair: { type: 'air', lines: [-16.2, -6.1, 4].flatMap((x, i) => [-2.4, 3].map(z => [[40, 16 - i * 2, z * 1.6], [24, 14 - i, z * 1.5], [14 - i, 12.6 - i * .4, z * 1.4], [x + 3, 12.4, z], [x + 1.6, 17, z], [x + 1.6, 22, z * 1.3], [x - 1, 24, z * 3.4], [x - 5, 30, z * 3.6 + 1]])) }
};
