# 3D Visual Lab

Interactive 3D visuals for learning technical topics in the browser. The first topic is the OSI model and the TCP/IP stack.

Plain HTML, CSS and JavaScript. There is nothing to install or build.

## What's inside

| Tab | What it does |
| --- | --- |
| **Cube** | The seven OSI layers as slices of a cube, with basics, protocols, attacks and defenses on its sides. Zoom in to open a layer or a block. |
| **Layers** | OSI and TCP/IP side by side, showing which layers match. |
| **Packet journey** | Follows one web request from laptop to server in 17 steps. |
| **Practice** | Rebuild a shuffled stack, or sort real things into the right layer. |

## Run it

The page has to come from a local web server. Opening `index.html` directly will not work, because browsers block JavaScript modules loaded from a file.

**VS Code:** install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

**Python:** run this in the project folder, then open http://localhost:8000

```
python -m http.server 8000
```

The Cube tab needs a browser with WebGL 2, which current versions of Chrome, Edge, Firefox and Safari have.

## Project layout

```
index.html            Page shell
core/
  app.js              Tabs, search and loading of visuals
  scene.js            3D engine for simple labeled blocks (CSS)
  blocks.js           3D engine for glossy blocks (WebGL)
  ui.js               Shared buttons, sliders and storage
  style.css           Shared styles
visuals/
  index.js            List of every visual
  osi/                The OSI and TCP/IP visuals and their data
```

To change the wording, edit `visuals/osi/data.js` and `visuals/osi/cube-data.js`.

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
