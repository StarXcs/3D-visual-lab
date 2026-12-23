// Build it: thirteen steps from bare motherboard to first start.
import { slider, el } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, jobs, assembly } from './data.js';

const BENCH = [-24, 4, 34]; // the board waits here while the case is prepared
const onBoard = ['board', 'cpu', 'ram', 'ssd', 'cooler'];

export function mount({ scene, bar, panel, tint }) {
  let i = 0, was = -1;
  const rig = new Rig(scene.stage, { pick() {}, hint: 'Drag to turn, pinch or scroll to zoom.' }); rig.scan = 99;
  function go(to) {
    was = i; i = Math.max(0, Math.min(assembly.length - 1, to));
    const s = assembly[i], done = new Set(assembly.slice(0, i + 1).flatMap(a => a.add)), fresh = s.add[0], cased = done.has('case'), moving = s.add.length === 0, last = i === assembly.length - 1, focus = fresh === 'glass' ? 'case' : fresh;
    const g = focus && rig.groups[focus], c = g ? g.c : [0, 23, 0], tiny = ['cpu', 'ram', 'ssd'].includes(fresh);
    rig.set({
      yaw: fresh === 'fans' ? 40 : s.bench ? 32 : last ? 24 : 27, pitch: s.bench ? 16 : 14, flows: s.on || [], haze: focus ? jobs[parts[focus].job].color : '#2f6f8f', spin: last ? 1 : 0,
      frame: last ? { x: -12, y: 23, z: 0, w: 92, h: 58 } : s.bench ? { x: -14, y: 24, z: 10, w: 104, h: 66 } : cased ? { x: 0, y: 23, z: 0, w: 60, h: 58 } : tiny ? { x: c[0], y: c[1] - 2, z: -3, w: 30, h: 26 } : { x: -7, y: 28, z: 0, w: 42, h: 42 },
      part: id => {
        if (id === 'outside') return { solid: last ? 1 : 0 }; if (!done.has(id)) return {};
        const off = s.bench && onBoard.includes(id) ? BENCH : [0, 0, 0], enters = id === fresh && s.from && i >= was;
        return { solid: 1, off, lit: id === fresh || moving && onBoard.includes(id) ? .16 : 0, dim: s.bench && onBoard.includes(id) ? .45 : 0, ...(enters ? { jump: s.from } : {}) };
      },
      piece: (part, id) => part === 'case' && (id === 'glass' || id === 'screws') ? { hide: !last } : part === 'outside' ? { hide: id !== 'monitor' } : {},
      labels: moving ? [{ key: 'board', text: 'Motherboard with its parts', on: true }] : last ? [{ key: 'outside.monitor', text: 'Monitor', on: true }, { key: 'gpu.outputs', text: 'Plug it in here', on: true }] : [{ key: focus, text: parts[focus].tag, on: true }]
    });
    tint(focus && !last ? jobs[parts[focus].job].deep : '#1b2229');
    panel.replaceChildren(el('p', { className: 'meta', textContent: `Step ${i + 1} of ${assembly.length}` }), el('h2', { textContent: s.t }), el('p', { textContent: s.p }), el('p', { className: 'warn' }, el('b', { textContent: 'Watch out ' }), s.warn),
      el('h3', { textContent: 'All steps' }), el('ol', { className: 'steps' }, ...assembly.map((x, k) => el('li', {}, Object.assign(el('button', { type: 'button', textContent: x.t, onclick: () => go(k) }), k === i ? { ariaCurrent: 'step' } : {})))));
    panel.scrollTop = 0; range.value = i; prev.disabled = !i; next.disabled = last;
  }
  const btn = (id, text, fn, className = '') => el('button', { id, type: 'button', textContent: text, onclick: fn, className });
  const prev = btn('prev', 'Back', () => go(i - 1)), next = btn('next', 'Next step', () => go(i + 1), 'main');
  const { range } = slider('step', '', assembly.length - 1, 0, go); range.className = 'full'; range.setAttribute('aria-label', 'Step');
  bar.append(el('div', { className: 'deck' }, el('div', { className: 'play' }, prev, next), range));
  go(0);
  return { unmount: () => rig.destroy(), key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(i + d); } } };
}
