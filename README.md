# Ahmad Mumtaz | Portfolio

Personal portfolio of Ahmad Mumtaz, Full Stack Developer (Laravel, React, Node.js, AI automation, Flutter).

Live: https://ahmad-mumtazz.github.io/Portfolio/

A scroll-driven 3D walk through courtyards, built with three.js. Each courtyard has a laptop or phone playing a real recording of one project.

- `src/page.mjs` has all the text and writes `index.html`
- `src/world.js` builds the place, `src/devices.js` the laptop and phone, `src/main.js` the camera flight
- `assets/video/` has one clip and one still per project

Build after any change in `src/`:

```
npm install
npm run build
```

The built `index.html` and `assets/site.js` are committed, so GitHub Pages serves the site as it is. Without WebGL the page falls back to a normal layout with the same content.
