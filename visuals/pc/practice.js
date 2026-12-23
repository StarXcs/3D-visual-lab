// Practice: read what a part does or how it fails, then tap it in the model.
import { slider, el, shuffle, store } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, jobs, quiz, order } from './data.js';

const ROUND = 10;
export function mount({ scene, bar, panel, tint }) {
  let apart = 55, qs = [], q = 0, right = 0, picked = null, over = false;
  const rig = new Rig(scene.stage, { pick: tap, hint: 'Tap the part that answers the question.' });
  const btn = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className });

  function show(turn) {
    const E = apart / 100, want = qs[q]?.[1], done = picked !== null;
    rig.set({
      frame: { x: -4 * E, y: 22 - E, z: 6 * E, w: 64 + 56 * E, h: 62 + 20 * E }, spin: 0, ...(turn ? { yaw: 27, pitch: 13 } : { keepZoom: true }), haze: done ? jobs[parts[want].job].color : '#2f6f8f',
      part: id => { if (id === 'outside') return {}; const ex = id === 'cables' ? 0 : E; return !done ? { solid: 1, ex } : id === want ? { solid: 1, ex, lit: .3 } : id === picked ? { solid: 1, ex, dim: .5 } : { ghost: .4, ex }; },
      labels: done ? [{ key: want, text: parts[want].tag, on: true }, ...(picked !== want ? [{ key: picked, text: 'You picked: ' + parts[picked].tag }] : [])] : []
    });
  }
  function start() { qs = shuffle(quiz).slice(0, ROUND); q = right = 0; over = false; ask(true); }
  function ask(turn) {
    picked = null; tint('#1b2229'); show(turn);
    panel.replaceChildren(el('p', { className: 'meta', textContent: `Question ${q + 1} of ${ROUND}. ${right} right so far` }), el('h2', { textContent: qs[q][0] }), el('p', { textContent: 'Tap it in the model, or choose it here.' }),
      el('div', { className: 'picks' }, ...order.map(id => btn(parts[id].tag, () => tap(id), 'quiet')))); panel.scrollTop = 0;
  }
  function tap(id) {
    if (!id || id === 'outside' || picked !== null || over) return;
    picked = id; const [, want, why] = qs[q], ok = id === want; if (ok) right++; tint(jobs[parts[want].job].deep); show();
    const last = q === ROUND - 1;
    panel.replaceChildren(el('p', { className: 'meta', textContent: ok ? 'Right' : `You picked ${parts[id].tag}` }), el('h2', { textContent: parts[want].name }), el('p', { textContent: why }), el('div', { className: 'row' }, btn(last ? 'See your score' : 'Next question', () => last ? finish() : (q++, ask())))); panel.scrollTop = 0;
  }
  function finish() {
    over = true; const best = Math.max(right, store.get('pc.quiz', 0)); store.set('pc.quiz', best); picked = null; show(); tint('#1b2229');
    panel.replaceChildren(el('h2', { textContent: `${right} of ${ROUND} right` }), el('p', { textContent: `Your best score so far: ${best} of ${ROUND}.` }), el('div', { className: 'row' }, btn('Play again', start)));
  }
  bar.append(slider('apart', 'Take apart', 100, apart, v => { apart = v; show(); }).label);
  start();
  return { unmount: () => rig.destroy() };
}
