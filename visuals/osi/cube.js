// The network cube: 7 slices (OSI layers), 4 sides (questions), 3 blocks a side.
// Zoom runs from 0 to 3: whole cube, slices apart, one layer open, one block up close.
import { Blocks, Springs, mat, linear } from '../../core/blocks.js';
import { seg, el } from '../../core/ui.js';
import { groups, layers, groupOf } from './data.js';
import { sides, blocks } from './cube-data.js';

const ROWS = 7, H = .46, SIZE = [.985, H, .985], SHEET = 1536, U = SHEET / 3, V = SHEET / (ROWS * H);
const VIEWS = [[33, 23], [31, 19], [15, 25], [9, 11]]; // yaw and pitch for each zoom level
const COLORS = { 1: '#6e4226', 2: '#865535', 3: '#1a5fe0', 4: '#0f8a48', 5: '#d44e06', 6: '#e65f0c', 7: '#f47118' };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- Printing on the blocks ---------- */
const font = (w, s) => `${w} ${s}px "Barlow Condensed","Arial Narrow",sans-serif`;
function word(ctx, text, x, y, size, max, weight = 600, align = 'center') {
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.font = font(weight, size * 100);
  const w = ctx.measureText(text).width / 100, k = Math.min(1, max / w);
  ctx.save(); ctx.translate(x, y); ctx.scale(k / 100, k / 100); ctx.fillText(text, 0, 0); ctx.restore();
}
// A name over two blocks: half of it on each side of the seam, so no letter is cut.
function across(ctx, text, seam, y, size) {
  const at = text.includes(' ') ? text.indexOf(' ') : Math.ceil(text.length / 2), a = text.slice(0, at), b = text.slice(at).trim();
  ctx.font = font(600, 100);
  const wide = Math.max(ctx.measureText(a).width, ctx.measureText(b).width) / 100, fit = Math.min(size, .87 / wide);
  word(ctx, a, seam - .055, y, fit, 1, 600, 'right'); word(ctx, b, seam + .055, y, fit, 1, 600, 'left');
}
// Sheets: 0 names (OSI), 1 names (TCP/IP), 2-4 words on the other sides, 5-8 words with captions, 9-10 tops.
function print(ctx, i) {
  if (i >= 9) {
    ctx.scale(SHEET / 9, SHEET / 9);
    for (let r = 0; r < ROWS; r++) {
      const x = r % 3 * 3 + 1.5, y = Math.floor(r / 3) * 3 + 1.5, g = groupOf(r + 1);
      if (i === 9) word(ctx, String(r + 1), x, y + .1, 1.9, 2);
      else if (g.osi.at(-1) === r + 1) word(ctx, g.name, x, y + .04, .62, 2.6);
    }
    return;
  }
  ctx.scale(U, V);
  const line = r => (ROWS - 1 - r) * H + H / 2;
  if (i === 0) return layers.forEach((l, r) => { word(ctx, String(l.n), .5, line(r) + .02, .38, .8); across(ctx, l.name, 2, line(r) + .015, .36); });
  if (i === 1) return groups.forEach(g => {
    const n = g.osi.length, y = line(g.osi[n === 3 ? 1 : n - 1] - 1);
    if (g.name.length < 5) word(ctx, g.name, .5, y + .015, .36, .84); else across(ctx, g.name, 1, y + .015, .36);
    word(ctx, 'OSI ' + g.osi.join(', '), 2.5, y + .015, .2, .84, 500);
  });
  const side = i < 5 ? i - 1 : i - 5;
  for (let r = 0; r < ROWS; r++) blocks[r + 1][side].forEach(([t, cap], c) => {
    const x = c + .5, y = line(r), two = t.split(' ');
    if (i >= 5) { word(ctx, t, x, y - .065, .185, .84); word(ctx, cap, x, y + .1, .115, .84, 500); }
    else if (two.length === 2 && t.length > 8) two.forEach((w, k) => word(ctx, w, x, y + (k - .5) * .17 + .01, .18, .84));
    else word(ctx, t, x, y + .015, .25, .82);
  });
}

