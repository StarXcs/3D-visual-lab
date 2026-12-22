// The shell: picks a view from the address (#osi-layers), loads its file and hands it a clean scene.
import { Scene } from './scene.js';
import { el } from './ui.js';
import { topics } from '../visuals/index.js';

const $ = id => document.getElementById(id);
const scene = new Scene($('stage'));
const all = topics.flatMap(t => t.views.map(v => ({ ...v, topic: t, hash: `${t.id}-${v.id}` })));
let live = null, turn = 0;

async function show() {
  const view = all.find(v => '#' + v.hash === location.hash) || all[0], mine = ++turn;
  $('topic').textContent = view.topic.title;
  $('tabs').replaceChildren(...view.topic.views.map(v => {
    const a = el('a', { href: `#${view.topic.id}-${v.id}`, textContent: v.title });
    if (v.id === view.id) a.setAttribute('aria-current', 'page');
    return a;
  }));
  let mod;
  try { mod = await view.load(); } catch (e) {
    $('panel').replaceChildren(el('h2', { textContent: 'This view did not load' }), el('p', { textContent: 'Check your connection, then reload the page.' }));
    throw e;
  }
  if (mine !== turn) return;
  live?.unmount?.();
  scene.clear();
  for (const id of ['bar', 'panel']) $(id).replaceChildren();
  $('panel').scrollTop = 0;
  live = mod.mount({
    scene, bar: $('bar'), panel: $('panel'),
    tint: c => $('panel').style.setProperty('--tint', c)
  }) || {};
}

function list(words = '') {
  const q = words.trim().toLowerCase();
  const hit = v => `${v.title} ${v.about} ${v.topic.title} ${v.topic.group}`.toLowerCase().includes(q);
  const rows = topics.map(t => [t, all.filter(v => v.topic === t && hit(v))]).filter(r => r[1].length);
  $('list').replaceChildren(...rows.flatMap(([t, views]) => [
    el('h3', { textContent: `${t.group}: ${t.title}` }),
    ...views.map(v => el('a', { href: '#' + v.hash, onclick: () => $('library').close() }, el('b', { textContent: v.title }), el('span', { textContent: v.about })))
  ]));
  if (!rows.length) $('list').append(el('p', { textContent: 'No visual matches that search.' }));
}

$('open-library').onclick = () => { $('find').value = ''; list(); $('library').showModal(); };
$('close-library').onclick = () => $('library').close();
$('library').onclick = e => { if (e.target === $('library')) $('library').close(); };
$('find').oninput = e => list(e.target.value);
scene.onTurn = () => { $('hint').hidden = true; $('reset').hidden = false; };
scene.onReset = () => { $('reset').hidden = true; };
$('reset').onclick = () => scene.reset();
addEventListener('hashchange', show);
addEventListener('keydown', e => { if (!$('library').open && !e.target.closest?.('input')) live?.key?.(e); });
show();
