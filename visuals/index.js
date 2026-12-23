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
  },
  {
    id: 'pc', group: 'Hardware', title: 'Desktop PC',
    views: [
      { id: 'explore', title: 'Explore', about: 'Take a PC apart, open each part and see what is inside', load: () => import('./pc/explore.js') },
      { id: 'works', title: 'How it works', about: 'Watch data, power and air move when you press power or open an app', load: () => import('./pc/works.js') },
      { id: 'build', title: 'Build it', about: 'Put a PC together in 13 steps, with the mistakes to avoid', load: () => import('./pc/build.js') },
      { id: 'practice', title: 'Practice', about: 'Find the right part from what it does or how it fails', load: () => import('./pc/practice.js') }
    ]
  },
  {
    id: 'laptop', group: 'Hardware', title: 'Laptop',
    views: [
      { id: 'explore', title: 'Take apart', about: 'Open the lid, turn it over and take it apart piece by piece', load: () => import('./laptop/explore.js') },
      { id: 'exploded', title: 'Exploded', about: 'Every layer of a laptop floating above the next', load: () => import('./laptop/exploded.js') },
      { id: 'practice', title: 'Practice', about: 'Find the part behind a real laptop problem', load: () => import('./laptop/practice.js') }
    ]
  },
  {
    id: 'kerberos', group: 'Security', title: 'Kerberos',
    views: [
      { id: 'guardian', title: 'Guardian', about: 'Meet the three-headed dragon: what each head checks and which key it holds', load: () => import('./kerberos/guardian.js') },
      { id: 'tickets', title: 'Tickets', about: 'Follow one sign-in from password to open gate, step by step', load: () => import('./kerberos/tickets.js') },
      { id: 'attacks', title: 'Attacks', about: 'Seven Kerberos attacks, how to spot them and how to stop them', load: () => import('./kerberos/attacks.js') },
      { id: 'practice', title: 'Be the dragon', about: 'Tickets arrive. Let them in or breathe fire', load: () => import('./kerberos/practice.js') }
    ]
  }
];
