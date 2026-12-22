// WebGL engine for glossy rounded blocks with printed text. Use it when a visual needs real light and many parts.
// const e = new Blocks(canvas, [w, h, d]);  e.labels(count, size, draw);  e.draw(camera, look, items);  e.pick(...)
const VERT = `#version 300 es
in vec3 aPos, aNor; in vec2 aUv; in float aFace;
uniform mat4 uVP, uM; uniform vec4 uRect[6], uLay[6], uTop; uniform float uMirror, uFloor;
out vec3 vN, vP, vL; out vec2 vT, vQ; flat out vec4 vLay;
void main(){
  int f = int(aFace + .5);
  vec4 p = uM * vec4(aPos, 1.); vN = mat3(uM) * aNor; vL = aNor;
  if (uMirror > .5) { p.y = 2. * uFloor - p.y; vN.y = -vN.y; }
  vP = p.xyz; vLay = uLay[f]; vQ = vec2(0.);
  vT = uRect[f].xy + vec2(aUv.x, 1. - aUv.y) * uRect[f].zw;
  if (f == 4) { // the top print stays upright while the slice turns under it
    vec2 q = (uTop.xy + vec2(aUv.x, 1. - aUv.y) - .5) / 3.;
    vQ = vec2(q.x * uTop.z + q.y * uTop.w, -q.x * uTop.w + q.y * uTop.z);
    vT = uRect[f].xy + (vQ + .5) * uRect[f].zw;
  }
  gl_Position = uVP * p;
}`;
const COMMON = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform vec3 uBg0, uBg1; uniform vec2 uRes; out vec4 o;
vec3 bg(){ vec2 p = gl_FragCoord.xy / uRes - vec2(.5, .54); p.x *= min(uRes.x / uRes.y, 1.5); return mix(uBg0, uBg1, smoothstep(.12, .85, length(p))); }
vec4 show(vec3 c){ c = c / (1. + max(c - .8, 0.) * .55); c = pow(max(c, 0.), vec3(1. / 2.2));
  return vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 160., 1.); }`;
const FRAG = COMMON + `
in vec3 vN, vP, vL; in vec2 vT, vQ; flat in vec4 vLay;
uniform vec3 uEye, uColor; uniform mat3 uView; uniform float uDim, uGlow, uClosed, uMirror, uFloor, uShine; uniform sampler2DArray uTex;
vec3 studio(vec3 r){ // what the plastic reflects: soft sky, an overhead softbox and a side strip
  vec3 c = mix(vec3(.12), vec3(.95), smoothstep(-.35, .95, r.y));
  c += 8. * smoothstep(.8, .93, dot(r, normalize(vec3(-.5, .78, .38))));
  c += 6. * smoothstep(.93, .97, dot(r, normalize(vec3(.88, .3, .36))));
  return c; }
void main(){
  vec3 n = normalize(uView * vN), v = normalize(uView * (uEye - vP));
  float key = max(dot(n, normalize(vec3(-.42, .8, .6))) * .78 + .22, 0.), side = max(dot(n, normalize(vec3(.85, .1, .5))), 0.);
  float light = mix(.24, .46, n.y * .5 + .5) + key * .78 + side * .2;
  vec3 a = vec3(texture(uTex, vec3(vT, max(vLay.x, 0.))).r, texture(uTex, vec3(vT, max(vLay.y, 0.))).r, 0.);
  a.x *= step(0., vLay.x); a.y *= step(0., vLay.y);
  float ink = mix(a.x, a.y, vLay.z) * step(max(abs(vQ.x), abs(vQ.y)), .5);
  vec3 m = abs(vL); float bevel = 1. - max(m.x, max(m.y, m.z));
  vec3 c = uColor * light * (1. + uGlow * .35);
  c *= 1. - clamp(bevel * 2.4, 0., .62) * uClosed;
  c *= 1. - vLay.w * uClosed * .6;
  c = mix(c, vec3(.97) * min(light, 1.12), ink);
  float fr = .04 + .96 * pow(1. - max(dot(n, v), 0.), 5.);
  c += studio(reflect(-v, n)) * fr * uShine * (1. - ink * .6);
  c = mix(c, bg(), uDim);
  if (uMirror > .5) c = mix(bg(), c, .26 * uMirror * smoothstep(1.7, 0., uFloor - vP.y));
  o = show(c);
}`;
const SKY_V = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1), 1., 1.); }`;
const FLOOR_V = `#version 300 es
uniform mat4 uVP; uniform float uFloor; out vec2 vF;
void main(){ vF = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 14. - 7.; gl_Position = uVP * vec4(vF.x, uFloor, vF.y, 1.); }`;
const FLOOR_F = `#version 300 es
precision highp float; in vec2 vF; uniform float uShade; out vec4 o;
void main(){ vec2 q = abs(vF) - 1.25; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.); o = vec4(0., 0., 0., uShade * exp(-max(d + .1, 0.) * 2.3)); }`;

