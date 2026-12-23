// Exploded: the laptop on its lid, with every layer floating above the next.
import { el, slider } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, jobs, order } from './data.js';
import { btn, card, byJob, say } from './shared.js';

const shown = order.filter(i => i !== 'ports' && i !== 'power' && i !== 'cam');
export function mount({ scene, bar, panel, tint }) {
  let E = 1, sel = null, names = true; const rig = new Rig(scene.stage, { pick: k => { if (!k || k === 'tray') { if (sel) { sel = null; show(); } return; } k = { cam: 'screen', power: 'keys', ports: 'deck' }[k] || k; sel = k === sel ? null : k; show(); }, hint: say('Click a part. Drag to turn it.') });
  Object.assign(rig.S.all.get('flip'), { x: 1, t: 1 });
  function show(still) {
    const slim = scene.stage.clientWidth < 600, c = sel && rig.afloat(sel, E), g = sel && rig.groups[sel], size = g && Math.hypot(g.hi[0] - g.lo[0], g.hi[2] - g.lo[2]);
    rig.set({
      flip: true, on: true, ...(still ? { keepZoom: true } : { yaw: 32, pitch: 17 }), haze: sel ? jobs[parts[sel].job].color : '#3b6c96',
      frame: sel ? { x: c[0], y: c[1], z: c[2], w: Math.max(size * 1.35, 44), h: Math.max(size * .9, 32) } : { x: 0, y: 1 + 12.5 * E, z: 3, w: slim ? 74 : 84, h: 42 + 42 * E },
      part: id => id === 'tray' ? {} : { ex: E, dim: sel && id !== sel ? .7 : 0, lit: id === sel ? .14 : 0 },
      labels: (sel ? [sel] : names && E > .25 ? shown : []).map(i => ({ key: i, text: parts[i].tag, on: i === sel, at: i === 'deck' ? () => rig.afloat('deck', E).map((v, k) => v + [-24, 0, 21][k]) : i === 'screen' ? () => rig.afloat('screen', rig.S.get('screen.ex')).map((v, k) => v + [26, 0, 20][k]) : rig.spot(i) }))
    });
    panel.scrollTop = 0; if (!sel) { tint('#1b2229'); return panel.replaceChildren(el('h2', { textContent: 'Layer by layer' }), el('p', { textContent: 'The laptop lies on its lid, the way you would open it. Bottom cover on top, screen at the very bottom.' }), ...byJob(shown, id => { sel = id; show(); })); }
    const next = shown[(shown.indexOf(sel) + 1) % shown.length]; tint(jobs[parts[sel].job].deep); panel.replaceChildren(...card(sel, { buttons: [btn('Next: ' + parts[next].tag, () => { sel = next; show(true); }), btn('All layers', () => { sel = null; show(); }, 'quiet')], pick() { location.hash = '#laptop-explore'; } }).filter((n, i, a) => { const k = a.findIndex(x => x.textContent === 'What it’s made of'); return k < 0 || i < k; }));
  }
  const pull = slider('apart', 'Spread', 100, 100, v => { E = v / 100; show(true); }), flip = btn('Labels', () => { names = !names; flip.setAttribute('aria-pressed', names); show(true); }, 'flip'); flip.id = 'names'; flip.setAttribute('aria-pressed', true); bar.append(pull.label, flip); show();
  return { unmount: () => rig.destroy(), key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { sel = shown[(shown.indexOf(sel) + d + shown.length) % shown.length]; show(true); } else if (e.key === 'Escape') { sel = null; show(); } else if (e.key === '+' || e.key === '=') rig.zoom(1.3); else if (e.key === '-') rig.zoom(1 / 1.3); else return; e.preventDefault(); } };
}
