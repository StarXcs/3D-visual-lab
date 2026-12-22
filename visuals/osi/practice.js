import { seg, el, shuffle, store } from '../../core/ui.js';
import { groups, layers, groupOf, hooks, things } from './data.js';

const H = 46, GAP = 8, W = 214, D = 120, X = 140, ROUND = 10;

export function mount({ scene, bar, panel, tint }) {
  let game = 'build', model = 'osi';
  // Both models as one list, bottom to top.
  const deck = () => model === 'osi'
    ? layers.map(l => ({ id: l.n, name: l.name, lead: l.lead, tag: `<small>${l.n}</small>${l.name}`, g: groupOf(l.n), h: H, osi: [l.n] }))
    : groups.map(g => ({ id: g.id, name: g.name, lead: g.job.split('. ')[0] + '.', tag: g.name, g, h: g.osi.length * (H + GAP) - GAP, osi: g.osi }));
  const stack = list => { let y = 0; return list.map(c => { const at = y + c.h / 2; y += c.h + GAP; return at; }); };
  const title = () => model === 'osi' ? 'OSI' : 'TCP/IP';
  const button = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className });
  const say = (html, ...buttons) => { panel.innerHTML = html; const r = el('div', { className: 'row' }); r.append(...buttons); if (buttons.length) panel.append(r); panel.scrollTop = 0; };
  const shake = b => { const { x } = b.pos; [10, -10, 6, 0].forEach((d, k) => setTimeout(() => b.set({ x: x + d }, { ms: 70 }), k * 75)); };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 'es'}`;

  function build() {
    const cards = deck(), goal = stack(cards);
    let pile = shuffle(cards); while (pile.every((c, i) => c === cards[i])) pile = shuffle(cards);
    const start = stack(pile), key = 'osi.build.' + model;
    let placed = 0, misses = 0;
    scene.clear();
    scene.floor({ w: 820, d: 440 });
    scene.sign('Shuffled', { x: -X, y: 420 }); scene.sign('Your stack', { x: X, y: 420 });
    cards.forEach((c, i) => c.slot = scene.box({ ghost: true, x: X, y: goal[i], w: W, h: c.h, d: D, color: 'transparent', text: i + 1 }));
    pile.forEach((c, i) => c.box = scene.box({ x: -X, y: start[i], w: W, h: c.h, d: D, color: c.g.color, text: c.name, onTap: () => tap(c) }));
    scene.frame({ yaw: 22, pitch: 15, y: 212, w: 570, h: 520 });
    tint(groups[0].deep);
    const hint = () => button('Show the memory phrase', e => e.target.replaceWith(el('p', { className: 'hook', innerHTML: hooks[model][1] })), 'quiet');
    say(`<h2>Build ${title()} from the bottom up</h2><p>Tap the layer that belongs at the bottom. Then the next one up, until the stack is done.</p>`, hint());

    function tap(c) {
      const i = cards.indexOf(c), want = cards[placed];
      if (i < placed) return;
      if (c !== want) {
        misses++; shake(c.box);
        return say(`<h2>Not ${c.name} yet</h2><p>Position ${placed + 1} is the layer that does this: ${want.lead}</p>`, hint());
      }
      c.slot.set({ s: 0 }, { ms: 200 });
      c.box.text(model === 'osi' ? c.tag : c.name);
      c.box.set({ x: X, y: goal[i], z: 0 }, { ms: 800 });
      tint(c.g.deep);
      if (++placed < cards.length) return say(`<p class="meta">${placed} of ${cards.length} placed</p><h2>${c.name} is right</h2><p>${c.lead} What sits on top of it?</p>`, hint());
      const best = Math.min(misses, store.get(key, 99)); store.set(key, best);
      const other = model === 'osi' ? 'tcp' : 'osi';
      say(`<h2>${misses ? 'Stack built with ' + plural(misses, 'miss') : 'Perfect stack'}</h2><p>Your best ${title()} run so far: ${best ? plural(best, 'miss') : 'no misses'}.</p>`,
        button('Shuffle again', build), button(other === 'osi' ? 'Try OSI' : 'Try TCP/IP', () => { model = other; controls(); build(); }, 'quiet'), button('Play Sort', () => { game = 'sort'; controls(); sort(); }, 'quiet'));
    }
  }

  function sort() {
    const cards = deck(), ys = stack(cards), qs = shuffle(things).slice(0, ROUND);
    let q = 0, right = 0, done = false;
    scene.clear();
    scene.floor({ w: 640, d: 440 });
    scene.sign(title(), { y: 420 });
    cards.forEach((c, i) => c.box = scene.box({ y: ys[i], w: 270, h: c.h, d: D, color: c.g.color, text: c.tag, side: model === 'osi' ? c.id : '', onTap: () => tap(c) }));
    scene.frame({ yaw: 22, pitch: 15, y: 212, w: 400, h: 520 });
    ask();

    function ask() {
      done = false;
      cards.forEach(c => c.box.set({ z: 0 }));
      tint('#33373b');
      say(`<p class="meta">Question ${q + 1} of ${ROUND}. ${right} right so far</p><p class="ask">${qs[q][0]}</p><p>Which ${title()} layer does it belong to? Tap that block.</p>`);
    }
    function tap(c) {
      if (done) return;
      done = true;
      const [thing, n, why] = qs[q], home = cards.find(k => k.osi.includes(n)), ok = c === home;
      if (ok) right++; else shake(c.box);
      home.box.set({ z: 80 });
      tint(home.g.deep);
      const last = ++q === ROUND;
      say(`<p class="meta">${ok ? 'Right' : `You picked ${c.name}`}</p><h2>${thing}: ${home.name}${model === 'osi' ? ' (' + n + ')' : ''}</h2><p>${why}</p>`,
        button(last ? 'See your score' : 'Next question', last ? finish : ask));
    }
    function finish() {
      const key = 'osi.sort.' + model, best = Math.max(right, store.get(key, 0)); store.set(key, best);
      cards.forEach(c => c.box.set({ z: 0 }));
      say(`<h2>${right} of ${ROUND} right</h2><p>Your best ${title()} score so far: ${best} of ${ROUND}.</p>`, button('Play again', sort));
    }
  }

  const play = () => game === 'build' ? build() : sort();
  function controls() {
    bar.replaceChildren(
      seg('game', 'Game', [['build', 'Build'], ['sort', 'Sort']], game, v => { game = v; play(); }),
      seg('model', 'Model', [['osi', 'OSI'], ['tcp', 'TCP/IP']], model, v => { model = v; play(); }));
  }
  controls(); play();
}
