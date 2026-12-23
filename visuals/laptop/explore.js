// Take apart: a closed laptop you can turn, open, turn over and take to pieces.
import { el } from '../../core/ui.js';
import { Rig } from './rig.js';
import { parts, jobs, order, topside, inside, teardown } from './data.js';
import { btn, row, card, pieceCard, byJob, say } from './shared.js';

const CLOSEUP = { // camera for parts you look at in place
  screen: { frame: { x: 0, y: 21, z: -28, w: 78, h: 50 }, yaw: 10, pitch: 8 }, 'screen+': { frame: { x: 0, y: 24.5, z: -21, w: 88, h: 60 }, yaw: 48, pitch: 14 }, cam: { frame: { x: 0, y: 39.4, z: -36.4, w: 21, h: 13 }, yaw: 10, pitch: 30 },
  keys: { frame: { x: 0, y: 2, z: -7, w: 68, h: 32 }, yaw: -12, pitch: 48 }, 'keys+': { frame: { x: -3, y: 7, z: -6.4, w: 24, h: 19 }, yaw: 30, pitch: 27 }, pad: { frame: { x: 0, y: 1, z: 12, w: 42, h: 25 }, yaw: 14, pitch: 42 }, 'pad+': { frame: { x: 0, y: 6, z: 13, w: 44, h: 26 }, yaw: 28, pitch: 20 },
  power: { frame: { x: 24, y: 1.2, z: -17, w: 17, h: 11 }, yaw: 16, pitch: 40 }, ports: { frame: { x: -30, y: .2, z: -8.6, w: 23, h: 14 }, yaw: -68, pitch: 14 }, 'ports-r': { frame: { x: 30, y: .2, z: -3, w: 23, h: 14 }, yaw: 68, pitch: 14 }, deck: { frame: { x: 0, y: 1, z: 3, w: 76, h: 44 }, yaw: -20, pitch: 34 },
  cpu: { frame: { x: -4, y: .8, z: -11.6, w: 19, h: 13 }, yaw: 14, pitch: 46 }, cover: { frame: { x: 0, y: 0, z: -36, w: 100, h: 62 }, yaw: 0, pitch: 46 }, screws: { frame: { x: 0, y: 1, z: 6, w: 70, h: 44 }, yaw: -10, pitch: 44 }
};
const RIGHT = ['usba', 'jack', 'lock'], POINT = { ports: 'hdmi', cam: 'lens', screen: 'lcd', keys: 'cap' };

