import { seg, slider, el } from '../../core/ui.js';
import { groups, layers, groupOf } from './data.js';

const H = 42, GAP = 5, W = 176, D = 100, STEP = 340, FRONT = D / 2 + 46;
const mid = n => (n - 1) * (H + GAP) + H / 2;
const nodes = [['pc', 'Your laptop', 7], ['sw', 'Switch', 2], ['rt', 'Router', 3], ['srv', 'Web server', 7]].map(([id, name, top], i) => ({ id, name, top, x: (i - 1.5) * STEP }));
const at = id => nodes.find(n => n.id === id);

// The pieces of the frame, in the order they are drawn. late = after the router rewrote them.
const parts = [
  { id: 'eth', tag: 'ETH', w: 48, layer: 2, val: 'To: router’s MAC. From: laptop’s MAC', late: 'To: next hop’s MAC. From: router’s MAC' },
  { id: 'ip', tag: 'IP', w: 40, layer: 3, val: '192.168.1.20 to 203.0.113.10, TTL 64', late: '198.51.100.7 to 203.0.113.10, TTL 63' },
  { id: 'tcp', tag: 'TCP', w: 46, layer: 4, val: 'Port 51514 to port 443' },
  { id: 'tls', tag: 'TLS', w: 46, layer: 6, val: 'Marks the data as encrypted' },
  { id: 'data', tag: 'DATA', w: 72, layer: 7, val: 'GET / (the page you asked for)' },
  { id: 'fcs', tag: 'FCS', w: 46, layer: 2, val: 'Checksum that reveals damage' }
];
const DATA = ['data'], LOCKED = ['tls', 'data'], SEG = ['tcp', ...LOCKED], PKT = ['ip', ...SEG], FRAME = ['eth', ...PKT, 'fcs'];
const steps = [
  { on: 'pc', l: 7, has: DATA, unit: 'Data', t: 'You open a web page', p: 'Your browser writes a request: GET /. DNS has already found the server and a connection is open. Everything from here on is packaging.' },
  { on: 'pc', l: 6, has: LOCKED, unit: 'Data', t: 'The request gets locked', p: 'TLS encrypts it so nobody on the way can read it. Courses file this under Presentation. In real life the browser does it.' },
  { on: 'pc', l: 5, has: LOCKED, unit: 'Data', t: 'The conversation is tracked', p: 'Session keeps this exchange apart from your other tabs. No header is added, which is one reason TCP/IP folds 5, 6 and 7 into one layer.' },
  { on: 'pc', l: 4, has: SEG, unit: 'Segment', t: 'Transport adds ports', p: 'TCP adds port 443, so the server knows this is for its web service, and sequence numbers, so nothing goes missing.' },
  { on: 'pc', l: 3, has: PKT, unit: 'Packet', t: 'Network adds IP addresses', p: 'Where it came from and where it must end up. The destination IP stays the same for the whole trip.' },
  { on: 'pc', l: 2, has: FRAME, unit: 'Frame', t: 'Data Link adds MAC addresses', p: 'A header goes on the front and a checksum on the end. The destination MAC is your router, not the server, because MACs only reach the next stop.' },
  { wire: ['pc', 'sw'], l: 1, has: FRAME, unit: 'Bits', t: 'Physical sends the signals', p: 'Every 1 and 0 becomes voltage, light or radio and leaves the laptop. Tall blocks are 1s, short blocks are 0s.' },
  { on: 'sw', l: 2, has: FRAME, unit: 'Frame', t: 'The switch reads the MAC', p: 'It checks the destination MAC, picks the right port and passes the frame on unchanged. It does not need the IP address.' },
  { on: 'rt', l: 3, has: PKT, late: 1, unit: 'Packet', t: 'The router opens the frame', p: 'It drops the old frame, reads the destination IP and picks the next hop. TTL goes down by one, and NAT swaps your private IP for a public one.' },
  { on: 'rt', l: 2, has: FRAME, late: 1, unit: 'Frame', t: 'The router builds a new frame', p: 'Same packet, new MAC addresses for the next hop. This repeats at every router on the way.' },
  { wire: ['rt', 'srv'], l: 1, has: FRAME, late: 1, unit: 'Bits', t: 'Signals again', p: 'The server receives the 1s and 0s. From here it does everything in reverse, bottom to top.' },
  { on: 'srv', l: 2, has: PKT, late: 1, unit: 'Frame opened', t: 'The frame comes off', p: 'The checksum matches and the MAC is the server’s own, so Data Link removes its wrapping and hands up the packet.' },
  { on: 'srv', l: 3, has: SEG, late: 1, unit: 'Packet opened', t: 'The IP header comes off', p: 'The destination IP is this server, so the packet has arrived. Network hands up the segment.' },
  { on: 'srv', l: 4, has: LOCKED, late: 1, unit: 'Segment opened', t: 'Port 443 means the web service', p: 'TCP puts the segments in order, confirms they arrived and gives the data to the program listening on 443.' },
  { on: 'srv', l: 5, has: LOCKED, late: 1, unit: 'Data', t: 'Matched to your conversation', p: 'The server ties the data to the session it already has open with you.' },
  { on: 'srv', l: 6, has: DATA, late: 1, unit: 'Data', t: 'The request is unlocked', p: 'TLS decrypts it with the key both sides agreed on earlier.' },
  { on: 'srv', l: 7, has: DATA, late: 1, unit: 'Data', t: 'The server reads GET /', p: 'It builds the page and sends it back the same way: down its stack, across the network and up yours.' }
];

