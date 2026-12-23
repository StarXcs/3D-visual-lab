// Practice: read a real laptop problem, then click the part behind it.
import { el, shuffle, slider, store } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, jobs, order, quiz } from './data.js';
import { btn, row, say } from './shared.js';

const ROUND = 10, choices = order.filter(i => !['cam', 'power', 'ports', 'deck', 'screws'].includes(i)), SAME = { cam: 'screen', power: 'keys', ports: 'deck' };
export function mount({ scene, bar, panel, tint }) {
  let E = 1, qs = [], q = 0, right = 0, picked = null, over = false; const rig = new Rig(scene.stage, { pick: k => tap(k && (SAME[k] || k)), hint: say('Click the part that answers the question.') }); Object.assign(rig.S.all.get('flip'), { x: 1, t: 1 });
  function show(turn) {
    const want = qs[q]?.[1], done = picked !== null; rig.note.hidden = done || !rig.ok || over;
    rig.set({ flip: true, on: true, frame: { x: 0, y: 1 + 12.5 * E, z: 3, w: scene.stage.clientWidth < 600 ? 74 : 84, h: 42 + 42 * E }, ...(turn ? { yaw: 32, pitch: 17 } : { keepZoom: true }), haze: done ? jobs[parts[want].job].color : '#3b6c96', part: id => id === 'tray' ? {} : { ex: E, dim: done && id !== want ? .72 : 0, lit: done && id === want ? .3 : 0 }, labels: done ? [{ key: want, text: parts[want].tag, on: true, at: rig.spot(want) }, ...(picked !== want ? [{ key: picked, text: 'You picked: ' + parts[picked].tag, at: rig.spot(picked) }] : [])] : [] });
  }
  function start() { qs = shuffle(quiz).slice(0, ROUND); q = right = 0; over = false; ask(true); }
  function ask(turn) { picked = null; tint('#1b2229'); show(turn); panel.replaceChildren(el('p', { className: 'meta', textContent: `Question ${q + 1} of ${ROUND}. ${right} right so far` }), el('h2', { textContent: qs[q][0] }), el('p', { textContent: say('Click it in the model, or choose it here.') }), el('div', { className: 'picks' }, ...choices.map(id => btn(parts[id].tag, () => tap(id), 'quiet')))); panel.scrollTop = 0; }
  function tap(id) {
    if (!id || !choices.includes(id) || picked !== null || over) return; picked = id; const [, want, why] = qs[q], ok = id === want, last = q === ROUND - 1; if (ok) right++; tint(jobs[parts[want].job].deep); show();
    panel.replaceChildren(el('p', { className: 'meta', textContent: ok ? 'Right' : `You picked ${parts[id].tag}` }), el('h2', { textContent: parts[want].name }), el('p', { textContent: why }), row(btn(last ? 'See your score' : 'Next question', () => last ? finish() : (q++, ask())))); panel.scrollTop = 0;
  }
  function finish() { over = true; const best = Math.max(right, store.get('laptop.quiz', 0)); store.set('laptop.quiz', best); picked = null; show(true); tint('#1b2229'); panel.replaceChildren(el('h2', { textContent: `${right} of ${ROUND} right` }), el('p', { textContent: `Your best score so far: ${best} of ${ROUND}.` }), row(btn('Play again', start))); }
  bar.append(slider('apart', 'Spread', 100, 100, v => { E = v / 100; show(); }).label); start();
  return { unmount: () => rig.destroy() };
}
