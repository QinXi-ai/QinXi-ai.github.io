# Xi Qin — Research & Open Source

Research portfolio for GitHub Pages. The homepage pairs a procedural WebGL nebula with a separate star field. Touch the star at the astronaut’s fingertip to send out a pulse. The lower controls pause the sky or change the flow. A 2D starfield remains available without WebGL.

Open Lab to explore the WebGL 2 torus knot, geometry, Lean and GPU demos.

Drag the shape or focus it and use the arrow keys. Space pauses the focused
canvas. F toggles an expanded view. Press / and enter T(5,7) to draw another
knot. The p and q controls accept integers from 1 to 7. A pair with a common
factor draws a link with gcd(p,q) components. Flow, Points and Wire sample
the same centerlines. The tube thickness and color are illustrative.

Reduced motion starts paused. Without WebGL 2 the knot has a static preview.
The homepage loads local fonts and the search runs in the browser.

## Content

Edit `app/portfolio.ts` for the draft links, projects and highlights. The four
earlier papers are rendered in `app/page.tsx`. The December 15, 2026 snapshot
in `app/merges.json` uses the GitHub search below, in descending merge order.
Each row holds owner/repository#number, title and UTC merge date.

```text
is:pr author:QinXi-ai is:merged is:public -user:QinXi-ai
```

## Local development

Node 22 matches the Pages workflow. Tested on Windows with 22.23.5.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The static site is emitted to `dist/client`. Pushes to `main` deploy through
GitHub Actions.
