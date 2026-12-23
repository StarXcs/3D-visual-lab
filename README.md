# 3D Visual Lab

Interactive 3D visuals for learning technical topics in the browser. Topics so far: the OSI model with TCP/IP, the inside of a desktop PC, a laptop you take apart, and Kerberos.

Plain HTML, CSS and JavaScript. There is nothing to install or build.

## What's inside

### OSI and TCP/IP

| Tab | What it does |
| --- | --- |
| **Cube** | The seven OSI layers as slices of a cube, with basics, protocols, attacks and defenses on its sides. Zoom in to open a layer or a block. |
| **Layers** | OSI and TCP/IP side by side, showing which layers match. |
| **Packet journey** | Follows one web request from laptop to server in 17 steps. |
| **Practice** | Rebuild a shuffled stack, or sort real things into the right layer. |

### Desktop PC

| Tab | What it does |
| --- | --- |
| **Explore** | Take the PC apart, then open any of its 11 parts to see the pieces inside. |
| **How it works** | Watch data, power, heat and air move while the PC starts, opens an app or saves a file. |
| **Build it** | Put the PC together in 13 steps, with the mistakes to avoid. |
| **Practice** | Find the right part from what it does or how it fails. |

### Laptop

| Tab | What it does |
| --- | --- |
| **Take apart** | Starts closed. Turn it all the way around, click the lid to open it, or turn it over, take out the screws and lift out the parts one by one. |
| **Exploded** | Every layer of the laptop floating above the next. |
| **Practice** | Find the part behind a real laptop problem. |

### Kerberos

Kerberos as a three-headed dragon. Each head does one check, and each color is a key.

| Tab | What it does |
| --- | --- |
| **Guardian** | Open each head, the hoard, the gate and the keys to see what they stand for in Active Directory. |
| **Tickets** | Follows one sign-in from password to open file share in 12 steps. |
| **Attacks** | Seven attacks, why they work, how to spot them and how to stop them. |
| **Be the dragon** | Check visitors one by one. Let them in or breathe fire. |

Switch topics with the title at the top left.

## Run it

The page has to come from a local web server. Opening `index.html` directly will not work, because browsers block JavaScript modules loaded from a file.

**VS Code:** install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

**Python:** run this in the project folder, then open http://localhost:8000

```
python -m http.server 8000
```

The Cube tab and the Desktop PC, Laptop and Kerberos topics need a browser with WebGL 2, which current versions of Chrome, Edge, Firefox and Safari have.

## Project layout

```
index.html            Page shell
core/
  app.js              Tabs, search and loading of visuals
  scene.js            3D engine for simple labeled blocks (CSS)
  blocks.js           3D engine for glossy blocks (WebGL)
  studio.js           3D engine for detailed scenes (WebGL)
  viewer.js           Camera, labels and input for studio.js scenes
  ui.js               Shared buttons, sliders and storage
  style.css           Shared styles
visuals/
  index.js            List of every visual
  osi/                The OSI and TCP/IP visuals and their data
  pc/                 The desktop PC: model.js is the shapes, data.js the text
  laptop/             The laptop: model.js is the shapes, data.js the text
  kerberos/           The dragon: dragon.js is the shapes, data.js the text
```

To change the wording, edit `visuals/osi/data.js`, `visuals/osi/cube-data.js`, `visuals/pc/data.js`, `visuals/laptop/data.js` and `visuals/kerberos/data.js`.

## Add a visual

1. Create a file, for example `visuals/tls/handshake.js`:

   ```js
   export function mount({ scene, bar, panel, tint }) {
     scene.box({ w: 200, h: 60, d: 120, color: '#1d62d8', text: 'Client Hello' });
     scene.frame({ w: 400, h: 300 });
     tint('#1a55bb');
     panel.innerHTML = '<h2>TLS handshake</h2><p>The client says hello first.</p>';
   }
   ```

2. Add it to the `topics` list in `visuals/index.js`:

   ```js
   {
     id: 'tls', group: 'Security', title: 'TLS',
     views: [
       { id: 'handshake', title: 'Handshake', about: 'How a secure connection starts', load: () => import('./tls/handshake.js') }
     ]
   }
   ```

The tab, the search entry and the link (`#tls-handshake`) appear on their own.
