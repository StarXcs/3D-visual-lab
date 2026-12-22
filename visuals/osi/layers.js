import { slider, el } from '../../core/ui.js';
import { groups, layers, groupOf, hooks } from './data.js';

const H = 46, GAP = 6, W = 214, D = 130, MID = 60, X = (W + MID) / 2;

export function mount({ scene, bar, panel, tint }) {
  let pick = { model: 'osi', id: 7 }, pull = 12;
  scene.floor({ w: 820, d: 460 });
  const heads = [scene.sign('OSI', { x: -X }), scene.sign('TCP/IP', { x: X })];
  const osi = {}, tcp = {}, bridge = {};
  for (const l of layers) osi[l.n] = scene.box({ w: W, h: H, d: D, x: -X, color: groupOf(l.n).color, text: `<small>${l.n}</small>${l.name}`, side: l.n, name: `OSI layer ${l.n}, ${l.name}`, onTap: () => choose('osi', l.n) });
  for (const g of groups) {
    const h = g.osi.length * (H + GAP) - GAP;
    tcp[g.id] = scene.box({ w: W, h, d: D, x: X, color: g.color, text: g.name, name: `TCP/IP ${g.name}`, onTap: () => choose('tcp', g.id) });
    bridge[g.id] = scene.box({ w: MID, h: h - 14, d: 26, z: -20, color: `color-mix(in srgb,${g.color} 42%,var(--stage))` });
  }

  function place() {
    let y = 0;
    for (const g of groups) {
      const h = g.osi.length * (H + GAP) - GAP, lit = pick.model === 'tcp' ? pick.id === g.id : g.osi.includes(pick.id);
      g.osi.forEach((n, i) => osi[n].set({ y: y + i * (H + GAP) + H / 2, z: pick.model === 'osi' && pick.id === n ? 40 : lit && pick.model === 'tcp' ? 24 : 0 }));
      tcp[g.id].set({ y: y + h / 2, z: lit ? (pick.model === 'tcp' ? 40 : 24) : 0 });
      bridge[g.id].set({ y: y + h / 2, z: lit ? 14 : -20 });
      y += h + pull;
    }
    heads.forEach((s, i) => s.set({ x: i ? X : -X, y: y - pull + 34 }));
    scene.frame({ y: (y - pull) / 2 + 6, w: 570, h: y - pull + 150 });
  }

  function choose(model, id) { pick = { model, id }; place(); write(); }

  function write() {
    const isOsi = pick.model === 'osi', it = isOsi ? layers[pick.id - 1] : groups.find(g => g.id === pick.id);
    const g = isOsi ? groupOf(it.n) : it;
    tint(g.deep);
    const match = isOsi ? `TCP/IP ${g.name}` : 'OSI ' + it.osi.map(n => `${n} ${layers[n - 1].name}`).join(', ');
    const rows = [['Matches', match], ['Picture it', it.picture], ['Data unit', it.unit], ['Address', it.address], ['Speaks', it.speaks], ['Gear', it.gear], ['Attacks', it.attack], ['Defenses', it.defend]].filter(r => r[1]);
    panel.innerHTML = `<p class="meta">${isOsi ? 'OSI layer ' + it.n : 'TCP/IP layer'}</p><h2>${it.name}</h2><p class="lead">${it.lead}</p><p>${it.job}</p>
      <dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><div class="row"></div>
      <h3>Remember the order</h3>${Object.values(hooks).map(h => `<p class="hook">${h[1]}</p><p style="margin-top:2px">${h[0]}</p>`).join('')}
      <h3>Why two models?</h3><p>TCP/IP is what networks really run. OSI is the map people use to talk about it, which is why you hear “that is a layer 3 problem”.</p>`;
    const step = (text, by) => { const to = move(by); panel.querySelector('.row').append(el('button', { type: 'button', textContent: text, disabled: to === undefined, onclick: () => { choose(pick.model, to); panel.scrollTop = 0; } })); };
    step('Layer down', -1); step('Layer up', 1);
  }
  const move = by => pick.model === 'osi' ? layers[pick.id - 1 + by]?.n : groups[groups.findIndex(g => g.id === pick.id) + by]?.id;

  bar.append(slider('pull', 'Pull apart', 70, pull, v => { pull = v; place(); }).label);
  scene.frame({ yaw: 24, pitch: 16, w: 560, h: 480 });
  place(); write();
  return { key(e) { const by = { ArrowUp: 1, ArrowDown: -1 }[e.key], to = by && move(by); if (to !== undefined && by) { e.preventDefault(); choose(pick.model, to); } } };
}
