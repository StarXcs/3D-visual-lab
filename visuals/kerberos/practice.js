// Be the dragon: a request arrives, you decide. Turning someone away comes with fire.
import { el, shuffle, store } from '../../core/ui.js';
import { Lair } from './lair.js';
import { frames, speech } from './shared.js';
import { cards, cast, DEEP } from './data.js';

const ROUND = 8, HUE = ['amber', 'crimson', 'cyan'], VIEW = ['left', 'mid', 'right'], EYE = [[-21, 18, 26], [0, 23, 30], [25, 19, 27]];
export function mount({ scene, bar, panel, tint }) {
  let qs = [], q = 0, right = 0, done = false, cool = 0; const rig = new Lair(scene.stage, { pick() {}, hint: '' }), talk = speech(scene.stage); rig.note.remove();
  const btn = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className });
  const sheet = (c, extra = []) => el('dl', { className: 'sees' }, ...c.see.flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]), ...extra);

  function scenery(c, state) { // 'ask', 'in' or 'out'
    const spot = 'h' + c.h, item = ['time', 'tgt', 'st'][c.h], strange = c.see.some(s => s[1].includes('does not open')), seal = [strange ? 'crimson' : 'amber', strange ? 'cyan' : 'crimson', strange ? 'amber' : 'cyan'][c.h], parts = {};
    for (let k = 0; k < 3; k++) parts['h' + k] = { dim: k === c.h ? 0 : .55, lit: k === c.h ? .15 : 0 };
    const tokens = state === 'out' ? {} : { [item]: state === 'ask' ? { at: spot, from: 'you', seal, again: 1 } : { at: spot } };
    if (state === 'in' && c.h < 2) tokens[c.h ? 'st' : 'tgt'] = { at: 'you', off: [0, 3, 0], from: spot, seal: c.h ? 'cyan' : 'crimson' };
    rig.set({ ...frames[state === 'out' && c.h ? 'all' : VIEW[c.h]], haze: state === 'out' ? '#d8400c' : { amber: '#b8620c', crimson: '#a32030', cyan: '#176a94' }[HUE[c.h]], keys: false, parts, tokens, roads: state === 'ask' ? ['you-h' + c.h] : state === 'in' && c.h < 2 ? [`h${c.h}-you`] : [], open: state === 'in' && c.h === 2 ? 1 : 0,
      heads: [0, 1, 2].map(k => k === c.h ? { look: state === 'out' ? [-30, 9, 23] : EYE[k], jaw: state === 'out' ? .8 : .35, fire: state === 'out' ? 1 : 0, glow: state === 'out' ? 2 : 1.4 } : { glow: .5, look: EYE[c.h] }), labels: [] });
  }
  function ask() {
    done = false; clearTimeout(cool); const c = qs[q]; scenery(c, 'ask'); talk(cast['h' + c.h].say, HUE[c.h]); tint(DEEP[HUE[c.h]]);
    panel.replaceChildren(el('p', { className: 'meta', textContent: `Visitor ${q + 1} of ${ROUND}. You are ${cast['h' + c.h].name.toLowerCase()}. ${right} right so far` }), el('h2', { textContent: c.t }), el('p', { textContent: 'This is what you see. Let them in, or breathe fire?' }), sheet(c)); panel.scrollTop = 0; choices(true);
  }
  function answer(yes) {
    if (done) return; done = true; const c = qs[q], ok = yes === c.ok; if (ok) right++; scenery(c, c.ok ? 'in' : 'out'); talk(c.ok ? ['Your pass for today.', 'This opens one door only.', 'Enter.'][c.h] : 'Begone!', HUE[c.h]); if (!c.ok) cool = setTimeout(() => done && rig.S.to(`h${c.h}.fire`, 0), 2600);
    const last = q === ROUND - 1; choices(false); tint(ok ? '#1d5b45' : '#7a1f17');
    panel.replaceChildren(el('p', { className: 'meta', textContent: ok ? 'Right' : c.ok ? 'You breathed fire, but they were allowed in' : 'You let them in, but they should have been turned away' }), el('h2', { textContent: c.ok ? 'Let them in' : 'Breathe fire' }), el('p', { textContent: c.why }), sheet(c), el('div', { className: 'row' }, btn(last ? 'See your score' : 'Next visitor', () => last ? finish() : (q++, ask())))); panel.scrollTop = 0;
  }
  function finish() {
    const best = Math.max(right, store.get('kerberos.dragon', 0)); store.set('kerberos.dragon', best); const good = right >= ROUND - 1; tint(DEEP.stone); talk(good ? 'A worthy guardian.' : 'Sharpen your eyes.', 'crimson'); choices(false);
    rig.set({ ...frames.home, haze: '#b5470c', heads: [0, 1, 2].map(() => good ? { look: [2, 46, 60], jaw: .8, fire: .9, glow: 1.8 } : {}), labels: [] }); cool = setTimeout(() => { for (let k = 0; k < 3; k++) rig.S.to(`h${k}.fire`, 0); }, 3600);
    panel.replaceChildren(el('h2', { textContent: `${right} of ${ROUND} right` }), el('p', { textContent: `Your best score so far: ${best} of ${ROUND}.` }), el('div', { className: 'row' }, btn('Guard again', start)));
  }
  const yes = btn('Let them in', () => answer(true)), no = btn('Breathe fire', () => answer(false)); yes.id = 'let-in'; no.id = 'fire'; bar.append(el('div', { className: 'verdict' }, yes, no));
  const choices = on => { yes.disabled = no.disabled = !on; };
  function start() { clearTimeout(cool); const pool = shuffle(cards); qs = pool.slice(0, ROUND); q = right = 0; ask(); }
  start();
  return { unmount() { clearTimeout(cool); talk.remove(); rig.destroy(); } };
}
