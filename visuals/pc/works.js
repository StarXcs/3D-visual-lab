// How it works: pick something the PC does and follow it step by step.
import { slider, el } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, stories, kinds } from './data.js';

export function mount({ scene, bar, panel, tint }) {
  let story = stories[0], i = 0, timer = 0;
  const rig = new Rig(scene.stage, { pick() {}, hint: 'Drag to turn, pinch or scroll to zoom.' });
  const tone = { data: '#155a86', power: '#865000', heat: '#93301c', air: '#0c6663', signal: '#3f4c57' };

  function go(to) {
    i = Math.max(0, Math.min(story.steps.length - 1, to));
    const s = story.steps[i], hot = new Set(s.hot.map(h => h.split('.')[0])), exact = new Set(s.hot.filter(h => h.includes('.'))), yaw = s.hot.includes('outside.monitor') || s.hot.includes('outside.keys') ? 14 : s.kind === 'air' ? 20 : 30, pitch = 15;
    rig.set({
      yaw, pitch, flows: s.on, haze: kinds[s.kind][1], frame: rig.fit(s.hot, s.on, yaw, pitch, { min: 34 }),
      part: id => id === 'outside' ? { solid: hot.has(id) ? 1 : 0 } : id === 'case' ? { ghost: .26, solid: hot.has('case') ? 1 : 0 } : id === 'board' ? { solid: 1, dim: hot.has('board') && !s.hot.some(h => h.startsWith('board.')) ? .25 : .62 } : hot.has(id) ? { solid: id === 'cooler' || id === 'gpu' && s.on.includes('vram') ? .001 : 1, lit: .1, ghost: id === 'cooler' ? (s.kind === 'heat' ? .4 : .8) : id === 'gpu' && s.on.includes('vram') ? .35 : 0 } : { ghost: id === 'cables' ? .12 : id === 'cooler' ? .16 : .26 },
      piece: (part, id) => {
        const key = `${part}.${id}`, some = s.hot.some(h => h.startsWith(part + '.'));
        if (part === 'outside') return { hide: !exact.has(key) }; if (part === 'case' && hot.has('case')) return { hide: !exact.has(key) };
        if (part === 'board') return exact.has(key) ? { lit: .6, dim: -1 } : {}; if (some && !exact.has(key)) return { hide: part === 'cables', dim: .7 }; return {};
      },
      labels: s.hot.map(h => { const [p, q] = h.split('.'); return { key: h, text: h === 'outside.monitor' ? 'Monitor' : h === 'outside.keys' ? 'Keyboard and mouse' : q ? parts[p].pieces[q][0] : parts[p].tag, on: true }; }), spin: s.kind === 'air' ? 1.5 : .8
    });
    tint(tone[s.kind]); const key = el('span', { className: 'kind', textContent: kinds[s.kind][0] }); key.style.setProperty('--k', kinds[s.kind][1]);
    panel.replaceChildren(el('p', { className: 'meta' }, key, ` ${story.name}, step ${i + 1} of ${story.steps.length}`), el('h2', { textContent: s.t }), el('p', { textContent: s.p }),
      el('h3', { textContent: 'All steps' }), el('ol', { className: 'steps' }, ...story.steps.map((x, k) => el('li', {}, Object.assign(el('button', { type: 'button', textContent: x.t, onclick: () => { stop(); go(k); } }), k === i ? { ariaCurrent: 'step' } : {})))));
    panel.scrollTop = 0; range.max = story.steps.length - 1; range.value = i; prev.disabled = !i; next.disabled = i === story.steps.length - 1; if (next.disabled) stop();
  }
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
  const start = () => { timer = setInterval(() => go(i + 1), 6500); play.textContent = 'Pause'; };
  const btn = (id, text, fn, className = '') => el('button', { id, type: 'button', textContent: text, onclick: fn, className });
  const prev = btn('prev', 'Back', () => { stop(); go(i - 1); }), next = btn('next', 'Next', () => { stop(); go(i + 1); }), play = btn('play', 'Play', () => { if (timer) return stop(); go(i === story.steps.length - 1 ? 0 : i + 1); if (i < story.steps.length - 1) start(); }, 'main');
  const { range } = slider('step', '', 1, 0, v => { stop(); go(v); }); range.className = 'full'; range.setAttribute('aria-label', 'Step');
  const chips = el('div', { className: 'chips' }, ...stories.map(s => { const b = btn('story-' + s.id, s.name, () => { stop(); story = s; [...chips.children].forEach(c => c.setAttribute('aria-pressed', c === b)); b.scrollIntoView({ inline: 'center', block: 'nearest' }); go(0); }); b.setAttribute('aria-pressed', s === story); return b; }));
  bar.append(chips, el('div', { className: 'deck' }, el('div', { className: 'play' }, prev, play, next), range));
  go(0);
  return { unmount() { stop(); rig.destroy(); }, key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); stop(); go(i + d); } } };
}
