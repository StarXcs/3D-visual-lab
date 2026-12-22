// The 3D engine every visual shares: boxes, signs, a floor and an orbit camera.
// Units are pixels at zoom 1. x goes right, y goes up, z comes towards you.
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const make = (cls, parent) => { const e = document.createElement('div'); e.className = cls; parent.append(e); return e; };

export class Scene {
  constructor(stage) {
    this.stage = stage;
    this.world = make('world', stage);
    this.now = { yaw: 24, pitch: 16, zoom: .1, x: 0, y: 0, z: 0 };
    this.to = { ...this.now };
    this.home = { yaw: 24, pitch: 16 };
    this.view = { w: 500, h: 400 };
    this.user = 1;
    this.taps = new Map();
    this.#input();
    new ResizeObserver(() => { this.#fit(); this.#jump(); }).observe(stage);
  }

  clear() { this.world.replaceChildren(); this.taps.clear(); this.user = 1; this.fresh = true; this.onReset?.(); }

  // Point the camera at x,y,z so that a w by h area fits the stage.
  frame({ yaw, pitch, ...view }) {
    Object.assign(this.view, { x: 0, y: 0, z: 0 }, view);
    if (yaw !== undefined) this.home.yaw = this.to.yaw = yaw;
    if (pitch !== undefined) this.home.pitch = this.to.pitch = pitch;
    this.#fit();
    if (this.fresh) { this.fresh = false; this.#jump(); } else this.#run();
  }
  reset() { this.user = 1; Object.assign(this.to, this.home); this.#fit(); this.#run(); this.onReset?.(); }

  // Add a block. onTap makes it a button. Returns { set, text, dim, el }.
  box({ x = 0, y = 0, z = 0, s = 1, w, h, d, color, text = '', side = '', size, onTap, name, ghost }) {
    const el = make('box' + (ghost ? ' ghost' : ''), this.world), pos = { x, y, z, s };
    el.style.setProperty('--c', color);
    if (size) el.style.setProperty('--fs', size + 'px');
    const face = (cls, fw, fh, turn, out) => {
      const f = make('face ' + cls, el);
      f.style.cssText = `width:${fw}px;height:${fh}px;left:${-fw / 2}px;top:${-fh / 2}px;transform:${turn} translateZ(${out}px)`;
      return f;
    };
    const front = face('front', w, h, '', d / 2), back = face('back', w, h, 'rotateY(180deg)', d / 2);
    const left = face('left', d, h, 'rotateY(-90deg)', w / 2), right = face('right', d, h, 'rotateY(90deg)', w / 2);
    face('top-face', w, d, 'rotateX(90deg)', h / 2);
    const api = {
      el, pos,
      text(t, sideText = side) { front.innerHTML = back.innerHTML = t; left.textContent = right.textContent = sideText; },
      dim(on) { el.classList.toggle('dim', on); },
      // Move or scale. ms sets the speed, delay staggers, jump skips the animation.
      set(p, { ms = 600, delay = 0, jump = false } = {}) {
        Object.assign(pos, p);
        el.style.setProperty('--ms', ms + 'ms');
        el.style.transitionDelay = delay + 'ms';
        if (jump) el.style.transition = 'none';
        el.style.transform = `translate3d(${pos.x}px,${-pos.y}px,${pos.z}px) scale3d(${pos.s || .001},${pos.s || .001},${pos.s || .001})`;
        el.style.pointerEvents = pos.s ? '' : 'none';
        if (onTap) el.tabIndex = pos.s ? 0 : -1;
        if (jump) { el.offsetWidth; el.style.transition = ''; }
      },
      name(t) { el.setAttribute('aria-label', t); }
    };
    api.text(text);
    api.set({}, { jump: true });
    if (onTap) {
      el.classList.add('tap'); el.setAttribute('role', 'button'); api.name(name || front.textContent);
      this.taps.set(el, onTap);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } });
    }
    return api;
  }

  // Text that always faces the viewer.
  sign(text, { x = 0, y = 0, z = 0 }) {
    const el = make('sign', this.world), t = document.createElement('span');
    t.textContent = text; el.append(t);
    const set = p => { Object.assign(pos, p); el.style.transform = `translate3d(${pos.x}px,${-pos.y}px,${pos.z}px) rotateY(calc(var(--yaw)*-1deg)) rotateX(calc(var(--pitch)*1deg))`; };
    const pos = { x, y, z }; set({});
    return { el, set };
  }

  // A soft disc on the floor so blocks look planted.
  floor({ x = 0, y = 0, z = 0, w, d }) {
    const el = make('pad', this.world), i = document.createElement('i');
    i.style.cssText = `width:${w}px;height:${d}px;left:${-w / 2}px;top:${-d / 2}px`;
    el.append(i);
    el.style.transform = `translate3d(${x}px,${-y}px,${z}px) rotateX(90deg)`;
  }

  #fit() {
    const { clientWidth: W, clientHeight: H } = this.stage, v = this.view;
    if (!W || !H) return;
    Object.assign(this.to, { zoom: Math.min(W / v.w, (H - 30) / v.h, 1.6) * this.user, x: v.x || 0, y: v.y || 0, z: v.z || 0 });
  }
  #jump() { Object.assign(this.now, this.to); this.#draw(); }
  #draw() {
    const c = this.now, s = this.world.style;
    s.transform = `scale3d(${c.zoom},${c.zoom},${c.zoom}) rotateX(${-c.pitch}deg) rotateY(${c.yaw}deg) translate3d(${-c.x}px,${c.y}px,${-c.z}px)`;
    this.stage.style.perspective = 1700 * c.zoom + 'px'; // scales with zoom, so every screen size sees the same shape
    s.setProperty('--yaw', c.yaw); s.setProperty('--pitch', c.pitch);
  }
  #run() {
    if (calm.matches) return this.#jump();
    if (this.raf) return;
    let last = performance.now();
    const tick = t => {
      const k = 1 - Math.exp(-(t - last) / 110); last = t;
      let moving = false;
      for (const key in this.to) {
        const gap = this.to[key] - this.now[key];
        if (Math.abs(gap) > (key === 'zoom' ? .001 : .05)) { this.now[key] += gap * k; moving = true; } else this.now[key] = this.to[key];
      }
      this.#draw();
      this.raf = moving ? requestAnimationFrame(tick) : 0;
    };
    this.raf = requestAnimationFrame(tick);
  }

  #input() {
    const st = this.stage, on = new Map();
    let moved = 0, pinch = 0;
    const spread = () => { const [a, b] = [...on.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const zoomBy = f => { this.user = clamp(this.user * f, .5, 3.5); this.#fit(); this.onTurn?.(); this.#run(); };
    st.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      on.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (on.size === 1) moved = 0; else if (on.size === 2) { pinch = spread(); moved = 99; }
      try { st.setPointerCapture(e.pointerId); } catch {}
    });
    st.addEventListener('pointermove', e => {
      const p = on.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (on.size === 2) { const s = spread(); if (pinch) zoomBy(s / pinch); pinch = s; return; }
      if (moved < 7) return;
      this.to.yaw += dx * .45;
      this.to.pitch = clamp(this.to.pitch + dy * .3, 0, 75);
      this.onTurn?.();
      this.#run();
    });
    const up = e => {
      if (!on.delete(e.pointerId) || e.type !== 'pointerup' || moved >= 7) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('.box');
      this.taps.get(hit)?.();
    };
    st.addEventListener('pointerup', up);
    st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * .0015)); }, { passive: false });
  }
}
