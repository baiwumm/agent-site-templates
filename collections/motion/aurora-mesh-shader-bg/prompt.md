# Build brief — Aurora Silk Interactive Mesh Shader Background

Build a single-page, zero-dependency motion demo showcasing an atmospheric WebGL silk shader
background that could sit behind a SaaS or creative-studio hero section.

## Goal and audience

Designers and developers want a drop-in ambient background effect they can preview, tune,
and copy into a project without installing packages. The demo must run from static files
(`index.html`, `styles.css`, `app.js`) using only native browser APIs and relative paths.

## Visual direction

- Deep midnight base (#070a12) with luminous silk-like ribbons in emerald, cyan, and indigo.
- Oversized geometric-sans headline ("Light woven into silk.", tight tracking, line-height
  near 0.92) in off-white, with a short lead paragraph and a small mono eyebrow label.
- Top bar: brand dot + label on the left, live FPS telemetry and renderer mode on the right
  in uppercase monospace.
- Bottom-centered floating glass control dock (rounded 20px, backdrop blur, subtle 1px white
  border, dark translucent fill) containing four pill color presets with gradient swatches
  (Aurora, Ember, Tide, Silver), two range sliders for Flow speed and Warp amplitude, and a
  high-contrast Pause/Play pill button.

## Interactions and technical requirements

1. Implement a WebGL 1.0 fragment shader with two layered domain-warping trigonometric field
   functions; mix four uniform colors and add a specular sheen term plus a soft vignette.
2. Pointer movement across the viewport updates a target pointer position; the shader bends
   the coordinate field locally around the pointer using exponential falloff, smoothed per
   frame by linear interpolation (~0.08 factor).
3. Color presets switch the four uniform colors (a/b/c/d) immediately and update
   `aria-pressed` on the preset buttons.
4. Flow slider scales time advancement (`0.10`–`2.00`); Warp slider scales noise warping
   (`0.40`–`2.40`) and redraws immediately while paused.
5. Pause/Play stops time accumulation, shows "Paused" in the FPS readout, and toggles button
   text. Pause rAF drawing work when the document is hidden.
6. Handle devicePixelRatio (cap at 1.75) on window resize and redraw cleanly.
7. Robust fallback: if WebGL context creation or shader compilation/linking fails, never
   throw or log console errors — hide the canvas and show a CSS multi-layer blurred gradient
   field matching the active preset.
8. Accessibility and responsiveness: semantic main/header/section structure, keyboard
   focus-visible rings, `aria-label` on the control group, no horizontal overflow at
   1440 / 768 / 390 px. Under `prefers-reduced-motion: reduce`, render one static frame and
   do not run continuous animation (update only on user slider/preset input).

## Acceptance checks

- Runs with no build step, relative asset paths only, zero external requests.
- No page errors, console errors, or failed resources.
- Clean layout at 1440, 768, and 390 px without horizontal overflow.
- Preset switching, speed/warp sliders, and Pause/Play all work with keyboard and pointer.