export const mat = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; },
  // Turn by angle a around the upright axis, then move.
  place(x, y, z, a, px, pz) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x + px * c + pz * s, y, z - px * s + pz * c, 1]); }
};
export const linear = hex => [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
const FOV = 26 * Math.PI / 180;

export class Blocks {
  constructor(canvas, size, radius = .07) {
    this.canvas = canvas; this.size = size; this.radius = radius;
    this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (this.gl) this.start();
  }
  start() {
    const gl = this.gl;
    this.main = this.#program(VERT, FRAG); this.sky = this.#program(SKY_V, COMMON + 'void main(){ o = show(bg()); }'); this.floor = this.#program(FLOOR_V, FLOOR_F);
    this.empty = gl.createVertexArray();
    this.#mesh();
    if (this.print) this.labels(...this.print);
  }
  #program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ['aPos', 'aNor', 'aUv', 'aFace'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
    return { p, u };
  }
  // A box with rounded edges. Faces: 0 front, 1 right, 2 back, 3 left, 4 top, 5 bottom.
  #mesh() {
    const gl = this.gl, h = this.size.map(v => v / 2), R = this.radius, data = [], idx = [], N = 5;
    const faces = [[[1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, 0, 1]]];
    faces.forEach(([U, V], f) => {
      const out = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const half = a => Math.abs(a[0]) * h[0] + Math.abs(a[1]) * h[1] + Math.abs(a[2]) * h[2], hu = half(U), hv = half(V), ho = half(out);
      const ticks = l => { const t = []; for (let i = 0; i <= N; i++) t.push(-l + R * i / N); return [...t, ...t.map(v => -v).reverse()]; };
      const us = ticks(hu), vs = ticks(hv), base = data.length / 9;
      for (const b of vs) for (const a of us) {
        const p = [0, 1, 2].map(i => U[i] * a + V[i] * b + out[i] * ho), core = p.map((x, i) => Math.max(R - h[i], Math.min(h[i] - R, x)));
        const n = p.map((x, i) => x - core[i]), len = Math.hypot(...n) || 1;
        data.push(...core.map((x, i) => x + n[i] / len * R), ...n.map(x => x / len), (a / hu + 1) / 2, (b / hv + 1) / 2, f);
      }
      const w = us.length;
      for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = base + j * w + i; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    });
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    [[3, 0], [3, 12], [2, 24], [1, 32]].forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, off); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    this.count = idx.length;
  }
  // White text sheets. draw(ctx, i) paints sheet i on a size by size canvas.
  labels(count, size, draw) {
    this.print = [count, size, draw];
    const gl = this.gl, c = Object.assign(document.createElement('canvas'), { width: size, height: size }), ctx = c.getContext('2d', { willReadFrequently: true });
    if (this.tex) gl.deleteTexture(this.tex);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size)) + 1, gl.R8, size, size, count);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const one = new Uint8Array(size * size);
    for (let i = 0; i < count; i++) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, size, size); ctx.fillStyle = '#fff';
      draw(ctx, i);
      const px = ctx.getImageData(0, 0, size, size).data;
      for (let k = 0, j = 3; k < one.length; k++, j += 4) one[k] = px[j];
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RED, gl.UNSIGNED_BYTE, one);
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  // Distance at which a w by h area fits the canvas.
  distance(w, h) { return Math.max(h, w * this.canvas.clientHeight / (this.canvas.clientWidth || 1)) / (2 * Math.tan(FOV / 2)); }
  #camera({ yaw, pitch, x, y, z, dist }) {
    const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180;
    const back = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], right = [Math.cos(a), 0, -Math.sin(a)];
    const up = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]];
    const eye = [x + back[0] * dist, y + back[1] * dist, z + back[2] * dist], dot = v => v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2];
    const view = new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right), -dot(up), -dot(back), 1]);
    const f = 1 / Math.tan(FOV / 2), aspect = this.canvas.width / this.canvas.height, n = .5, F = 80;
    const proj = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]);
    return { eye, right, up, back, f, aspect, vp: mat.mul(proj, view), rot: new Float32Array([right[0], up[0], back[0], right[1], up[1], back[1], right[2], up[2], back[2]]) };
  }
  resize() {
    const c = this.canvas, k = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k);
    if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
  }
  // look: { bg0, bg1, floor, shade, mirror, shine }. items: { m, color, dim, glow, closed, rect, lay, top }.
  draw(camera, look, items) {
    const gl = this.gl, cam = this.#camera(camera), res = [this.canvas.width, this.canvas.height];
    gl.viewport(0, 0, ...res); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const paper = u => { gl.uniform3fv(u.uBg0, look.bg0); gl.uniform3fv(u.uBg1, look.bg1); gl.uniform2fv(u.uRes, res); };
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.empty);
    gl.useProgram(this.sky.p); paper(this.sky.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const { p, u } = this.main;
    const pass = mirror => {
      gl.useProgram(p); paper(u); gl.bindVertexArray(this.vao); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(mirror ? gl.FRONT : gl.BACK);
      gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix3fv(u.uView, false, cam.rot); gl.uniform3fv(u.uEye, cam.eye);
      gl.uniform1f(u.uMirror, mirror); gl.uniform1f(u.uFloor, look.floor); gl.uniform1f(u.uShine, look.shine); gl.uniform1i(u.uTex, 0);
      for (const it of items) {
        if (it.dim > .985) continue;
        gl.uniformMatrix4fv(u.uM, false, it.m); gl.uniform3fv(u.uColor, it.color); gl.uniform1f(u.uDim, it.dim); gl.uniform1f(u.uGlow, it.glow); gl.uniform1f(u.uClosed, it.closed);
        gl.uniform4fv(u.uRect, it.rect); gl.uniform4fv(u.uLay, it.lay); gl.uniform4fv(u.uTop, it.top);
        gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
      }
    };
    if (look.mirror > .02) {
      pass(look.mirror); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      gl.useProgram(this.floor.p); gl.uniformMatrix4fv(this.floor.u.uVP, false, cam.vp); gl.uniform1f(this.floor.u.uFloor, look.floor); gl.uniform1f(this.floor.u.uShade, look.shade * look.mirror);
      gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
    }
    pass(0);
  }
  // Which block and face is under a point (in CSS pixels from the canvas corner)?
  pick(px, py, camera, items) {
    const c = this.#camera(camera), sx = (px / this.canvas.clientWidth * 2 - 1) * c.aspect / c.f, sy = (1 - py / this.canvas.clientHeight * 2) / c.f;
    const dir = [0, 1, 2].map(i => c.right[i] * sx + c.up[i] * sy - c.back[i]);
    let best = null;
    for (const it of items) {
      const m = it.m, rel = [0, 1, 2].map(i => c.eye[i] - m[12 + i]);
      const into = v => [0, 1, 2].map(k => v[0] * m[k * 4] + v[1] * m[k * 4 + 1] + v[2] * m[k * 4 + 2]), O = into(rel), D = into(dir);
      let near = -1e9, far = 1e9, axis = 0;
      for (let k = 0; k < 3; k++) {
        const h = this.size[k] / 2, d = D[k] || 1e-9, a = (-h - O[k]) / d, b = (h - O[k]) / d;
        if (Math.min(a, b) > near) { near = Math.min(a, b); axis = k; }
        far = Math.min(far, Math.max(a, b));
      }
      if (near < far && near > 0 && (!best || near < best.near)) best = { near, item: it, face: axis === 0 ? (D[0] < 0 ? 1 : 3) : axis === 1 ? (D[1] < 0 ? 4 : 5) : (D[2] < 0 ? 0 : 2) };
    }
    return best;
  }
}

// Springs: named numbers that glide to their targets.
export class Springs {
  constructor() { this.all = new Map(); }
  add(name, x, k = 80, c = 17) { this.all.set(name, { x, v: 0, t: x, k, c, at: 0 }); }
  get(name) { return this.all.get(name).x; }
  to(name, t, delay = 0) { const s = this.all.get(name); if (delay) { s.next = t; s.at = performance.now() + delay; } else { s.t = t; s.at = 0; } }
  jump() { for (const s of this.all.values()) { if (s.at) { s.t = s.next; s.at = 0; } s.x = s.t; s.v = 0; } }
  step(dt, now) {
    let busy = false;
    for (const s of this.all.values()) {
      if (s.at) { busy = true; if (now >= s.at) { s.t = s.next; s.at = 0; } }
      if (Math.abs(s.t - s.x) < 4e-4 && Math.abs(s.v) < 4e-3) { s.x = s.t; s.v = 0; continue; }
      busy = true;
      for (let i = 0; i < 6; i++) { s.v += ((s.t - s.x) * s.k - s.v * s.c) * dt / 6; s.x += s.v * dt / 6; }
    }
    return busy;
  }
}
