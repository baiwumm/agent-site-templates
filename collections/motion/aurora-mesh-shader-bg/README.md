# Aurora Silk — Interactive Mesh Shader Background

A zero-dependency WebGL fragment-shader background that renders flowing aurora silk ribbons
using layered trigonometric noise and domain warping. Built as a standalone motion layer you
can drop behind a hero section or landing page.

## What it is

- Full-viewport WebGL 1.0 canvas with a custom GLSL fragment shader.
- Pointer proximity bends the flow field locally (with smooth spring-like interpolation).
- Four color field presets: **Aurora**, **Ember**, **Tide**, and **Silver**.
- Live controls for flow speed (`0.10×`–`2.00×`), warp amplitude (`0.40`–`2.40`), and Pause/Play.

## Run it

No build step is needed. Open `index.html` directly, or from the repository root run
`npm run build -- --slug motion/aurora-mesh-shader-bg` and serve `_site/` with `npm run preview`.

The live demo is published at `https://vibe.baiwumm.com/motion/aurora-mesh-shader-bg/`.

## Assets and credit

All code and GLSL shader math are original and released under MIT. Typography uses local
system font stacks; there are no external fonts, images, or network requests.

## Known limits

Requires WebGL for the shader path; if WebGL is unavailable or shader compilation fails,
the page falls back to a blurred multi-layer CSS gradient field. Under
`prefers-reduced-motion: reduce` it renders a single still frame and disables continuous
animation and FPS counting.
