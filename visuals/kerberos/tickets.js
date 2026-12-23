// Get a ticket: one sign-in, from password to open gate.
import { slider, el } from '../../core/ui.js';
import { Lair } from './lair.js';
import { frames, speech } from './shared.js';
import { cast, journey, DEEP } from './data.js';

const NAMES = { time: 'Time stamp', yours: 'Your key', dragon: 'The dragon’s key', server: 'The server’s key', tgt: 'TGT, your day pass', st: 'Ticket for the file server', key1: 'Session key', key2: 'Session key' };
const LOCK = { amber: 'locked with your key', crimson: 'locked with the dragon’s key', cyan: 'locked with the server’s key', silver: 'locked with the session key' };

export function mount({ scene, bar, panel, tint }) {
  let i = 0, timer = 0; const rig = new Lair(scene.stage, { pick() {}, hint: '' }), talk = speech(scene.stage); rig.note.remove();
  const btn = (id, text, fn, className = '') => el('button', { id, type: 'button', textContent: text, onclick: fn, className });

  function go(to) {
    i = Math.max(0, Math.min(journey.length - 1, to)); const s = journey[i], look = Object.values(s.tokens)[0]?.at;
    const parts = {}; for (const [k, p] of [[0, 'h0'], [1, 'h1'], [2, 'h2']]) parts[p] = { dim: s.head === k || s.head < 0 ? 0 : .5, lit: s.head === k ? .16 : 0 }; parts.floor = { dim: .15 };
    rig.set({ ...frames[s.view], haze: { amber: '#b8620c', crimson: '#a32030', cyan: '#176a94' }[s.hue], tokens: s.tokens, roads: s.roads, open: s.open, parts, keys: false,
      heads: [0, 1, 2].map(k => { const spot = s.head === k ? (look === 'you' ? [-31, 12, 21] : look === 'gate' ? [37, 10, 14] : [[-21, 19, 24], [0, 25, 27], [25, 21, 25]][k]) : s.head < 0 ? [-31, 11, 21] : null; return { ...(spot ? { look: spot } : {}), jaw: s.head === k ? .42 : .06, glow: s.head === k ? 1.5 : .55 }; }),
      labels: Object.keys(s.tokens).map(id => ({ key: 't-' + id, text: NAMES[id], on: true, at: rig.spot('t-' + id) })) });
    talk(s.say, s.hue); tint(DEEP[s.hue]);
    panel.replaceChildren(el('p', { className: 'meta', textContent: `Step ${i + 1} of ${journey.length}. ${s.real}` }), el('h2', { textContent: s.t }), el('p', { textContent: s.p }),
      el('ul', { className: 'wrap locks' }, ...Object.entries(s.tokens).map(([id, t]) => { const li = el('li', {}, el('b', { textContent: t.seal ? 'Locked' : ['yours', 'dragon', 'server'].includes(id) ? 'Key' : 'Open' }), el('span', { textContent: NAMES[id] + (t.seal ? ', ' + LOCK[t.seal] : '') })); li.style.setProperty('--c', t.seal ? { amber: '#a86400', crimson: '#b3283b', cyan: '#0f7ba8', silver: '#5a6670' }[t.seal] : { yours: '#a86400', dragon: '#b3283b', server: '#0f7ba8' }[id] || '#1d6b4f'); return li; })),
      el('h3', { textContent: 'All steps' }), el('ol', { className: 'steps' }, ...journey.map((x, k) => el('li', {}, Object.assign(btn('', x.t, () => { stop(); go(k); }), k === i ? { ariaCurrent: 'step' } : {})))));
    panel.scrollTop = 0; range.value = i; prev.disabled = !i; next.disabled = i === journey.length - 1; if (next.disabled) stop();
  }
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
  const prev = btn('prev', 'Back', () => { stop(); go(i - 1); }), next = btn('next', 'Next', () => { stop(); go(i + 1); }), play = btn('play', 'Play', () => { if (timer) return stop(); go(i === journey.length - 1 ? 0 : i + 1); if (i < journey.length - 1) { timer = setInterval(() => go(i + 1), 7000); play.textContent = 'Pause'; } }, 'main');
  const { range } = slider('step', '', journey.length - 1, 0, v => { stop(); go(v); }); range.className = 'full'; range.setAttribute('aria-label', 'Step');
  bar.append(el('div', { className: 'deck' }, el('div', { className: 'play' }, prev, play, next), range)); go(0);
  return { unmount() { stop(); talk.remove(); rig.destroy(); }, key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); stop(); go(i + d); } } };
}