export function mount({ scene, bar, panel, tint }) {
  const stage = scene.stage, canvas = el('canvas'), crumbs = el('nav', { className: 'crumbs' }), zoomer = el('div', { className: 'zoomer' });
  const note = el('p', { className: 'cube-hint', textContent: 'Tap a slice to open it.\n' + (matchMedia('(pointer:coarse)').matches ? 'Pinch' : 'Scroll') + ' to zoom in.' });
  crumbs.setAttribute('aria-label', 'Where you are');
  stage.append(canvas, crumbs, zoomer, note);
  const engine = new Blocks(canvas, SIZE);

  let zoom = 0, level = 0, model = 'osi', drag = 'turn', focus = [3], pick = null, hover = null, dark = false, raf = 0, last = 0, settle = 0;
  const turns = Array(ROWS).fill(0);  // quarter turns of each slice
  const front = r => ((turns[r] % 4) + 4) % 4;
  const S = new Springs();
  for (let r = 0; r < ROWS; r++) {
    S.add('gap' + r, .02); S.add('open' + r, 0); S.add('dim' + r, 0); S.add('say' + r, 0); S.add('turn' + r, 0, 62, 12.6);
  }
  const cubies = [];
  for (let r = 0; r < ROWS; r++) for (const cz of [-1, 0, 1]) for (const cx of [-1, 0, 1]) {
    const id = cubies.length, on = [cz === 1, cx === 1, cz === -1, cx === -1], col = [cx + 1, 1 - cz, 1 - cx, cz + 1];
    S.add('pop' + id, 0); S.add('fade' + id, 0); S.add('lit' + id, 0, 160, 25);
    const rect = new Float32Array(24), lay = new Float32Array(24).fill(-1);
    for (let f = 0; f < 4; f++) { rect.set([col[f] / 3, (ROWS - 1 - r) / ROWS, 1 / 3, 1 / ROWS], f * 4); lay[f * 4 + 2] = 0; lay[f * 4 + 3] = on[f] ? 0 : 1; }
    rect.set([r % 3 / 3, Math.floor(r / 3) / 3, 1 / 3, 1 / 3], 16); lay.set([9, 10, 0, 0], 16); lay.set([-1, -1, 0, 1], 20);
    cubies.push({ id, r, cx, cz, on, col, rect, lay, color: linear(COLORS[r + 1]), top: new Float32Array(4) });
  }
  S.add('yaw', 58, 42, 12.5); S.add('pitch', 30, 42, 12.5);
  for (const n of ['x', 'y', 'z']) S.add(n, 0, 60, 15);
  S.add('far', 3.2, 50, 13.5); S.add('model', 0); S.add('floor', -1.8); S.add('mirror', 1);
  for (const n of ['tr', 'tg', 'tb']) S.add(n, 0, 30, 11);

  /* ---------- Where everything should be for the current zoom ---------- */
  const same = r => model === 'tcp' && r < ROWS - 1 && groupOf(r + 1) === groupOf(r + 2);
  function heights(gap) { const y = []; let at = 0; for (let r = 0; r < ROWS; r++) { y.push(at + H / 2); at += H + (r < ROWS - 1 ? gap(r) : 0); } return { y: y.map(v => v - at / 2), tall: at }; }
  function aim(delay = 0) {
    const a = clamp(zoom, 0, 1), b = clamp(zoom - 1, 0, 1), c = clamp(zoom - 2, 0, 1), gaps = [];
    for (let r = 0; r < ROWS; r++) {
      const inside = focus.includes(r), edge = r < ROWS - 1 && inside !== focus.includes(r + 1);
      gaps[r] = (same(r) ? 0 : .02) + a * (same(r) ? 0 : model === 'tcp' ? .42 : .25) + b * (edge ? .95 : inside ? .16 : 0) + (edge ? c * .5 : 0);
      S.to('gap' + r, gaps[r]); S.to('open' + r, inside ? b * .19 : 0); S.to('dim' + r, inside ? 0 : b * .84); S.to('say' + r, inside ? b : 0);
    }
    for (const q of cubies) {
      const me = c && pick && q.r === pick.r && q.on[pick.side] && q.col[pick.side] === pick.c;
      S.to('pop' + q.id, me ? c * .42 : 0); S.to('fade' + q.id, !me && focus.includes(q.r) ? c * .7 : 0);
      S.to('lit' + q.id, hover && (level < 2 ? (model === 'tcp' ? groupOf(q.r + 1) === groupOf(hover.r + 1) : q.r === hover.r) : q === hover) ? 1 : 0);
    }
    const { y, tall } = heights(r => gaps[r]), mid = (y[focus[0]] + y[focus.at(-1)]) / 2, many = focus.length;
    const frames = [
      { x: 0, y: -.16, z: 0, w: 5, h: 5.45 },
      { x: 0, y: -.14, z: 0, w: 5, h: tall + 2.05 },
      { x: 0, y: mid, z: 1.25, w: 4, h: 1.75 + many * .62 },
      { x: pick ? (pick.c - 1) * 1.19 : 0, y: pick ? y[pick.r] : mid, z: 2, w: 1.75, h: 1.15 }
    ];
    const i = Math.min(2, Math.floor(zoom)), k = zoom - i, mix = n => frames[i][n] + (frames[i + 1][n] - frames[i][n]) * k;
    for (const n of ['x', 'y', 'z']) S.to(n, mix(n));
    S.to('far', Math.log(engine.distance(mix('w'), mix('h'))));
    S.to('model', model === 'tcp' ? 1 : 0); S.to('floor', y[0] - H / 2 - .06); S.to('mirror', 1 - b);
    const glow = b > .5 ? linear(groupOf(focus[0] + 1).color) : [0, 0, 0];
    ['tr', 'tg', 'tb'].forEach((n, j) => S.to(n, glow[j]));
    if (calm.matches) S.jump();
    wake();
  }

  /* ---------- Drawing ---------- */
  function draw() {
    const { y } = heights(r => S.get('gap' + r)), m = S.get('model');
    for (const q of cubies) {
      const r = q.r, open = S.get('open' + r), turn = S.get('turn' + r) * Math.PI / 2, say = S.get('say' + r), step = 1 + open, pop = S.get('pop' + q.id);
      const out = pop && pick ? [[0, pop], [pop, 0], [0, -pop], [-pop, 0]][pick.side] : [0, 0];
      q.m = mat.place(0, y[r], 0, -turn, q.cx * step + out[0], q.cz * step + out[1]);
      q.dim = 1 - (1 - S.get('dim' + r)) * (1 - S.get('fade' + q.id)); q.glow = S.get('lit' + q.id);
      q.closed = clamp(1 - open * 5, 0, 1) * clamp(1.15 - S.get('gap' + Math.min(r, ROWS - 2)) * 2, .35, 1);
      for (let f = 0; f < 4; f++) if (q.on[f]) {
        const base = f ? 1 + f : m > .5 ? 1 : 0, o = f * 4;
        if (say > .01 || f) { q.lay[o] = base; q.lay[o + 1] = 5 + f; q.lay[o + 2] = say; } else { q.lay[o] = 0; q.lay[o + 1] = 1; q.lay[o + 2] = m; }
      }
      q.lay[18] = m;
      q.top.set([q.cx, q.cz, Math.cos(turn), -Math.sin(turn)]);
    }
    const t = ['tr', 'tg', 'tb'].map(n => S.get(n)), wash = (c, k) => c.map((v, j) => v + t[j] * k);
    engine.resize();
    engine.draw(view(), {
      bg0: dark ? wash(linear('#34383e'), .10) : wash(linear('#ffffff'), .0).map((v, j) => v * (1 - .07 * (t[0] + t[1] + t[2] - t[j]))),
      bg1: dark ? wash(linear('#0c0d0f'), .05) : linear('#dad9d6').map((v, j) => v * (1 - .22 * (t[0] + t[1] + t[2] - t[j]))),
      floor: S.get('floor'), shade: dark ? .72 : .42, mirror: S.get('mirror'), shine: dark ? .85 : 1
    }, cubies);
  }
  const view = () => ({ yaw: S.get('yaw'), pitch: S.get('pitch'), x: S.get('x'), y: S.get('y'), z: S.get('z'), dist: Math.exp(S.get('far')) });
  function wake() { if (!raf && engine.gl) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const busy = S.step(clamp((now - last) / 1000, .001, .06), now); last = now;
    if (!engine.gl.isContextLost()) draw();
    raf = busy ? requestAnimationFrame(tick) : 0;
  }

  /* ---------- Moving around ---------- */
  function angle(n) { const [yaw, pitch] = VIEWS[n], now = S.all.get('yaw').t; S.to('yaw', yaw + Math.round((now - yaw) / 360) * 360); S.to('pitch', pitch); }
  function go(to) {
    zoom = clamp(to, 0, 3);
    const n = Math.round(zoom);
    if (n >= 3 && !pick) pick = { r: focus.at(-1), side: front(focus.at(-1)), c: 1 };
    if (n < 3 && zoom <= 2) pick = null;
    if (n !== level) { level = n; angle(n); write(); }
    aim();
  }
  const rowsOf = r => model === 'tcp' ? groupOf(r + 1).osi.map(n => n - 1) : [r];
  function openRow(r) { focus = rowsOf(r); pick = null; level = -1; go(2); }
  function openBlock(r, side, c) { focus = rowsOf(r); pick = { r, side, c }; if (front(r) !== side) focus.forEach(q => twist(q, side)); level = -1; go(3); mark(); }
  function twist(r, side, delay = 0) { let d = (side - front(r) + 4) % 4; if (d === 3) d = -1; turns[r] += d; S.to('turn' + r, turns[r], delay); }
  function face(side) {
    const rows = level >= 2 ? focus : [...turns.keys()].reverse();
    rows.forEach((r, i) => twist(r, side, i * 70));
    if (level >= 2) turns.forEach((_, r) => { if (!focus.includes(r)) twist(r, side); });
    if (level === 3) { pick = { ...pick, side }; }
    write(); aim(); mark();
  }
  const mark = () => { const s = front(level >= 2 ? (pick?.r ?? focus[0]) : 0), all = level >= 2 || turns.every((_, r) => front(r) === s); [...lens.children].forEach((b, i) => b.setAttribute('aria-pressed', all && i === s)); };
  const move = by => { const list = model === 'tcp' ? groups.map(g => g.osi[0] - 1) : [...turns.keys()], i = list.findIndex(r => rowsOf(r).includes(focus[0])) + by; return list[i]; };

  /* ---------- The explanation ---------- */
  const button = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className, disabled: !fn });
  function write() {
    crumbs.replaceChildren(...[
      level > 1 && button('Cube', () => go(0)),
      level > 1 && button(title(focus), () => go(2)),
      level > 2 && button(blocks[pick.r + 1][pick.side][pick.c][0], () => {})
    ].filter(Boolean));
    zoomer.firstChild.disabled = level === 3; zoomer.lastChild.disabled = level === 0;
    if (level) note.remove();
    panel.scrollTop = 0;
    if (level < 2) return overview();
    tint(groupOf(focus[0] + 1).deep);
    level === 2 ? layer() : block();
  }
  const title = rows => model === 'tcp' ? groupOf(rows[0] + 1).name : `${rows[0] + 1} ${layers[rows[0]].name}`;
  const row = (r, side, c) => { const [t, , why] = blocks[r + 1][side][c], b = el('button', { type: 'button', className: 'item', onclick: () => openBlock(r, side, c) }); b.append(el('b', { textContent: t }), el('span', { textContent: why })); return b; };

  function overview() {
    tint('#2a2d31');
    const s = front(6), one = turns.every((_, r) => front(r) === s);
    panel.replaceChildren(
      el('h2', { textContent: model === 'osi' ? 'Seven layers, one cube' : 'The same cube, four layers' }),
      el('p', { textContent: one ? `This side shows ${sides[s].name.toLowerCase()}. ${sides[s].ask}` : 'Each slice shows a different side now. Pick a side above to line them up.' }),
      el('div', { className: 'slices' }, ...(model === 'osi' ? [...turns.keys()] : groups.map(g => g.osi.at(-1) - 1)).reverse().map(r => {
        const g = groupOf(r + 1), b = el('button', { type: 'button', className: 'slice', onclick: () => openRow(r) });
        b.style.setProperty('--c', g.deep);
        b.append(el('b', { textContent: title(rowsOf(r)) }), el('span', { textContent: model === 'osi' ? blocks[r + 1][front(r)].map(x => x[0]).join(', ') : 'OSI ' + g.osi.map(n => `${n} ${layers[n - 1].name}`).join(', ') }));
        return b;
      })));
  }
  function layer() {
    const g = groupOf(focus[0] + 1), it = model === 'tcp' ? g : layers[focus[0]], s = front(focus[0]);
    const down = move(-1), up = move(1);
    panel.replaceChildren(
      el('p', { className: 'meta', textContent: model === 'tcp' ? 'TCP/IP layer, OSI ' + g.osi.join(', ') : `OSI layer ${it.n}, TCP/IP ${g.name}` }),
      el('h2', { textContent: it.name }), el('p', { className: 'lead', textContent: it.lead }), el('p', { textContent: it.job }),
      el('div', { className: 'row' }, button('Layer down', down === undefined ? null : () => openRow(down)), button('Layer up', up === undefined ? null : () => openRow(up))),
      ...[0, 1, 2, 3].map(i => (s + i) % 4).flatMap(i => [el('h3', { textContent: sides[i].name }), ...[...focus].reverse().flatMap(r => [0, 1, 2].map(c => row(r, i, c)))]));
  }
  function block() {
    const { r, side, c } = pick, [t, cap, why] = blocks[r + 1][side][c];
    panel.replaceChildren(
      el('p', { className: 'meta', textContent: `${sides[side].name} at OSI ${r + 1} ${layers[r].name}` }),
      el('h2', { textContent: t }), el('p', { className: 'lead', textContent: cap }), el('p', { textContent: why }),
      el('div', { className: 'row' }, button('Next block', () => c < 2 ? openBlock(r, side, c + 1) : openBlock(r, (side + 1) % 4, 0)), button('Back to layer', () => go(2), 'quiet')),
      el('h3', { textContent: 'Also on this side' }), ...[0, 1, 2].filter(k => k !== c).map(k => row(r, side, k)));
  }

  /* ---------- Fingers, mouse and keys ---------- */
  const down = new Map(); let moved = 0, gap = 0, held = null, way = 0;
  const hit = e => { const b = canvas.getBoundingClientRect(); return cubies[0].m ? engine.pick(e.clientX - b.left, e.clientY - b.top, view(), cubies.filter(q => q.dim < .97)) : null; };
  const glide = (by, e) => { // continuous zoom that settles on the next level in the same direction
    if (zoom < 1.2 && by > 0) { const h = hit(e); if (h) focus = rowsOf(h.item.r); }
    way = Math.sign(by); go(zoom + by);
    clearTimeout(settle); settle = setTimeout(() => { if (!down.size) go(way > 0 ? Math.ceil(zoom - .1) : Math.floor(zoom + .1)); }, 240);
  };
  const middle = () => { const [a, b] = [...down.values()]; return { clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2, far: Math.hypot(a.x - b.x, a.y - b.y) }; };
  canvas.onpointerdown = e => {
    e.stopPropagation(); down.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (down.size === 1) { moved = 0; held = drag === 'twist' ? hit(e)?.item ?? null : null; } else { moved = 99; held = null; gap = middle().far; }
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  };
  canvas.onpointermove = e => {
    e.stopPropagation();
    const p = down.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') { const h = hit(e)?.item ?? null; if (h !== hover) { hover = h; canvas.style.cursor = h ? 'pointer' : ''; aim(); } } return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (down.size === 2) { const m = middle(); if (gap) glide(Math.log2(m.far / gap) * 1.25, m); gap = m.far; return; }
    if (moved < 7) return;
    if (held) { for (const r of rowsOf(held.r)) { const s = S.all.get('turn' + r); s.t -= dx / 130; s.x = s.t; } return wake(); }
    S.to('yaw', S.all.get('yaw').t - dx * .45); S.to('pitch', clamp(S.all.get('pitch').t + dy * .32, 3, 78));
    if (calm.matches) S.jump();
    wake();
  };
  canvas.onpointerup = canvas.onpointercancel = e => {
    e.stopPropagation();
    if (!down.delete(e.pointerId)) return;
    if (held && moved >= 7) { for (const r of rowsOf(held.r)) { turns[r] = Math.round(S.all.get('turn' + r).t); S.to('turn' + r, turns[r]); } held = null; write(); mark(); return wake(); }
    if (moved >= 7) { if (!down.size && zoom % 1) glide(way * .001, e); return; }
    if (e.type !== 'pointerup') return;
    const h = hit(e);
    if (!h) { if (level > 1) go(level - 1); return; }
    const q = h.item;
    if (level < 2 || !focus.includes(q.r)) openRow(q.r);
    else if (h.face < 4 && q.on[h.face]) openBlock(q.r, h.face, q.col[h.face]);
    else openBlock(q.r, front(q.r), q.on[front(q.r)] ? q.col[front(q.r)] : 1);
  };
  canvas.onpointerleave = () => { if (hover) { hover = null; aim(); } };
  canvas.onwheel = e => { e.stopPropagation(); e.preventDefault(); glide(clamp(-e.deltaY * .0024, -.3, .3), e); };

  const lens = seg('side', 'Side of the cube', sides.map((s, i) => [String(i), s.name]), '0', v => face(+v));
  bar.append(lens,
    seg('model', 'Model', [['osi', 'OSI'], ['tcp', 'TCP/IP']], model, v => { model = v; focus = rowsOf(focus[0]); if (level === 3) go(2); write(); aim(); }),
    seg('drag', 'Drag to', [['turn', 'Turn cube'], ['twist', 'Twist slice']], drag, v => { drag = v; }));
  const plus = button('+', () => go(Math.floor(zoom + .01) + 1)), minus = button('−', () => go(Math.ceil(zoom - .01) - 1));
  plus.setAttribute('aria-label', 'Zoom in'); minus.setAttribute('aria-label', 'Zoom out'); zoomer.append(plus, minus);

  /* ---------- Start ---------- */
  const theme = () => { dark = getComputedStyle(stage).backgroundColor.match(/[\d.]+/g).slice(0, 3).reduce((a, v) => a + +v, 0) < 380; wake(); };
  const watch = new MutationObserver(theme), scheme = matchMedia('(prefers-color-scheme:dark)'), size = new ResizeObserver(() => { aim(); S.all.get('far').x = S.all.get('far').t; wake(); });
  write();
  if (!engine.gl) { note.textContent = 'This browser cannot draw the cube. The list below and the Layers tab still work.'; stage.append(note); }
  else {
    engine.labels(11, SHEET, print);
    document.fonts?.load(font(600, 40), 'Aa1').then(f => { if (f.length && canvas.isConnected) { document.fonts.load(font(500, 40), 'Aa1').then(() => { if (canvas.isConnected) { engine.labels(11, SHEET, print); wake(); } }); } }).catch(() => {});
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { engine.start(); wake(); });
    turns.forEach((_, r) => { const s = S.all.get('turn' + r); s.x = s.t = [1, -1, 2, 1, -2, -1, 1][r]; S.to('turn' + r, 0, 350 + r * 110); }); // arrives scrambled, then solves itself
    angle(0); theme();
  }
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); scheme.addEventListener('change', theme); size.observe(stage);

  return {
    unmount() {
      cancelAnimationFrame(raf); clearTimeout(settle); watch.disconnect(); size.disconnect(); scheme.removeEventListener('change', theme);
      for (const n of [canvas, crumbs, zoomer, note]) n.remove();
      engine.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    },
    key(e) {
      const up = { ArrowUp: 1, ArrowDown: -1 }[e.key], side = { ArrowRight: 1, ArrowLeft: 3 }[e.key];
      if (up && level >= 2) { const r = move(up); if (r !== undefined) openRow(r); }
      else if (side) face((front(focus[0]) + side) % 4);
      else if (e.key === '+' || e.key === '=') plus.click(); else if (e.key === '-' || e.key === 'Escape') minus.click(); else return;
      e.preventDefault();
    }
  };
}
