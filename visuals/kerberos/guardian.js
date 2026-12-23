// The guardian: meet the dragon, its hoard, the gate and the three keys.
import { el } from '../../core/ui.js';
import { Lair } from './lair.js';
import { frames, speech } from './shared.js';
import { cast, roster, locks, DEEP } from './data.js';

export function mount({ scene, bar, panel, tint }) {
  let sel = null, keys = true;
  const rig = new Lair(scene.stage, { pick: k => { if (!k) { if (sel) go(null); return; } go(k === 'floor' ? null : k === sel ? null : k); }, hint: 'Tap a head, the hoard or a key. Drag to turn.' }); rig.curious = true;
  const talk = speech(scene.stage);
  const btn = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className });

  function go(id) {
    sel = id; const c = id && cast[id], v = frames[id] || frames.home, k = ['h0', 'h1', 'h2'].indexOf(id), parts = {};
    if (id) for (const p of ['h0', 'h1', 'h2', 'body', 'hoard', 'you', 'gate', 'ky', 'kg', 'ks', 'floor']) parts[p] = { dim: p === id || id === 'body' && p[0] === 'h' ? 0 : p === 'floor' ? .3 : .62, lit: p === id && p !== 'body' ? .22 : 0 };
    if (id === 'hoard') parts.kg = {}; if (id === 'body') parts.hoard = {}; if (id === 'gate') parts.ks = {}; if (id === 'you') parts.ky = {};
    const eye = rig.lens(v).map((n, j) => n + [k === 0 ? 42 : k === 1 ? -36 : -40, -6, 0][j] * (k < 0 ? 0 : 1));
    rig.set({ ...v, keys: keys || id?.[0] === 'k', haze: { amber: '#a85a10', crimson: '#a32030', cyan: '#1a6f9a' }[c?.hue] || '#b5470c', parts,
      heads: [0, 1, 2].map(i => i === k ? { look: eye, jaw: .45, glow: 1.5 } : id === 'hoard' || id === 'kg' ? { look: [0, 4, 11], glow: .8 } : id === 'body' ? { look: eye, jaw: .3, glow: 1.2 } : id === 'gate' || id === 'ks' ? { look: [38, 10, 5] } : id === 'you' || id === 'ky' ? { look: [-31, 11, 20] } : {}),
      labels: (id ? [id] : roster.filter(r => r[0] !== 'k')).map(r => ({ key: r, text: cast[r].tag, on: r === id, at: rig.spot(r) })) });
    talk(c?.say, c?.hue); rig.crumbs.replaceChildren(...(id ? [btn('The lair', () => go(null)), btn(c.tag, () => {})] : [])); [...chips.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === (id || ''))); write();
  }
  function write() {
    panel.scrollTop = 0; if (!sel) {
      tint(DEEP.stone); const row = id => { const b = el('button', { type: 'button', className: 'slice', onclick: () => go(id) }, el('b', { textContent: cast[id].tag }), el('span', { textContent: cast[id].lead })); b.style.setProperty('--c', DEEP[cast[id].hue]); return b; };
      panel.replaceChildren(el('h2', { textContent: 'One dragon, three questions' }), el('p', { textContent: 'Kerberos guards every door in a Windows network. Each head asks one question, and each one checks the answer with a different key.' }),
        el('div', { className: 'slices' }, ...['h0', 'h1', 'h2'].map(row)), el('h3', { textContent: 'The keys' }), el('p', { textContent: 'Colors show who can open what. Amber is your key, crimson is the dragon’s own, cyan is the server’s.' }), el('div', { className: 'slices' }, ...['ky', 'kg', 'ks'].map(row)), el('h3', { textContent: 'The lair' }), el('div', { className: 'slices' }, ...['body', 'hoard', 'you', 'gate'].map(row)));
      return;
    }
    const c = cast[sel], next = roster[(roster.indexOf(sel) + 1) % roster.length]; tint(DEEP[c.hue]);
    panel.replaceChildren(el('p', { className: 'meta', textContent: c.real }), el('h2', { textContent: c.name }), el('p', { className: 'lead', textContent: c.lead }), el('div', { className: 'facts' }, ...c.facts.map(([n, t]) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: t })))),
      el('h3', { textContent: 'How it works' }), el('p', { textContent: c.how }), ...(c.strength ? [el('h3', { textContent: 'How strong is the lock?' }), strength(), el('p', { textContent: 'Since the April 2026 updates, Windows domain controllers use AES for service tickets by default when an account has no encryption type set.' })] : []),
      ...c.more.flatMap(([h, t]) => [el('h3', { textContent: h }), el('p', { textContent: t })]), el('div', { className: 'row' }, btn('Next: ' + cast[next].tag, () => go(next)), btn('Back to the lair', () => go(null), 'quiet')));
  }
  const strength = () => el('div', { className: 'ladder wide' }, ...locks.map(([n, t, w]) => { const r = el('div', {}, el('span', { textContent: n }), el('i'), el('b', { textContent: t })); r.children[1].style.setProperty('--w', w + '%'); return r; }));
  const chips = el('div', { className: 'chips grow' }, ...[['', 'The lair'], ['h0', 'Head one'], ['h1', 'Head two'], ['h2', 'Head three'], ['hoard', 'The hoard']].map(([k, t]) => { const b = btn(t, () => go(k || null)); b.dataset.k = k; return b; }));
  const flip = btn('Keys', () => { keys = !keys; flip.setAttribute('aria-pressed', keys); go(sel); }, 'flip'); flip.id = 'keys'; flip.setAttribute('aria-pressed', true);
  bar.append(chips, flip); go(null);
  return { unmount: () => { talk.remove(); rig.destroy(); }, key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) go(roster[(roster.indexOf(sel) + d + roster.length) % roster.length]); else if (e.key === 'Escape') go(null); else if (e.key === '+' || e.key === '=') rig.zoom(1.3); else if (e.key === '-') rig.zoom(1 / 1.3); else return; e.preventDefault(); } };
}
