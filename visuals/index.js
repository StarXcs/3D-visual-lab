// The list of every visual. To add one:
//   1. Make a file such as visuals/tls/handshake.js that exports mount({ scene, bar, panel, tint }).
//        scene  - box(), sign(), floor(), frame() from core/scene.js
//        bar    - where controls go (helpers in core/ui.js)
//        panel  - where the explanation goes; tint(color) sets its colour
//      It may return { unmount(), key(event) }.
//   2. Add a line below. The tabs, search list and link (#topic-view) appear by themselves,
//      and the file only downloads when someone opens it.
export const topics = [
  {
    id: 'osi', group: 'Networking', title: 'OSI and TCP/IP',
    views: [
      { id: 'cube', title: 'Cube', about: 'Every layer, protocol, attack and defense in one cube you zoom into', load: () => import('./osi/cube.js') },
      { id: 'layers', title: 'Layers', about: 'Both models side by side, and which layers match', load: () => import('./osi/layers.js') },
      { id: 'journey', title: 'Packet journey', about: 'Follow a web request from laptop to server', load: () => import('./osi/journey.js') },
      { id: 'practice', title: 'Practice', about: 'Rebuild the stack, then sort real things into layers', load: () => import('./osi/practice.js') }
    ]
  }
];
