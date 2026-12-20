# The Hardware Exhibition

A first-person 3D portfolio for **Diptadip Barai**, embedded firmware and hardware engineer.
Visitors walk through an exhibition hall where each booth is a real project, and click a booth's signboard to read what was built and which skills it used.

## Run it

No build step. Serve the folder with any static server and open it in a browser:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk also works in most browsers.

## Controls

- **W A S D / arrow keys**: walk (left/right arrows turn)
- **Drag**: look around
- **Click a signboard**: read the booth
- **Esc**: close the signboard
- On-screen buttons: step and turn

## Files

| File | What it is |
|---|---|
| `index.html` | Page layout, HUD, intro and signboard card |
| `style.css` | Styles |
| `booths.js` | **Booth content**: edit this to change projects, text, colours and props |
| `main.js` | Three.js scene, movement, clicking signboards |
| `vendor/three.min.js` | three.js r149 (MIT, see `vendor/three-LICENSE.txt`) |
| `design/` | The original design-canvas versions (exhibition and arcade concepts) |

## Ideas for later

- Real project photos on booth walls
- Touch controls for phones
- Brighter gallery lighting option
- Link the Resume button to a hosted PDF
- Deploy with GitHub Pages (Settings → Pages → deploy from `main`)
# rito-s-portfolio
# rito-s-portfolio
