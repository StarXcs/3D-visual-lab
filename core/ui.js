// Small controls shared by every visual.
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// A row of choices: seg('model', 'Model', [['osi','OSI'],['tcp','TCP/IP']], 'osi', value => ...)
export function seg(id, label, options, value, pick) {
  const box = el('div', { className: 'seg', id }); box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
  const mark = v => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  for (const [v, text] of options) {
    const b = el('button', { type: 'button', textContent: text, onclick: () => { mark(v); pick(v); } });
    b.dataset.v = v; box.append(b);
  }
  mark(value);
  return box;
}

export function slider(id, label, max, value, input) {
  const r = el('input', { type: 'range', id, min: 0, max, value, oninput: () => input(+r.value) });
  return { label: el('label', { className: 'slide' }, label, r), range: r };
}

export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const store = {
  get(k, or) { try { return JSON.parse(localStorage.getItem('lab.' + k)) ?? or; } catch { return or; } },
  set(k, v) { try { localStorage.setItem('lab.' + k, JSON.stringify(v)); } catch {} }
};
