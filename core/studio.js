// WebGL engine for detailed machines: metal, plastic and glass with real shadows, x-ray ghosts,
// glowing flow lines and bloom. Pieces are built with Shape, drawn with Studio.
import { mat } from './blocks.js';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const glowColor = h => hex(h).map(v => Math.pow(v / 255, 2.2));
// A material: color, how metallic, how rough, how much it shines by itself, and a surface kind.
// Kinds: 0 plain, 1 printed text, 2 fine mesh, 3 circuit board, 4 brushed metal, 5 fine circuit board, 6 letters only, without a background.
export const paint = (color, metal = 0, rough = .5, glow = 0, kind = 0) => ({ c: hex(color), metal, rough, glow, kind });
const AXES = { x: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], y: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], z: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => a.map((v, i) => v - b[i]);

/* ---------- Building shapes ---------- */
export const words = []; // every text printed on a part, drawn into one sheet
const ROWS = 48;         // lines on that sheet, two texts to a line
export class Shape {
  constructor() { this.p = []; this.a = []; this.i = []; this.lo = [1e9, 1e9, 1e9]; this.hi = [-1e9, -1e9, -1e9]; }
  get count() { return this.p.length / 8; }
  put(p, n, m, u = 0, v = 0) {
    this.p.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v);
    this.a.push(m.c[0], m.c[1], m.c[2], Math.min(255, m.glow * 255), m.metal * 255, m.rough * 255, m.kind * 30, 0);
    for (let k = 0; k < 3; k++) { if (p[k] < this.lo[k]) this.lo[k] = p[k]; if (p[k] > this.hi[k]) this.hi[k] = p[k]; }
    return this.count - 1;
  }
  quad(a, b, c, d, m, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const n = norm(cross(sub(b, a), sub(d, a))), k = [a, b, c, d].map((p, i) => this.put(p, n, m, ...uv[i]));
    this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); return this;
  }
  // Box from its centre. r rounds the edges.
  box(x, y, z, w, h, d, m, r = 0, seg = 2) {
    const H = [w / 2, h / 2, d / 2], C = [x, y, z]; r = Math.min(r, ...H.map(v => v * .98));
    for (const [U, V] of [[[1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, 0, 1]]]) {
      const O = cross(U, V), half = a => a.reduce((s, v, i) => s + Math.abs(v) * H[i], 0), hu = half(U), hv = half(V), ho = half(O);
      const ticks = l => { if (!r) return [-l, l]; const t = []; for (let i = 0; i <= seg; i++) t.push(-l + r * i / seg); return [...t, ...t.map(v => -v).reverse()]; };
      const us = ticks(hu), vs = ticks(hv), base = this.count;
      for (const b of vs) for (const a of us) {
        const p = [0, 1, 2].map(i => U[i] * a + V[i] * b + O[i] * ho); let n = O, q = p;
        if (r) { const core = p.map((v, i) => Math.max(r - H[i], Math.min(H[i] - r, v))); n = norm(sub(p, core)); q = core.map((v, i) => v + n[i] * r); }
        this.put(q.map((v, i) => v + C[i]), n, m, a, b);
      }
      const k = us.length;
      for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < k - 1; i++) { const a = base + j * k + i; this.i.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
    }
    return this;
  }
  // Spin a profile [[radius, along], ...] around an axis. Good for pipes, caps, rings and discs.
  lathe(x, y, z, axis, prof, seg, m) {
    const [e1, e2, up] = AXES[axis], C = [x, y, z];
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, t0] = prof[k], [r1, t1] = prof[k + 1], l = Math.hypot(t1 - t0, r1 - r0) || 1, nr = (t1 - t0) / l, nt = (r0 - r1) / l, base = this.count;
      for (const [r, t] of [[r0, t0], [r1, t1]]) for (let j = 0; j <= seg; j++) {
        const a = j / seg * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), rad = e1.map((v, i) => v * c + e2[i] * s);
        this.put(C.map((v, i) => v + rad[i] * r + up[i] * t), rad.map((v, i) => v * nr + up[i] * nt), m, r * c, r * s);
      }
      for (let j = 0; j < seg; j++) { const a = base + j, b = a + seg + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    return this;
  }
  cyl(x, y, z, axis, r, len, m, seg = 20, b = 0) { const h = len / 2; return this.lathe(x, y, z, axis, b ? [[0, -h], [r - b, -h], [r, -h + b], [r, h - b], [r - b, h], [0, h]] : [[0, -h], [r, -h], [r, h], [0, h]], seg, m); }
  ring(x, y, z, axis, r0, r1, len, m, seg = 40) { const h = len / 2; return this.lathe(x, y, z, axis, [[r0, -h], [r1, -h], [r1, h], [r0, h], [r0, -h]], seg, m); }
  // A smooth tube through points.
  tube(points, r, m, seg = 8, fine = 8) {
    const P = curve(points, fine), base = this.count; let nrm = null;
    P.forEach((p, k) => {
      const T = norm(sub(P[Math.min(k + 1, P.length - 1)], P[Math.max(k - 1, 0)]));
      nrm = nrm ? norm(sub(nrm, T.map(v => v * (nrm[0] * T[0] + nrm[1] * T[1] + nrm[2] * T[2])))) : norm(cross(T, Math.abs(T[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
      const b = cross(T, nrm);
      for (let j = 0; j <= seg; j++) { const a = j / seg * 2 * Math.PI, d = nrm.map((v, i) => v * Math.cos(a) + b[i] * Math.sin(a)); this.put(p.map((v, i) => v + d[i] * r), d, m, j / seg, k); }
    });
    for (let k = 0; k < P.length - 1; k++) for (let j = 0; j < seg; j++) { const a = base + k * (seg + 1) + j, b = a + seg + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
    return this;
  }
  // Curved fan blades around an axis.
  blades(x, y, z, axis, r0, r1, n, m, { chord = .62, pitch = 1.3, sweep = .55, dir = 1 } = {}) {
    const [e1, e2, up] = AXES[axis], C = [x, y, z], A = 6, B = 4;
    for (let k = 0; k < n; k++) for (const side of [1, -1]) {
      const at = (i, j) => {
        const u = i / A, v = j / B - .5, r = r0 + (r1 - r0) * u, a = k / n * 2 * Math.PI + dir * (sweep * u * u + v * chord * (1 + .25 * u)), h = v * pitch * (1 - .35 * u) + .12 * Math.cos(v * 3);
        return C.map((c, q) => c + (e1[q] * Math.cos(a) + e2[q] * Math.sin(a)) * r + up[q] * h);
      };
      const base = this.count;
      for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
        const du = sub(at(i + .5, j), at(i - .5, j)), dv = sub(at(i, j + .5), at(i, j - .5)); let nn = norm(cross(du, dv)); if (side < 0) nn = nn.map(q => -q);
        this.put(at(i, j).map((q, w) => q + nn[w] * .03), nn, m);
      }
      for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = base + i * (B + 1) + j, b = a + B + 1; side > 0 ? this.i.push(a, b, a + 1, b, b + 1, a + 1) : this.i.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    return this;
  }
  // A square plate with a round hole, such as a fan frame.
  frame(x, y, z, axis, hw, hh, r, t, m, seg = 48) {
    const [e1, e2, up] = AXES[axis], C = [x, y, z], pt = (a, b, h) => C.map((c, i) => c + e1[i] * a + e2[i] * b + up[i] * h);
    for (const s of [1, -1]) {
      const base = this.count, n = up.map(v => v * s);
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a), k = Math.min(hw / (Math.abs(c) || 1e-9), hh / (Math.abs(d) || 1e-9));
        this.put(pt(c * r, d * r, s * t / 2), n, m, c * r, d * r); this.put(pt(c * k, d * k, s * t / 2), n, m, c * k, d * k);
      }
      for (let j = 0; j < seg; j++) { const a = base + j * 2; s > 0 ? this.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : this.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    this.lathe(x, y, z, axis, [[r, t / 2], [r, -t / 2]], seg, m);
    const k = [[hw, -hh], [hw, hh], [-hw, hh], [-hw, -hh]];
    k.forEach((a, i) => { const b = k[(i + 1) % 4]; this.quad(pt(...a, -t / 2), pt(...b, -t / 2), pt(...b, t / 2), pt(...a, t / 2), m); });
    return this;
  }
  // One flat triangle, for cut-metal and crystal looks.
  tri(a, b, c, m) { const q = cross(sub(b, a), sub(c, a)); if (Math.hypot(...q) < 1e-7) return this; const n = norm(q); this.i.push(this.put(a, n, m), this.put(b, n, m), this.put(c, n, m)); return this; }
  // Skin stretched over a row of rings. Rings run counter-clockwise seen from the front. mat may be a function of (row, column).
  loft(rings, m, caps = true) {
    const n = rings[0].length, pick = typeof m === 'function' ? m : () => m, mid = r => [0, 1, 2].map(i => r.reduce((s, p) => s + p[i], 0) / n);
    for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < n; j++) { const a = rings[k][j], b = rings[k][(j + 1) % n], c = rings[k + 1][(j + 1) % n], d = rings[k + 1][j], w = pick(k, j); if ((j + k) % 2) { this.tri(a, b, d, w); this.tri(b, c, d, w); } else { this.tri(a, b, c, w); this.tri(a, c, d, w); } }
    if (caps) { const f = rings.at(-1), b = rings[0], cf = mid(f), cb = mid(b); for (let j = 0; j < n; j++) { this.tri(cf, f[j], f[(j + 1) % n], pick(rings.length - 2, j)); this.tri(cb, b[(j + 1) % n], b[j], pick(0, j)); } }
    return this;
  }
  // A curved spike that gets thinner: horns, claws, teeth.
  horn(points, r0, r1, m, seg = 6, fine = 4, bend = .8) {
    const P = points.length > 2 ? curve(points, fine) : points; let nrm = null;
    return this.loft(P.map((p, k) => {
      const T = norm(sub(P[Math.min(k + 1, P.length - 1)], P[Math.max(k - 1, 0)])); nrm = nrm ? norm(sub(nrm, T.map(v => v * (nrm[0] * T[0] + nrm[1] * T[1] + nrm[2] * T[2])))) : norm(cross(T, Math.abs(T[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
      const b = cross(T, nrm), r = r0 + (r1 - r0) * Math.pow(k / (P.length - 1), bend); return Array.from({ length: seg }, (_, j) => { const a = j / seg * 2 * Math.PI; return p.map((v, i) => v + (nrm[i] * Math.cos(a) + b[i] * Math.sin(a)) * r); });
    }), m);
  }
  // Add another shape, moved by a matrix.
  merge(o, m) {
    const base = this.count, d = (x, y, z, w) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i] * w);
    for (let i = 0; i < o.count; i++) { const k = i * 8, p = d(o.p[k], o.p[k + 1], o.p[k + 2], 1), n = norm(d(o.p[k + 3], o.p[k + 4], o.p[k + 5], 0)); this.p.push(...p, ...n, o.p[k + 6], o.p[k + 7]); for (let q = 0; q < 3; q++) { this.lo[q] = Math.min(this.lo[q], p[q]); this.hi[q] = Math.max(this.hi[q], p[q]); } }
    for (const v of o.a) this.a.push(v); for (const v of o.i) this.i.push(v + base); return this;
  }
  // Printed text: centre, right direction, up direction, height, and how many heights wide.
  text(t, c, U, V, h, wide, m) {
    let k = words.findIndex(w => w.t === t && w.wide === wide); if (k < 0) { k = words.length; words.push({ t, wide }); }
    const x0 = k % 2 * .5, y0 = Math.floor(k / 2) / ROWS, uw = Math.min(wide / 10.667, 1) * .5, w = h * wide / 2, u0 = x0 + .25 - uw / 2, u1 = u0 + uw, v0 = y0, v1 = y0 + 1 / ROWS;
    const at = (a, b) => c.map((v, i) => v + U[i] * a + V[i] * b);
    return this.quad(at(-w, -h / 2), at(w, -h / 2), at(w, h / 2), at(-w, h / 2), { ...m, kind: m.kind === 6 ? 6 : 1 }, [[u0, v1], [u1, v1], [u1, v0], [u0, v0]]);
  }
  // One small label out of a set of eight, such as a key legend. It is 1.5 heights wide.
  glyph(set, i, c, U, V, h, m) {
    const t = set.join('|'); let k = words.findIndex(w => w.t === t); if (k < 0) { k = words.length; words.push({ t, wide: 12, cells: set }); }
    const u0 = k % 2 * .5 + i / 16, v0 = Math.floor(k / 2) / ROWS, u1 = u0 + 1 / 16, v1 = v0 + 1 / ROWS, at = (a, b) => c.map((v, q) => v + U[q] * a + V[q] * b), w = h * .75;
    return this.quad(at(-w, -h / 2), at(w, -h / 2), at(w, h / 2), at(-w, h / 2), { ...m, kind: 1 }, [[u0, v1], [u1, v1], [u1, v0], [u0, v0]]);
  }
}
export function curve(points, fine = 8) {
  if (points.length < 3) return points;
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(i - 1, 0)], b = points[i], c = points[i + 1], d = points[Math.min(i + 2, points.length - 1)];
    for (let k = 0; k < fine; k++) { const t = k / fine, t2 = t * t, t3 = t2 * t; out.push(b.map((v, q) => .5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t2 + (3 * v - a[q] - 3 * c[q] + d[q]) * t3))); }
  }
  out.push(points.at(-1)); return out;
}
// Turn (degrees), scale and move about a pivot.
export function pose(t, [rx, ry, rz], s, c) {
  const [a, b, g] = [rx, ry, rz].map(v => v * Math.PI / 180), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const R = [cg * cb, sg * cb, -sb, cg * sb * sa - sg * ca, sg * sb * sa + cg * ca, cb * sa, cg * sb * ca + sg * sa, sg * sb * ca - cg * sa, cb * ca].map(v => v * s);
  return new Float32Array([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, ...[0, 1, 2].map(i => t[i] - R[i] * c[0] - R[3 + i] * c[1] - R[6 + i] * c[2]), 1]);
}

/* ---------- Shaders ---------- */
const VERT = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec2 aUv; layout(location=3) in vec4 aCol; layout(location=4) in vec4 aMat;
uniform mat4 uVP, uM, uLight; out vec3 vN, vP; out vec2 vUv; out vec4 vCol, vMat, vS;
void main(){ vec4 p = uM * vec4(aPos, 1.); vP = p.xyz; vN = mat3(uM) * aNor; vUv = aUv; vCol = aCol; vMat = aMat; vS = uLight * vec4(p.xyz + normalize(vN) * .12, 1.); gl_Position = uVP * p; }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2DShadow; out vec4 o;
float noise(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 film(vec3 c){ c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.); return pow(c, vec3(1. / 2.2)); }
uniform sampler2DShadow uShadow;
float shade(vec4 s){ vec3 q = s.xyz * .5 + .5; if (any(lessThan(q, vec3(0.))) || any(greaterThan(q, vec3(1.)))) return 1.; float a = 0.;
  for (int i = 0; i < 6; i++) { float t = float(i) * 2.4 + noise(gl_FragCoord.xy) * 6.28; a += texture(uShadow, vec3(q.xy + vec2(cos(t), sin(t)) * (.35 + float(i) * .3) / 1024., q.z - .0012)); } return a / 6.; }`;
const FRAG = HEAD + `
in vec3 vN, vP; in vec2 vUv; in vec4 vCol, vMat, vS;
uniform vec3 uEye, uSun, uLit; uniform mat3 uSpin; uniform float uSolid, uDim, uCase, uGlow, uScan, uLamp; uniform sampler2D uText;
vec3 room(vec3 r, float k){ // a dark studio with softboxes, seen in reflections
  float w = mix(.02, .4, k); vec3 c = mix(vec3(.05, .058, .068), vec3(.40, .44, .49), smoothstep(-.8, .9, r.y)) + vec3(.10, .11, .125) * smoothstep(.1, 1., r.z);
  c += vec3(3.2, 3.3, 3.5) * smoothstep(.84 - w, .84 + w, dot(r, normalize(vec3(-.35, .86, .38)))) * mix(1., .5, k);
  float a = atan(r.x, r.z); c += vec3(1.5, 1.8, 2.1) * (1. - smoothstep(.1, .1 + w * 2., abs(a - 1.15))) * smoothstep(-.5, .1, r.y) * mix(1., .45, k);
  c += vec3(.5, .85, 1.1) * (1. - smoothstep(.12, .12 + w * 2., abs(a + 2.3))) * mix(1., .5, k);
  return c; }
void main(){
  if (uSolid < .999 && noise(gl_FragCoord.xy) > uSolid) discard;
  float edge = 0.;
  if (uScan < 90.) { float h = vP.y + (noise(gl_FragCoord.xy) - .5) * 1.6; if (h > uScan) discard; edge = smoothstep(1.6, 0., uScan - h); }
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(uEye - vP);
  vec3 base = pow(vCol.rgb, vec3(2.2)); float metal = vMat.x, rough = clamp(vMat.y, .06, 1.), glow = vCol.a; int kind = int(vMat.z * 255. / 30. + .5);
  if (kind == 1) { float ink = texture(uText, vUv).r; base = mix(base, vec3(.86, .9, .93), ink); glow *= ink; metal *= 1. - ink; }
  else if (kind == 6) { if (texture(uText, vUv).r < .25 + noise(gl_FragCoord.xy) * .5) discard; }
  else if (kind == 2) { vec2 g = vUv / .62; g.x += step(.5, fract(g.y * .5)) * .5; float d = length(fract(g) - .5), f = fwidth(d); base *= mix(.12, 1., mix(smoothstep(.28 - f, .28 + f, d), .6, clamp(f * 1.6, 0., 1.))); }
  else if (kind == 3 || kind == 5) { vec2 g = vUv * (kind == 3 ? 1.7 : 6.); vec2 q = abs(fract(g + sin(floor(g.yx) * 7.3)) - .5); float f = fwidth(g.x), l = (1. - smoothstep(.02, .05 + f, min(q.x, q.y))) * step(.45, fract(sin(dot(floor(g), vec2(12.9, 78.2))) * 4375.5)); base *= 1. + l * 1.3 * clamp(1. - f * 3., 0., 1.); }
  else if (kind == 4) rough = clamp(rough + (fract(sin(floor(vUv.y * 60.) * 91.7) * 437.5) - .5) * .22 * clamp(1. - fwidth(vUv.y) * 30., 0., 1.), .08, 1.);
  float nv = max(dot(n, v), 1e-3), nl = max(dot(n, uSun), 0.), sh = nl > 0. ? shade(vS) : 0.;
  vec3 h = normalize(v + uSun); float nh = max(dot(n, h), 0.), a2 = rough * rough * rough * rough, dd = nh * nh * (a2 - 1.) + 1.;
  vec3 f0 = mix(vec3(.04), base, metal), F = f0 + (1. - f0) * pow(1. - max(dot(h, v), 0.), 5.);
  float D = a2 / (3.1416 * dd * dd), G = .25 / mix(nl * nv, 1., .35 + rough * .3);
  vec3 key = vec3(5.0, 4.9, 4.7) * nl * sh, c = (base * (1. - metal) * .3183 + F * min(D * G, 9.)) * key;
  // Inside the closed case there is less daylight, and a cool lamp at the top.
  float deep = uCase * step(abs(vP.x), 22.) * step(abs(vP.y - 23.), 23.) * step(abs(vP.z), 11.), ao = mix(1., mix(.62, 1., smoothstep(-9., 9., vP.z)), deep);
  vec3 lp = vec3(3., 42., 8.) - vP; float ld = dot(lp, lp); vec3 ln = lp / sqrt(ld); float lamp = max(dot(n, ln), 0.) * 260. / (ld + 90.) * deep * uLamp;
  c += base * (1. - metal * .7) * vec3(.62, .86, 1.) * lamp + f0 * pow(max(dot(n, normalize(v + ln)), 0.), 40.) * lamp;
  vec3 sn = uSpin * n; c += base * (1. - metal) * mix(vec3(.24, .26, .29), vec3(.62, .66, .72), sn.y * .5 + .5) * ao + base * (1. - metal) * vec3(.34, .38, .43) * max(dot(sn, normalize(vec3(.55, .1, .8))), 0.) * ao;
  vec4 r4 = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a4 = min(r4.x * r4.x, exp2(-9.28 * nv)) * r4.x + r4.y;
  c += room(uSpin * reflect(-v, n), rough) * (f0 * (-1.04 * a4 + r4.z) + (1.04 * a4 + r4.w)) * ao;
  float rim = pow(1. - nv, 2.5); c += uLit * (.06 + rim * 1.2);
  c = mix(c, vec3(dot(c, vec3(.3, .6, .1))) * .22, uDim);
  c += base * glow * 1.5 * uGlow * (1. - uDim * .7) + vec3(.35, .85, 1.) * edge * 2.;
  o = vec4(film(c), clamp(glow * .55 * uGlow * (1. - uDim * .7) + edge * .8 + dot(uLit, vec3(.25)) * rim, 0., 1.));
}`;
const GHOST = HEAD + `
in vec3 vN, vP; in vec2 vUv; in vec4 vCol, vMat, vS; uniform vec3 uEye, uTone; uniform float uGhost, uTime;
void main(){ vec3 n = normalize(vN), v = normalize(uEye - vP); float f = 1. - abs(dot(n, v)), g = pow(f, 2.4) * .55 + .012 + vCol.a * .22;
  g *= .82 + .18 * sin(vP.y * 5. - uTime * 3.); g *= uGhost; o = vec4(uTone * g, g * .22); }`;
const GLASS = HEAD + `
in vec3 vN, vP; in vec2 vUv; in vec4 vCol, vMat, vS; uniform vec3 uEye; uniform mat3 uSpin; uniform float uGhost;
void main(){ vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.) n = -n; vec3 r = uSpin * reflect(-v, n); float f = .04 + .96 * pow(1. - max(dot(n, v), 0.), 5.);
  float box = smoothstep(.8, .9, dot(r, normalize(vec3(-.35, .86, .38)))), a = atan(r.x, r.z), strip = 1. - smoothstep(.1, .2, abs(a - 1.15));
  vec3 c = vec3(.75, .88, .95) * (.12 + box * 2.5 + strip * 1.6) * f * 3.; float al = clamp(.10 + f * .8 + box * .2, 0., .85) * uGhost; o = vec4(film(c + vec3(.01, .014, .018)), al); }`;
const DEPTH_F = `#version 300 es
precision highp float; in vec4 vCol; uniform vec3 uId; out vec4 o; void main(){ o = vec4(uId, 1.); }`;
const FULL_V = `#version 300 es
out vec2 q; void main(){ q = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.); gl_Position = vec4(q * 2. - 1., 1., 1.); }`;
const SKY = HEAD + `
in vec2 q; uniform vec2 uRes; uniform vec3 uHaze;
void main(){ vec2 p = q - vec2(.5, .56); p.x *= min(uRes.x / uRes.y, 1.7); vec3 c = mix(vec3(.044, .052, .062) + uHaze * .042, vec3(.006, .0075, .009), smoothstep(0., .8, length(p))); o = vec4(film(c * 1.6) + (noise(gl_FragCoord.xy) - .5) / 200., 0.); }`;
const FLOOR_V = `#version 300 es
uniform mat4 uVP, uLight; uniform float uY; out vec3 vP; out vec4 vS;
void main(){ vP = vec3((float(gl_VertexID & 1) * 2. - 1.) * 130., uY, (float(gl_VertexID >> 1) * 2. - 1.) * 130.); vS = uLight * vec4(vP, 1.); gl_Position = uVP * vec4(vP, 1.); }`;
const FLOOR = HEAD + `
in vec3 vP; in vec4 vS; uniform float uFade; uniform vec3 uHaze, uEye, uLine;
float line(float d, float w){ float f = fwidth(d); return 1. - smoothstep(w, w + f * 1.5, abs(d)); }
void main(){ float r = length(vP.xz), a = degrees(atan(vP.x, vP.z)), far = smoothstep(125., 30., r) * uFade;
  float t = abs(fract(a / 5. + .5) - .5) * 5. * r * .01745, big = step(abs(fract(a / 45. + .5) - .5) * 45., 2.4);
  float g = line(r - 40., .06) * .5 + line(r - 47., .05) * .25 + line(t, .05) * step(40., r) * step(r, 41.4 + big * 2.6) * .55 + line(r - 78., .06) * .14;
  float dark = (1. - shade(vS)) * .75 * smoothstep(75., 25., r);
  float pool = exp(-r * r / 1500.) * .05;
  float al = max(dark * uFade, 0.); vec3 c = uLine * g * .3 + (uHaze + .3) * pool; o = vec4(pow(c * far, vec3(.75)), al); }`;
const FLOW_V = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aU; uniform mat4 uVP, uM; out vec4 vU; void main(){ vU = aU; gl_Position = uVP * uM * vec4(aPos, 1.); }`;
const FLOW = HEAD + `
in vec4 vU; uniform vec3 uA, uB; uniform float uTime, uOn, uFront, uTail;
void main(){ float s = fract(vU.x * .045 * vU.w - uTime * .55 + vU.y), head = pow(s, 9.) * 1.5 + pow(s, 3.) * .28, e = smoothstep(0., .04, vU.z) * smoothstep(1., .96, vU.z);
  float g = (head + .10 + uTail * .35) * uOn * mix(.6, 1., e) * uFront * mix(1., pow(1. - vU.z, 1.4) * (.7 + .3 * sin(vU.x * 1.7 - uTime * 21. + vU.y * 40.)), uTail); vec3 c = mix(uA, uB, vU.z); o = vec4(mix(c, vec3(1.), clamp(head - 1., 0., .4)) * g * 1.05, g * .7); }`;
