// Fool the dragon: seven attacks from the defender's side.
import { el } from '../../core/ui.js';
import { Lair } from './lair.js';
import { frames, speech } from './shared.js';
import { attacks, reach, cast, DEEP } from './data.js';

export function mount({ scene, bar, panel, tint }) {
  let i = 0; const rig = new Lair(scene.stage, { pick() {}, hint: '' }), talk = speech(scene.stage); rig.note.remove();
  const btn = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className });
  function go(to) {
    i = (to + attacks.length) % attacks.length; const a = attacks[i], k = ['h0', 'h1', 'h2'].indexOf(a.target), talker = { silver: 2, golden: 1, ptt: 1 }[a.id] ?? k, parts = {};
    for (const p of ['h0', 'h1', 'h2', 'body', 'hoard', 'you', 'gate', 'floor']) parts[p] = { dim: p === a.target || p === 'h' + talker ? 0 : p === 'body' ? .35 : .55, lit: p === a.target ? .3 : 0 }; parts.rogue = { on: 1, lit: .15 };
    const v = { ...frames.rogue }; if (a.id === 'guess' || a.id === 'asrep') Object.assign(v, { frame: { x: -4, y: 19, z: 18, w: 72, h: 52 }, yaw: -4 }); if (a.id === 'silver' || a.id === 'deleg') Object.assign(v, { frame: { x: 14, y: 17, z: 14, w: 82, h: 54 }, yaw: 14 }); if (a.id === 'golden') Object.assign(v, { frame: { x: 4, y: 20, z: 14, w: 76, h: 60 }, yaw: 12 }); if (a.id === 'ptt') Object.assign(v, { frame: { x: -8, y: 18, z: 20, w: 78, h: 54 }, yaw: -2 });
    rig.set({ ...v, haze: '#9a1420', parts, keys: false, tokens: a.set.tokens, roads: a.set.roads, open: a.set.open || 0,
      heads: [0, 1, 2].map(h => h === talker ? { look: [[-6, 14, 34], [10, 14, 36], [22, 14, 32]][h], jaw: .4, glow: 1.5, fire: a.set.fire || 0 } : { glow: .45 }),
      labels: [{ key: 'rogue', text: 'The attacker', on: true, at: rig.spot('rogue') }, ...Object.entries(a.set.tokens).map(([id]) => ({ key: 't-' + id, text: { time: 'Guessed password', key1: 'Answer locked with the user’s key', st: 'Ticket to crack at home', tgt: 'Copied day pass', server: 'Stolen server key', fake: 'Forged ticket', dragon: 'Stolen krbtgt key' }[id], on: false, at: rig.spot('t-' + id) }))] });
    talk(a.say, a.hue); tint(DEEP[a.hue]);
    const bars = el('div', { className: 'reach' }, ...reach.map((_, n) => el('i', { className: n < a.level ? 'on' : '' })));
    panel.replaceChildren(el('p', { className: 'meta', textContent: 'Weak spot: ' + (a.target === 'you' ? 'your PC' : cast[a.target].tag.toLowerCase()) }), el('h2', { textContent: a.name }), bars, el('p', { textContent: 'Reach: ' + (a.reach || reach[a.level - 1]).toLowerCase() }), el('p', { textContent: a.what }),
      el('h3', { textContent: 'Why the dragon falls for it' }), el('p', { textContent: a.why }), el('h3', { textContent: 'How to spot it' }), el('p', { textContent: a.spot }), el('h3', { textContent: 'How to stop it' }), el('p', { textContent: a.stop }),
      el('div', { className: 'row' }, btn('Next: ' + attacks[(i + 1) % attacks.length].name, () => go(i + 1))));
    panel.scrollTop = 0; [...chips.children].forEach((b, n) => { b.setAttribute('aria-pressed', n === i); if (n === i) chips.scrollTo({ left: b.offsetLeft - chips.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); });
  }
  const chips = el('div', { className: 'chips' }, ...attacks.map((a, n) => { const b = btn(a.name, () => go(n)); b.id = 'atk-' + a.id; return b; })); bar.append(chips); go(0);
  return { unmount() { talk.remove(); rig.destroy(); }, key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(i + d); } } };
}
