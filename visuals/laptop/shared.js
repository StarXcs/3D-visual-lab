// The part card in the side panel, shared by the laptop views.
import { el } from '../../core/ui.js';
import { parts, jobs } from './data.js';

const touch = matchMedia('(pointer:coarse)').matches;
export const say = t => touch ? t.replace(/Click/g, 'Tap').replace(/click /g, 'tap ') : t; // phones tap, they don’t click
export const btn = (text, fn, className = '') => el('button', { type: 'button', textContent: text, onclick: fn, className });
export const row = (...kids) => el('div', { className: 'row' }, ...kids.filter(Boolean));

// Everything about one part. buttons go right under the facts, note above them, pick(piece) opens a piece.
export function card(id, { buttons = [], note, pick }) {
  const p = parts[id], ids = Object.keys(p.pieces), sec = (h, ...t) => [el('h3', { textContent: h }), el('p', {}, ...t)];
  return [el('p', { className: 'meta', textContent: jobs[p.job].name }), el('h2', { textContent: p.name }), el('p', { className: 'lead', textContent: p.lead }), ...(note ? [el('p', { className: 'warn' }, ...note)] : []),
    ...(buttons.some(Boolean) ? [row(...buttons)] : []), el('div', { className: 'facts' }, ...p.facts.map(([n, t]) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: t })))),
    ...sec('How it works', p.how), ...sec('How it connects', p.link), ...sec('When it fails', p.fail), ...sec('Can you replace it?', el('b', { textContent: p.swap[0] + '. ' }), p.swap[1]),
    ...(ids.length > 1 ? [el('h3', { textContent: 'What it’s made of' }), ...ids.map(i => item(id, i, pick))] : [])];
}
export const item = (id, i, pick) => { const [name, why] = parts[id].pieces[i]; return el('button', { type: 'button', className: 'item', onclick: () => pick(i) }, el('b', { textContent: name }), el('span', { textContent: why })); };
// One piece up close.
export function pieceCard(id, piece, pick) {
  const p = parts[id], ids = Object.keys(p.pieces), k = ids.indexOf(piece), [name, why] = p.pieces[piece];
  return [el('p', { className: 'meta', textContent: `${p.name}, piece ${k + 1} of ${ids.length}` }), el('h2', { textContent: name }), el('p', { textContent: why }), row(btn('Next piece', () => pick(ids[(k + 1) % ids.length])), btn('Back to ' + p.tag, () => pick(null), 'quiet')), el('h3', { textContent: 'Also part of it' }), ...ids.filter(i => i !== piece).map(i => item(id, i, pick))];
}
// A list of parts, grouped by what they do.
export const byJob = (ids, go, about = id => parts[id].lead) => Object.entries(jobs).map(([j, v]) => { const mine = ids.filter(id => parts[id].job === j); if (!mine.length) return null; const box = el('div', { className: 'job' }, el('h3', { textContent: v.name })); for (const id of mine) { const b = el('button', { type: 'button', className: 'slice', onclick: () => go(id) }, el('b', { textContent: parts[id].tag }), el('span', { textContent: about(id) })); b.style.setProperty('--c', v.deep); box.append(b); } return box; }).filter(Boolean);