const POST = HEAD + `
in vec2 q; uniform sampler2D uTex, uBloom; uniform vec2 uStep; uniform int uMode;
void main(){ if (uMode == 0) { vec4 c = vec4(0.); for (int i = 0; i < 4; i++) { vec4 t = texture(uTex, q + (vec2(i & 1, i >> 1) - .5) * uStep * 2.); c += vec4(t.rgb * t.a, 0.); } o = c * .25; }
  else if (uMode == 1) { vec3 c = texture(uTex, q).rgb * .227; float w[4] = float[](.1945, .1216, .054, .0162); for (int i = 0; i < 4; i++) { vec2 d = uStep * (float(i) * 1.6 + 1.4); c += (texture(uTex, q + d).rgb + texture(uTex, q - d).rgb) * w[i]; } o = vec4(c, 1.); }
  else { vec3 a = texture(uTex, q).rgb, b = texture(uBloom, q).rgb; o = vec4(1. - (1. - a) * (1. - min(b * 1.35, 1.)), 1.); } }`;

const STILL = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const FOV = 27 * Math.PI / 180, SM = 1536;
export class Studio {
  constructor(canvas) {
    this.canvas = canvas; this.scale = Math.min(devicePixelRatio || 1, 2);
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (this.gl) this.start();
  }
  start() {
    const gl = this.gl; this.size = null;
    this.P = { main: this.#program(VERT, FRAG), ghost: this.#program(VERT, GHOST), glass: this.#program(VERT, GLASS), flat: this.#program(VERT, DEPTH_F), sky: this.#program(FULL_V, SKY), floor: this.#program(FLOOR_V, FLOOR), flow: this.#program(FLOW_V, FLOW), post: this.#program(FULL_V, POST) };
    this.none = gl.createVertexArray();
    this.shadow = this.#texture(SM, SM, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.shadowBuf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowBuf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadow, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  }
  #program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
    return { p, u };
  }
  #texture(w, h, inner, format, type) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  // Send a shape to the graphics card.
  load(shape) {
    const gl = this.gl, n = shape.count, buf = new ArrayBuffer(n * 40), f = new Float32Array(buf), b = new Uint8Array(buf);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 8; k++) f[i * 10 + k] = shape.p[i * 8 + k]; for (let k = 0; k < 8; k++) b[i * 40 + 32 + k] = shape.a[i * 8 + k]; }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    [[3, gl.FLOAT, 0], [3, gl.FLOAT, 12], [2, gl.FLOAT, 24], [4, gl.UNSIGNED_BYTE, 32], [4, gl.UNSIGNED_BYTE, 36]].forEach(([c, t, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, t !== gl.FLOAT, 40, off); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(shape.i), gl.STATIC_DRAW);
    return { vao, count: shape.i.length };
  }
  // Glowing lines: a list of point lists.
  loadFlow(lines, r = .2) {
    const gl = this.gl, v = [], idx = [], seg = 6;
    lines.forEach((pts, q) => {
      const s = new Shape(), P = curve(pts, 10), m = paint('#ffffff'), len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(...sub(P[i], P[i - 1])));
      s.tube(pts, r, m, seg, 10); const base = v.length / 7, total = len.at(-1);
      for (let i = 0; i < s.count; i++) { const k = Math.floor(i / (seg + 1)); v.push(s.p[i * 8], s.p[i * 8 + 1], s.p[i * 8 + 2], len[k], (q * .381) % 1, len[k] / total, 1); }
      s.i.forEach(i => idx.push(i + base));
    });
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW);
    return { vao, count: idx.length };
  }
  // The sheet with every printed word.
  print(font) {
    const gl = this.gl, S = 1536, row = 64, c = Object.assign(document.createElement('canvas'), { width: S, height: row * ROWS }), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    words.forEach((w, k) => { x.font = `600 ${row * .74}px ${font}`; if (w.cells) return w.cells.forEach((t, i) => { x.save(); x.translate((k % 2 * .5 + (i + .5) / 16) * S, (Math.floor(k / 2) + .53) * row); const s = Math.min(1, 88 / x.measureText(t).width); x.scale(s, s); x.fillText(t, 0, 0); x.restore(); }); const max = row * w.wide * .94, wd = x.measureText(w.t).width, s = Math.min(1, max / wd); x.save(); x.translate((k % 2 * .5 + .25) * S, (Math.floor(k / 2) + .53) * row); x.scale(s, s); x.fillText(w.t, 0, 0); x.restore(); });
    if (this.sheet) gl.deleteTexture(this.sheet);
    this.sheet = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.sheet); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  #targets(w, h) {
    const gl = this.gl; if (this.size?.[0] === w && this.size[1] === h) return;
    if (this.T) { [this.T.color, this.T.depth, this.T.idDepth].forEach(r => gl.deleteRenderbuffer(r)); [this.T.tex, this.T.id, ...this.T.b].forEach(t => gl.deleteTexture(t)); [this.T.ms, this.T.out, this.T.idBuf, ...this.T.fb].forEach(f => gl.deleteFramebuffer(f)); }
    this.size = [w, h]; const T = this.T = {}, n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rgba = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
    const store = (f, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); s ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); return r; };
    const buf = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
    T.color = store(gl.RGBA8, n); T.depth = store(gl.DEPTH_COMPONENT24, n); T.ms = buf();
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.color); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.depth);
    T.tex = this.#texture(w, h, ...rgba); T.out = buf(T.tex);
    T.id = this.#texture(w, h, ...rgba); T.idBuf = buf(T.id); T.idDepth = store(gl.DEPTH_COMPONENT24); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.idDepth);
    T.bs = [[w >> 2, h >> 2], [w >> 2, h >> 2], [w >> 3, h >> 3], [w >> 3, h >> 3]].map(s => s.map(v => Math.max(v, 2))); T.b = T.bs.map(s => this.#texture(...s, ...rgba)); T.fb = T.b.map(buf);
  }
  distance(w, h) { return Math.max(h, w * this.canvas.clientHeight / (this.canvas.clientWidth || 1)) / (2 * Math.tan(FOV / 2)); }
  // under (0 to 1) moves the light below, for models you can look at from underneath.
  camera({ yaw, pitch, x, y, z, dist, under = 0 }) {
    const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, back = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], right = [Math.cos(a), 0, -Math.sin(a)], up = cross(back, right);
    const eye = [x + back[0] * dist, y + back[1] * dist, z + back[2] * dist], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const view = new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, eye), -dot(up, eye), -dot(back, eye), 1]);
    const f = 1 / Math.tan(FOV / 2), asp = (this.canvas.clientWidth || 1) / (this.canvas.clientHeight || 1), n = Math.max(dist * .06, .5), F = dist * 3 + 260;
    const vp = mat.mul(new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), view);
    // The key light turns with the camera, like a product on a turntable.
    const c = Math.cos(a), s = Math.sin(a), up1 = 1 - 2 * under, l = norm([-.46, .8 * up1 || .001, .62]), sun = [l[0] * c + l[2] * s, l[1], -l[0] * s + l[2] * c], R = Math.min(Math.max(dist * Math.tan(FOV / 2) * 1.9, 9), 78);
    const lr = norm(cross([0, 1, 0], sun)), lu = cross(sun, lr), at = [x, y, z], t = [lr, lu, sun].map(v => -dot(v, at)), D = 120;
    const light = new Float32Array([lr[0] / R, lu[0] / R, -sun[0] / D, 0, lr[1] / R, lu[1] / R, -sun[1] / D, 0, lr[2] / R, lu[2] / R, -sun[2] / D, 0, t[0] / R, t[1] / R, -t[2] / D, 1]);
    return { eye, vp, sun, light, spin: new Float32Array([c, 0, s, 0, up1, 0, -s, 0, c]) };
  }
  project(cam, p) { const m = cam.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * this.canvas.clientWidth, (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * this.canvas.clientHeight]; }
  resize() { const c = this.canvas, w = Math.round(c.clientWidth * this.scale), h = Math.round(c.clientHeight * this.scale); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } }
  // items: { mesh, m, solid, ghost, dim, lit, glow, glass }. flows: { mesh, a, b, on }. look: { time, inside, floor, floorFade, haze, scan }.
  draw(cam, look, items, flows) {
    const gl = this.gl, { P } = this, w = this.canvas.width, h = this.canvas.height; if (!w || !h) return; this.#targets(w, h); const T = this.T;
    const use = pr => { gl.useProgram(pr.p); const u = pr.u; if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, cam.vp); if (u.uLight) gl.uniformMatrix4fv(u.uLight, false, cam.light); if (u.uEye) gl.uniform3fv(u.uEye, cam.eye); if (u.uSpin) gl.uniformMatrix3fv(u.uSpin, false, cam.spin); if (u.uShadow) gl.uniform1i(u.uShadow, 0); if (u.uText) gl.uniform1i(u.uText, 1); if (u.uTime) gl.uniform1f(u.uTime, look.time); return u; };
    const mesh = (u, it) => { gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.mesh.vao); gl.drawElements(gl.TRIANGLES, it.mesh.count, gl.UNSIGNED_INT, 0); };
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.SCISSOR_TEST);
    // 1. Shadows
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowBuf); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    let u = use(P.flat); gl.uniformMatrix4fv(u.uVP, false, cam.light); for (const it of items) if (it.solid > .5 && !it.glass) mesh(u, it); gl.disable(gl.POLYGON_OFFSET_FILL);
    // 2. The scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.sheet); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shadow);
    gl.disable(gl.DEPTH_TEST); u = use(P.sky); gl.uniform2f(u.uRes, w, h); gl.uniform3fv(u.uHaze, look.haze); gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (look.floorFade > .02 && cam.eye[1] > look.floor) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); u = use(P.floor); gl.uniform1f(u.uY, look.floor); gl.uniform1f(u.uFade, look.floorFade); gl.uniform3fv(u.uLine, look.line || [.45, .72, .85]); gl.uniform3fv(u.uHaze, look.haze); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); }
    gl.enable(gl.DEPTH_TEST); u = use(P.main); gl.uniform3fv(u.uSun, cam.sun); gl.uniform1f(u.uCase, look.inside); gl.uniform1f(u.uLamp, 1); gl.uniform1f(u.uScan, look.scan);
    for (const it of items) if (it.solid > .01 && !it.glass) { gl.uniform1f(u.uSolid, it.solid); gl.uniform1f(u.uDim, it.dim); gl.uniform1f(u.uGlow, it.glow); gl.uniform3fv(u.uLit, it.lit); mesh(u, it); }
    gl.enable(gl.BLEND); gl.depthMask(false);
    gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE); u = use(P.ghost); for (const it of items) if (it.ghost > .01) { gl.uniform1f(u.uGhost, it.ghost); gl.uniform3fv(u.uTone, it.tone); mesh(u, it); }
    gl.disable(gl.CULL_FACE); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); u = use(P.glass); for (const it of items) if (it.glass && it.solid > .01) { gl.uniform1f(u.uGhost, it.solid); mesh(u, it); }
    if (flows.some(f => f.on > .01)) {
      u = use(P.flow); gl.blendFunc(gl.ONE, gl.ONE);
      for (const [fn, k] of [[gl.LEQUAL, 1], [gl.GREATER, .34]]) { gl.depthFunc(fn); gl.uniform1f(u.uFront, k); for (const f of flows) if (f.on > .01) { gl.uniform1f(u.uOn, f.on); gl.uniformMatrix4fv(u.uM, false, f.m || STILL); gl.uniform1f(u.uTime, look.time * (f.speed || 1)); gl.uniform1f(u.uTail, f.tail || 0); gl.uniform3fv(u.uA, f.a); gl.uniform3fv(u.uB, f.b); gl.bindVertexArray(f.mesh.vao); gl.drawElements(gl.TRIANGLES, f.mesh.count, gl.UNSIGNED_INT, 0); } }
      gl.depthFunc(gl.LEQUAL);
    }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);
    // 3. Bloom and output
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.out); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    u = use(P.post); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uBloom, 1); gl.bindVertexArray(this.none);
    const pass = (to, size, from, mode, sx, sy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, ...size); gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(u.uMode, mode); gl.uniform2f(u.uStep, sx, sy); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const [A, , C] = T.bs; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
    pass(T.fb[0], A, T.tex, 0, 1 / w, 1 / h); pass(T.fb[1], A, T.b[0], 1, 1 / A[0], 0); pass(T.fb[0], A, T.b[1], 1, 0, 1 / A[1]);
    pass(T.fb[2], C, T.b[0], 1, 1 / A[0], 0); pass(T.fb[3], C, T.b[2], 1, 0, 1 / C[1]); pass(T.fb[2], C, T.b[3], 1, 1.8 / C[0], 0); pass(T.fb[3], C, T.b[2], 1, 0, 1.8 / C[1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb[0]); gl.viewport(0, 0, ...A); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindTexture(gl.TEXTURE_2D, T.b[3]); gl.uniform2f(u.uStep, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.b[0]); gl.activeTexture(gl.TEXTURE0); pass(null, [w, h], T.tex, 2, 0, 0);
  }
  // Index of the item under a point, or -1.
  pick(cam, items, px, py) {
    const gl = this.gl; if (!this.T) return -1; const x = Math.round(px * this.canvas.width / this.canvas.clientWidth), y = Math.round(this.canvas.height - py * this.canvas.height / this.canvas.clientHeight), u = this.P.flat.u, out = new Uint8Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.T.idBuf); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, 1, 1); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(this.P.flat.p); gl.uniformMatrix4fv(u.uVP, false, cam.vp);
    items.forEach((it, i) => { if (it.glass || !it.hit) return; gl.uniform3f(u.uId, (i + 1 & 255) / 255, (i + 1 >> 8) / 255, 0); gl.uniformMatrix4fv(u.uM, false, it.m); const q = it.pad || it.mesh; gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.count, gl.UNSIGNED_INT, 0); });
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.disable(gl.SCISSOR_TEST); return out[0] + out[1] * 256 - 1;
  }
}