export function mount({ scene, bar, panel, tint }) {
  let i = 0, model = 'osi', whole = scene.stage.clientWidth > 700, timer = 0;
  scene.floor({ w: 1700, d: 620 });
  const slabs = [];
  for (const n of nodes) {
    for (const l of layers.slice(0, n.top)) slabs.push({ n, on: [l.n], model: 'osi', box: scene.box({ x: n.x, y: mid(l.n), w: W, h: H, d: D, size: 25, color: groupOf(l.n).color, text: `<small>${l.n}</small>${l.name}`, side: l.n }) });
    for (const g of groups.filter(g => g.osi[0] <= n.top)) slabs.push({ n, on: g.osi, model: 'tcp', box: scene.box({ x: n.x, y: (mid(g.osi[0]) + mid(g.osi.at(-1))) / 2, w: W, h: g.osi.length * (H + GAP) - GAP, d: D, size: 25, color: g.color, text: g.name, s: 0 }) });
    scene.sign(n.name, { x: n.x, y: n.top * (H + GAP) + 24 });
  }
  nodes.slice(1).forEach(n => scene.box({ x: n.x - STEP / 2, y: mid(1), w: STEP - W, h: 9, d: 9, color: '#8d9196' }));
  const piece = Object.fromEntries(parts.map(p => [p.id, scene.box({ w: p.w, h: 38, d: 38, size: 22, s: 0, color: groupOf(p.layer).color, text: p.tag })]));
  const BITS = '1011001110100'.split('');
  const bits = BITS.map(b => scene.box({ w: 8, h: b === '1' ? 34 : 14, d: 18, s: 0, color: groups[0].color }));

  function go(to, first) {
    const s = steps[i = Math.max(0, Math.min(steps.length - 1, to))];
    // The packet rides just below the block it is at, so the layer name stays readable.
    const x = s.wire ? (at(s.wire[0]).x + at(s.wire[1]).x) / 2 : at(s.on).x, y = mid(s.l) - (s.wire ? 0 : 26);
    for (const b of slabs) {
      b.box.set({ s: b.model === model ? 1 : 0 }, { ms: 300, jump: first });
      b.box.dim(!(b.on.includes(s.l) && (s.wire ? s.wire.includes(b.n.id) : b.n.id === s.on)));
    }
    // Lay the pieces out in a row, centred on the packet. Ones that leave lift off and shrink.
    const shown = parts.filter(p => s.has.includes(p.id)), width = shown.reduce((a, p) => a + p.w + 3, -3);
    let left = x - width / 2;
    for (const p of parts) {
      const b = piece[p.id], stay = s.has.includes(p.id) && !s.wire;
      if (stay) {
        if (!b.pos.s) b.set({ x: left + p.w / 2, y: y + 70, z: FRONT }, { jump: true });
        b.set({ x: left + p.w / 2, y, z: FRONT, s: 1 }, { ms: 750 });
        left += p.w + 3;
      } else if (b.pos.s) b.set(s.wire ? { x, y, z: 0, s: 0 } : { y: b.pos.y + 80, s: 0 }, { ms: 500 });
    }
    const from = s.wire && at(s.wire[0]).x + W / 2;
    bits.forEach((b, k) => {
      if (!s.wire) return b.set({ s: 0 }, { ms: 200 });
      b.set({ x: from, y, s: 0 }, { jump: true });
      b.set({ x: from + (STEP - W) * (bits.length - k - .5) / bits.length, s: 1 }, { ms: 900, delay: k * 60 });
    });
    look(s, x, y);
    write(s);
    range.value = i; prev.disabled = !i; next.disabled = i === steps.length - 1;
    if (i === steps.length - 1) stop();
  }

  function look(s, x, y) {
    if (whole) scene.frame({ y: 165, w: 1400, h: 480 });
    else scene.frame({ x, y: Math.min(Math.max(y + 34, 80), 270), z: 40, w: 380, h: 270 });
  }

  function write(s) {
    const g = groupOf(s.l);
    tint(g.deep);
    const rows = parts.filter(p => s.has.includes(p.id));
    panel.innerHTML = `<p class="meta">Step ${i + 1} of ${steps.length}. OSI ${s.l}, TCP/IP ${g.name}</p><h2>${s.t}</h2><p>${s.p}</p>
      <h3>${s.unit}: ${s.unit.includes('opened') ? 'what is left' : 'what it holds now'}</h3><ol class="wrap">${rows.map(p => `<li><b style="--c:${groupOf(p.layer).color}">${p.tag}</b><span>${p.id === 'data' && s.has.includes('tls') ? 'Your request, scrambled' : s.late && p.late || p.val}</span></li>`).join('')}</ol>`;
    panel.scrollTop = 0;
  }

  const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
  const start = () => { if (i === steps.length - 1) go(0); timer = setInterval(() => go(i + 1), 4800); play.textContent = 'Pause'; };
  const by = d => { stop(); go(i + d); };
  const btn = (id, text, fn, className = '') => el('button', { id, type: 'button', textContent: text, onclick: fn, className });
  const prev = btn('prev', 'Back', () => by(-1)), next = btn('next', 'Next', () => by(1)), play = btn('play', 'Play', () => timer ? stop() : (go(i + 1), i < steps.length - 1 && start()), 'main');
  const { range } = slider('step', '', steps.length - 1, 0, v => { stop(); go(v); });
  range.className = 'full'; range.setAttribute('aria-label', 'Step');
  bar.append(range, el('div', { className: 'play' }, prev, play, next), seg('model', 'Model', [['osi', 'OSI'], ['tcp', 'TCP/IP']], model, v => { model = v; go(i); }),
    seg('camera', 'Camera', [['near', 'Follow'], ['far', 'Whole path']], whole ? 'far' : 'near', v => { whole = v === 'far'; go(i); }));

  scene.frame({ yaw: 20, pitch: 15, w: 380, h: 270 });
  go(0, true);
  return { unmount: stop, key(e) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); by(d); } } };
}