export function mount({ scene, bar, panel, tint }) {
  let lid = false, flip = false, sel = null, open = false, piece = null, missing = null, names = true, screws = Array(8).fill(false), first = true;
  const out = new Set(), rig = new Rig(scene.stage, { pick, hint: say('Click the lid to open it. Drag to turn it all the way around.') }); rig.idle = 360;
  const free = () => screws.every(Boolean), gone = id => id === 'screws' ? free() : out.has(id), lacks = id => (parts[id].needs || []).filter(n => !gone(n)), holds = id => parts[id].frame && out.has(id) || id === 'pad' && flip, spread = id => parts[id].layered && !flip || holds(id);
  const settle = () => { sel = null; open = false; piece = null; missing = null; };

  /* ---------- What you can do ---------- */
  const openLid = on => { settle(); lid = on; show(); };
  function turnOver() { settle(); if (flip) { const busy = out.size || screws.some(Boolean), n = out.size; rebuild(); flip = false; show({ wait: busy ? 900 + n * 90 : 0 }); } else { flip = true; const w = lid ? 620 : 0; lid = false; show({ wait: w }); } }
  function rebuild() { stack = teardown.filter(id => out.has(id)).reverse(); out.clear(); screws = screws.map(() => false); } let stack = [];
  function putBack() { settle(); rebuild(); show(); }
  function unscrew(i) { settle(); screws[i] = !screws[i]; show({ still: true }); }
  function allScrews() { settle(); screws = screws.map(() => true); show(); }
  function free1(id) { if (id === 'screws') { screws = screws.map(() => true); return; } (parts[id].needs || []).forEach(free1); out.add(id); } // take out a part and whatever is in its way
  function take(id) { settle(); sel = id; const l = lacks(id); if (l.length) missing = l; else if (!parts[id].fixed) { out.add(id); if (id === 'cover') settle(); } show(); }
  function giveBack(id) { settle(); if (id === 'cover') return putBack(); out.delete(id); if (parts[id].on) out.delete(parts[id].on); stack = [id]; show(); }
  function go(id) { // jump straight to a part from the list
    settle(); if (topside.includes(id) && !(id === 'pad' && flip)) { const was = flip, n = out.size; if (flip) { rebuild(); flip = false; } lid = true; sel = id; return show({ wait: was ? (n ? 900 + n * 90 : 0) : 0 }); }
    const w = lid && !flip ? 620 : 0; lid = false; flip = true; if (id === 'screws') sel = id; else if (id === 'cover') { if (free()) { out.add(id); } sel = id; missing = free() ? null : ['screws']; } else { lacks(id).forEach(free1); return parts[id].fixed ? (sel = id, show({ wait: w })) : (out.add(id), sel = id, show({ wait: w })); } show({ wait: w });
  }
  const up = () => { if (piece) piece = null; else if (open) open = false; else if (sel) settle(); else return; show(); };

  function pick(key, label, hit) {
    if (!key) return up(); let [part, id] = key.split('.'); if (hit) id = hit.id; if (key === 'lid') return openLid(true); if (key === 'under') return turnOver(); if (part === 'tray') return;
    if (part === sel && id && parts[sel].pieces[id] && (open || !spread(sel)) && Object.keys(parts[sel].pieces).length > 1) { piece = piece === id ? null : id; return show(); }
    if (open && part !== sel) return up();
    if (!flip) {
      if (parts[part].side === 'under' || part === 'deck' && id === 'frame') return turnOver(); if (!lid) return part === 'ports' ? (settle(), sel = part, show()) : openLid(true);
      if (part === 'screen' && (id === 'shell' || id === 'hinge') && !label && !open) return openLid(false); if (part === sel) { if (spread(sel)) { open = true; show(); } return; } settle(); sel = part; return show();
    }
    if (part === 'screws') return label ? (settle(), sel = part, show()) : hit && !screws[hit.p.screw] || sel === part ? unscrew(hit.p.screw) : (settle(), sel = part, show());
    if (part === 'cover' && sel && sel !== part && !label && holds(sel)) return up(); // a near miss while holding something
    if (part === 'cover') return out.has(part) ? sel === part ? up() : (settle(), sel = part, show()) : take(part);
    if (part === sel && holds(sel)) { open = true; return show(); } if (out.has(part)) { settle(); sel = part; return show(); }
    if (inside.includes(part) || part === 'pad') return take(part); if (sel) return up(); if (part === 'deck' && id === 'frame' && out.has('board')) { sel = part; show(); }
  }
  // The next thing to do when you follow the usual order.
  const nextUp = () => !free() ? ['Take out the screws', allScrews] : (id => id ? [id === 'cover' ? 'Take off the cover' : 'Take out: ' + parts[id].tag, () => take(id)] : null)(teardown.slice(1).find(id => !out.has(id)));

  /* ---------- Drawing it ---------- */
  function view() {
    const slim = scene.stage.clientWidth < 600;
    if (sel && !missing) { if (holds(sel)) return { frame: rig.hold(sel, open, -18, 20), yaw: -18, pitch: 20 }; const c = CLOSEUP[sel === 'ports' && RIGHT.includes(piece) ? 'ports-r' : open ? sel + '+' : sel]; if (sel === 'cpu' && out.has('board')) { const g = rig.groups.board, t = rig.bench('board').to, f = c.frame; return { ...c, frame: { ...f, x: f.x + t[0] - g.c[0], y: f.y + t[1] - g.c[1] - .8, z: f.z + t[2] - g.c[2] } }; } if (c && !(flip && topside.includes(sel))) return slim ? { ...c, frame: { ...c.frame, w: c.frame.w * .94 } } : c; }
    if (!flip) return lid ? { frame: { x: 0, y: 16, z: -5, w: slim ? 72 : 92, h: 66 }, yaw: -26, pitch: 20 } : { frame: { x: 0, y: .6, z: 0, w: slim ? 84 : 88, h: 50 }, yaw: -34, pitch: 24 };
    const n = [...out].filter(i => i !== 'cover').length; return { frame: { x: 0, y: 0, z: n ? 4 : 1, w: slim ? 74 : n > 1 ? 108 : 80, h: n > 1 ? 66 : 52 }, yaw: 0, pitch: 52 };
  }
  // Is a part in sight from where you stand? The open lid hides everything from behind.
  const S = rig.S, front = () => Math.cos(S.get('yaw') * Math.PI / 180) > -.12 && S.get('pitch') > -6, above = () => S.get('pitch') > -4;
  const side = l => { const s = Math.sin(S.get('yaw') * Math.PI / 180); return (l ? -s : s) > .1; }; // left or right edge
  function labels() {
    const tag = (part, id, text, on) => ({ key: id ? `${part}.${id}` : part, text, on, at: rig.spot(part, id) });
    if (sel && !missing) { const p = parts[sel], ids = Object.keys(p.pieces); if ((open || !spread(sel)) && ids.length > 1 && !(flip && topside.includes(sel) && sel !== 'pad')) return ids.filter(i => !(i === 'hinge' && open) && !(sel === 'ports' && RIGHT.includes(piece) !== RIGHT.includes(i))).map(i => tag(sel, i, p.pieces[i][0], i === piece)); return sel === 'screws' || sel === 'cover' || p.side === 'under' || sel === 'deck' || sel === 'power' ? [tag(sel, null, p.tag, true)] : [tag(sel, POINT[sel], p.tag, true)]; }
    if (!names) return []; if (!flip) return lid ? topside.map(i => ({ ...tag(i, POINT[i], parts[i].tag), key: i, seen: i === 'ports' ? () => side(true) : front })) : [{ key: 'lid', text: 'Open the lid', on: first, at: rig.spot('screen', 'shell'), seen: above }, { ...tag('ports', 'hdmi', 'Ports'), key: 'ports', seen: () => side(true) }, { key: 'under', text: 'Turn it over', at: () => [16, -1.1, 21.6] }];
    if (!out.has('cover')) return [...(free() ? [] : [tag('screws', null, 'Screws', missing?.includes('screws'))]), tag('cover', null, 'Bottom cover', free())].map(l => ({ ...l, seen: above }));
    return [...inside.filter(i => !out.has(i) && (i !== 'cpu' || out.has('cooler') && !out.has('board'))), ...(out.has('battery') && !out.has('pad') ? ['pad'] : [])].map(i => tag(i, null, parts[i].tag, missing ? missing.includes(i) : i === 'battery')).map(l => ({ ...l, seen: above }));
  }
  function show({ still, wait = 0 } = {}) {
    const v = view(), back = stack, job = sel && parts[sel].job, solo = sel && !missing; stack = []; const late = back.length ? 700 + back.length * 90 : 0;
    rig.set({
      lid, flip, screws, wait, late, frame: v.frame, ...(still ? { keepZoom: true } : { yaw: v.yaw, pitch: v.pitch }), labels: labels(), haze: job ? jobs[job].color : '#3b6c96',
      part: id => {
        if (id === 'tray') return {}; const isOut = out.has(id), me = id === sel, p = { out: isOut, wait: back.includes(id) ? back.indexOf(id) * 90 : 0 };
        if (isOut) Object.assign(p, me && holds(id) ? rig.held(id) : id === 'cover' ? { to: [0, rig.bench(id).to[1], out.has('board') ? -74 : -50], turn: [0, 0] } : rig.bench(id));
        if (missing) { p.lit = missing.includes(id) ? .55 : me ? .2 : 0; p.dim = missing.includes(id) || me ? 0 : .5; }
        else if (solo) { p.dim = me || sel === 'cam' && id === 'screen' ? 0 : id === 'board' && sel === 'cpu' ? .35 : holds(sel) || open ? .72 : .5; p.lit = me && !holds(id) && !open && !piece ? .1 : 0; p.open = me && open ? 1 : 0; }
        else if (flip && !out.has('cover') && id === (free() ? 'cover' : 'screws')) p.lit = .22; else if (flip && out.has('cover') && id === 'battery' && !isOut) p.lit = .16;
        return p;
      },
      piece: (part, id) => solo && part === sel && piece ? id === piece || piece === 'ir' && id === 'ir' ? { lit: .3 } : { dim: .66 } : open && sel === 'keys' && part === 'keys' && ['caps', 'glowsheet'].includes(id) ? { dim: .72 } : {}
    });
    crumbs(); write(); controls(); hint();
  }
  function hint() { // says what a click does right now
    const n = rig.note, t = sel ? '' : !flip ? lid ? 'Click any part. Click the back of the lid to close it.' : 'Click the lid to open it. Drag to turn it all the way around.' : !free() ? 'Click a screw to take it out.' : !out.has('cover') ? 'Click the cover to lift it off.' : teardown.every(i => gone(i)) ? 'Click any part to pick it up.' : 'Click a part to take it out.';
    if (rig.ok) { n.textContent = say(t); n.hidden = !t; if (!n.isConnected) scene.stage.append(n); }
  }
  function crumbs() { const top = flip ? out.has('cover') ? 'Inside' : 'Underneath' : 'Laptop'; rig.crumbs.replaceChildren(...(sel ? [btn(top, () => { settle(); show(); }), btn(parts[sel].tag, () => { open = false; piece = null; show(); }), ...(piece ? [btn(parts[sel].pieces[piece][0], () => {})] : [])] : [])); }

  function write() {
    panel.scrollTop = 0; const choose = i => { piece = i; if (i && spread(sel)) open = true; show(); };
    if (sel) {
      const p = parts[sel]; tint(jobs[p.job].deep); if (piece) return panel.replaceChildren(...pieceCard(sel, piece, choose));
      const list = flip ? teardown.slice(2) : topside, next = list[(list.indexOf(sel) + 1) % list.length], many = Object.keys(p.pieces).length > 1, more = many && spread(sel) && btn(open ? 'Close it up' : 'Open it up', () => { open = !open; show(); });
      let buttons, note;
      if (missing) { const n = missing.map(i => i === 'screws' ? `${screws.filter(s => !s).length} screws` : parts[i].tag.toLowerCase()); note = [el('b', { textContent: 'Not yet. ' }), `First take out: ${n.join(', ')}.`]; const id = sel; buttons = [btn(missing.length > 1 ? 'Take them out for me' : 'Take it out for me', () => { missing.forEach(free1); take(id); })]; }
      else if (sel === 'screws') buttons = [free() ? null : btn('Take out all 8 screws', allScrews)]; else if (sel === 'cover') buttons = [btn('Put everything back', putBack)];
      else if (flip) buttons = [more, out.has(sel) && btn('Put it back', () => giveBack(sel), more ? 'quiet' : ''), list.includes(sel) && list.some(i => !out.has(i)) && btn('Next: ' + parts[list.slice(list.indexOf(sel)).concat(list).find(i => !out.has(i))].tag, () => take(list.slice(list.indexOf(sel)).concat(list).find(i => !out.has(i))), 'quiet')];
      else buttons = [more, btn('Next: ' + parts[next].tag, () => { settle(); lid = true; sel = next; show(); }, more ? 'quiet' : '')];
      return panel.replaceChildren(...card(sel, { buttons, note, pick: choose }));
    }
    tint('#1b2229'); const h = t => el('h2', { textContent: t }), t = s => el('p', { textContent: say(s) }), all = byJob(order, go);
    if (!flip) return panel.replaceChildren(h(lid ? 'Open and running' : 'Inside a laptop'), t(lid ? 'Click the screen, the keyboard or anything else to see how it works. Click the back of the lid to close it.' : 'Click the lid to open it. Drag to turn it all the way around. Turn it over to take it apart.'), row(btn(lid ? 'Close the lid' : 'Open the lid', () => openLid(!lid)), btn('Turn it over', turnOver, 'quiet')), ...all, el('p', { className: 'small', textContent: 'Numbers are typical for a current 14 inch business laptop.' }));
    if (!out.has('cover')) { const left = screws.filter(s => !s).length; return panel.replaceChildren(h('Underneath'), t(left ? 'Shut down and unplug the charger first. Then click the screws one by one, or take them all out at once.' : 'All eight are out and in the tray. Now click the cover to lift it off.'), el('div', { className: 'facts two' }, el('div', {}, el('b', { textContent: String(left) }), el('span', { textContent: left === 1 ? 'screw to go' : 'screws to go' })), el('div', {}, el('b', { textContent: 'Soft surface' }), el('span', { textContent: 'so the lid doesn’t scratch' }))), row(btn(left ? 'Take out all 8 screws' : 'Take off the cover', left ? allScrews : () => take('cover'))), ...byJob(['screws', 'cover'], go)); }
    const togo = teardown.slice(2).filter(i => !out.has(i)), n = nextUp();
    panel.replaceChildren(h(togo.length ? 'Inside' : 'All apart'), t(!out.has('battery') ? 'Click a part to take it out. The battery always comes first, because the board has power while it is plugged in.' : togo.length ? 'Click a part to take it out. Parts on the bench can be picked up again.' : 'Every part that comes out is on the bench. Click any of them for a closer look, or put it all back together.'), row(n && btn(n[0], n[1]), btn('Put it all back', putBack, n ? 'quiet' : '')), ...byJob([...teardown.slice(2), 'cpu'].sort((a, b) => order.indexOf(a) - order.indexOf(b)), id => out.has(id) ? pick(id) : take(id), id => out.has(id) ? 'On the bench' : parts[id].lead));
  }
  function controls() {
    const b = (id, text, fn, c) => Object.assign(btn(text, fn, c), { id }), n = flip && nextUp(); if (lid || flip) first = false;
    acts.replaceChildren(...(flip ? [n && b('step', n[0], n[1], 'main'), b('over', 'Turn back', turnOver), out.size && b('rebuild', 'Put it all back', putBack)] : [b('lid', lid ? 'Close the lid' : 'Open the lid', () => openLid(!lid), 'main'), b('over', 'Turn it over', turnOver)]).filter(Boolean));
  }
  const acts = el('div', { className: 'play grow' }), flipNames = btn('Labels', () => { names = !names; flipNames.setAttribute('aria-pressed', names); show({ still: true }); }, 'flip'); flipNames.id = 'names'; flipNames.setAttribute('aria-pressed', true); bar.append(acts, flipNames);
  show();
  return { unmount: () => rig.destroy(), key(e) {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d && sel && !missing) { const p = parts[sel]; if (piece) { const ids = Object.keys(p.pieces); piece = ids[(ids.indexOf(piece) + d + ids.length) % ids.length]; show(); } else if (!flip) { sel = topside[(topside.indexOf(sel) + d + topside.length) % topside.length]; open = false; show(); } else { const l = teardown.slice(2).filter(i => out.has(i)); if (l.length) { sel = l[(l.indexOf(sel) + d + l.length) % l.length]; open = false; show(); } } }
    else if (e.key === 'Escape') up(); else if (e.key === '+' || e.key === '=') rig.zoom(1.3); else if (e.key === '-') rig.zoom(1 / 1.3); else return; e.preventDefault();
  } };
}
