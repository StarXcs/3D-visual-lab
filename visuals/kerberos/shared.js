// Camera positions and the dragon's voice, shared by the four Kerberos views.
import { el } from '../../core/ui.js';
import { HUES } from './dragon.js';

export const frames = {
  home: { frame: { x: 3, y: 20.5, z: 4, w: 98, h: 60 }, yaw: 0, pitch: 11 },
  h0: { frame: { x: -17, y: 28.5, z: 11, w: 46, h: 33 }, yaw: -26, pitch: 5 }, h1: { frame: { x: 0, y: 39, z: 8, w: 46, h: 33 }, yaw: 18, pitch: 3 }, h2: { frame: { x: 19, y: 30.5, z: 10, w: 46, h: 33 }, yaw: 28, pitch: 5 },
  hoard: { frame: { x: 0, y: 8, z: 11, w: 40, h: 28 }, yaw: -10, pitch: 24 }, body: { frame: { x: 0, y: 21, z: 0, w: 84, h: 56 }, yaw: -32, pitch: 9 }, you: { frame: { x: -30, y: 13, z: 20, w: 40, h: 28 }, yaw: 14, pitch: 12 }, gate: { frame: { x: 36, y: 14, z: 5, w: 52, h: 36 }, yaw: -14, pitch: 9 },
  ky: { frame: { x: -31, y: 17, z: 19, w: 26, h: 19 }, yaw: 10, pitch: 8 }, kg: { frame: { x: 0, y: 9.4, z: 10, w: 27, h: 20 }, yaw: 8, pitch: 12 }, ks: { frame: { x: 38, y: 22, z: 5, w: 28, h: 21 }, yaw: -16, pitch: 6 },
  left: { frame: { x: -16, y: 21, z: 12, w: 62, h: 46 }, yaw: -14, pitch: 9 }, mid: { frame: { x: -9, y: 26, z: 12, w: 76, h: 54 }, yaw: -6, pitch: 8 }, right: { frame: { x: 26, y: 20, z: 9, w: 60, h: 46 }, yaw: 8, pitch: 9 }, all: { frame: { x: 3, y: 20, z: 6, w: 98, h: 60 }, yaw: 2, pitch: 12 },
  rogue: { frame: { x: 4, y: 19, z: 12, w: 92, h: 58 }, yaw: 10, pitch: 14 }
};
// A line of speech over the scene.
export function speech(stage) {
  const p = el('p', { className: 'speech' }); p.setAttribute('aria-live', 'polite'); stage.append(p);
  const talk = (text, hue) => { p.textContent = text ? `“${text}”` : ''; p.style.setProperty('--k', HUES[hue] || '#ff8a4a'); p.classList.remove('in'); p.offsetWidth; if (text) p.classList.add('in'); };
  talk.remove = () => p.remove(); return talk;
}
