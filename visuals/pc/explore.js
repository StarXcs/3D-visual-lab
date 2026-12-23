// Explore: the whole PC, taken apart, one part, or the inside of a part.
import { slider, el } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, jobs, order, ladder } from './data.js';

export function mount({ scene, bar, panel, tint }) {
  let apart = 0, sel = null, open = false, piece = null, xray = false, names = true;
  const rig = new Rig(scene.stage, { pick: tap, hint: 'Tap a part. Drag to turn, pinch or scroll to zoom.' });

  function tap(part, id, label) {
    if (open) { if (id && part === sel) { piece = id; show(); } else if (!part) { piece ? piece = null : open = false; show(); } return; }
    if (!part) { if (sel) { sel = null; show(); } return; }
    if (part === 'outside') return;
    if (part === sel) { open = true; piece = label ? null : id && parts[sel].pieces[id] ? id : null; } else sel = part;
    show();
  }
  const home = () => { sel = null; open = false; piece = null; show(); };

  function show(turn = true) {
    const E = apart / 100, info = sel && parts[sel], tone = sel && jobs[info.job].color; let frame, yaw = 27, pitch = 13, labels;
    if (open) { const o = info.open; frame = rig.fitOpen(sel); yaw = o.yaw; pitch = o.pitch; labels = Object.entries(info.pieces).map(([id, p]) => ({ key: `${sel}.${id}`, text: p[0], on: id === piece })); }
    else if (sel) { const g = rig.groups[sel], c = g.c.map((v, i) => v + info.out[i] * E); frame = { x: c[0], y: c[1], z: c[2], w: Math.max(g.r * 2.9, 34), h: Math.max(g.r * 2.5, 28) }; labels = [{ key: sel, text: info.tag, on: true }]; }
    else { frame = { x: -4 * E, y: 22 - E, z: 6 * E, w: 64 + 56 * E, h: 62 + 20 * E }; labels = names ? order.map(id => ({ key: id, text: parts[id].tag })) : []; }
    rig.set({
      open: open ? sel : null, frame, labels, haze: tone || '#2f6f8f', floor: open ? 0 : 1, spin: open ? .5 : E > .05 ? .25 : 1, ...(turn ? { yaw, pitch } : {}),
      part: id => {
        if (id === 'outside') return {}; const fade = id === 'cables' ? Math.max(0, 1 - E * 2.2) : 1;
        if (open) return id === sel ? { solid: 1 } : { ghost: .1 * fade, ex: E };
        if (sel) return id === sel ? { solid: 1, lit: .12, ex: E } : { ghost: (id === 'case' ? .3 : .42) * fade, ex: E };
        return xray ? { ghost: .62 * fade, ex: E, solid: id === 'board' ? 1 : 0, dim: .55 } : { solid: fade, ex: E };
      },
      piece: (part, id) => open && part === sel && piece ? id === piece ? { lit: .3 } : { dim: .72 } : {}
    });
    crumbs(); write();
  }
  const btn = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className, disabled: !fn });
  function crumbs() { rig.crumbs.replaceChildren(...[sel && btn('PC', home), sel && btn(parts[sel].tag, () => { open = false; piece = null; show(); }), open && btn(piece ? parts[sel].pieces[piece][0] : 'Inside', () => { piece = null; show(); })].filter(Boolean)); }

  function write() {
    panel.scrollTop = 0;
    if (!sel) {
      tint('#1b2229');
      panel.replaceChildren(el('h2', { textContent: 'Inside a desktop PC' }), el('p', { textContent: 'Eleven parts, five jobs. Tap a part to see what it does, then open it up to look inside.' }),
        ...Object.entries(jobs).map(([j, v]) => { const box = el('div', { className: 'job' }, el('h3', { textContent: v.name })); order.filter(id => parts[id].job === j).forEach(id => { const b = el('button', { type: 'button', className: 'slice', onclick: () => { sel = id; show(); } }, el('b', { textContent: parts[id].tag }), el('span', { textContent: parts[id].lead })); b.style.setProperty('--c', v.deep); box.append(b); }); return box; }),
        el('p', { className: 'small', textContent: 'Numbers are typical for a current desktop.' }));
      return;
    }
    const p = parts[sel], j = jobs[p.job], ids = Object.keys(p.pieces); tint(j.deep);
    if (piece) {
      const [name, why] = p.pieces[piece], at = ids.indexOf(piece);
      panel.replaceChildren(el('p', { className: 'meta', textContent: `${p.name}, piece ${at + 1} of ${ids.length}` }), el('h2', { textContent: name }), el('p', { textContent: why }),
        el('div', { className: 'row' }, btn('Next piece', () => { piece = ids[(at + 1) % ids.length]; show(false); }), btn('All pieces', () => { piece = null; show(false); }, 'quiet')),
        el('h3', { textContent: 'Also inside' }), ...ids.filter(i => i !== piece).map(item));
      return;
    }
    const next = order[(order.indexOf(sel) + 1) % order.length];
    panel.replaceChildren(el('p', { className: 'meta', textContent: j.name }), el('h2', { textContent: p.name }), el('p', { className: 'lead', textContent: p.lead }),
      el('div', { className: 'facts' }, ...p.facts.map(([n, t]) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: t })))),
      el('div', { className: 'row' }, btn(open ? 'Put it back' : 'Open it up', () => { open = !open; show(); }), btn('Next: ' + parts[next].tag, () => { sel = next; open = false; show(); }, 'quiet')),
      el('h3', { textContent: 'How it works' }), el('p', { textContent: p.how }), ...(p.ladder ? [ticks()] : []),
      el('h3', { textContent: 'How it connects' }), el('p', { textContent: p.link }), el('h3', { textContent: 'When it fails' }), el('p', { textContent: p.fail }), el('h3', { textContent: 'When you buy one' }), el('p', { textContent: p.buy }),
      el('h3', { textContent: 'What’s inside' }), ...ids.map(item));
  }
  const item = id => { const [name, why] = parts[sel].pieces[id]; return el('button', { type: 'button', className: 'item', onclick: () => { open = true; piece = id; show(); } }, el('b', { textContent: name }), el('span', { textContent: why })); };
  const ticks = () => el('div', { className: 'ladder' }, el('p', { textContent: 'If one tick of the CPU lasted a second, fetching data would take:' }), ...ladder.map(([n, t, w]) => { const r = el('div', {}, el('span', { textContent: n }), el('i'), el('b', { textContent: t })); r.children[1].style.setProperty('--w', w + '%'); return r; }));

  const pull = slider('apart', 'Take apart', 100, 0, v => { apart = v; if (open) { open = false; piece = null; } show(false); });
  const flip = (id, text, on, fn) => { const b = btn(text, () => { on = !on; b.setAttribute('aria-pressed', on); fn(on); }, 'flip'); b.id = id; b.setAttribute('aria-pressed', on); return b; };
  bar.append(pull.label, el('div', { className: 'play' }, flip('xray', 'X-ray', false, v => { xray = v; show(false); }), flip('names', 'Labels', true, v => { names = v; show(false); })));
  show();
  return { unmount: () => rig.destroy(), key(e) {
    if (e.key === 'Escape') { piece ? piece = null : open ? open = false : sel = null; show(); }
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && sel) { const d = e.key === 'ArrowRight' ? 1 : -1; if (piece) { const ids = Object.keys(parts[sel].pieces); piece = ids[(ids.indexOf(piece) + d + ids.length) % ids.length]; show(false); } else { sel = order[(order.indexOf(sel) + d + order.length) % order.length]; open = false; show(); } }
    else if (e.key === '+' || e.key === '=') rig.zoom(1.3); else if (e.key === '-') rig.zoom(1 / 1.3); else return; e.preventDefault();
  } };
}
