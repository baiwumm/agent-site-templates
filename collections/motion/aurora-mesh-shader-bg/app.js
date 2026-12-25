const PRESETS = {
  aurora: {
    a: [0.04, 0.13, 0.2],
    b: [0.13, 0.83, 0.62],
    c: [0.24, 0.56, 0.96],
    d: [0.58, 0.4, 0.96],
  },
  ember: {
    a: [0.12, 0.04, 0.05],
    b: [0.98, 0.36, 0.14],
    c: [0.96, 0.22, 0.42],
    d: [1.0, 0.76, 0.3],
  },
  tide: {
    a: [0.02, 0.08, 0.16],
    b: [0.08, 0.64, 0.86],
    c: [0.18, 0.42, 0.98],
    d: [0.45, 0.95, 0.88],
  },
  mono: {
    a: [0.05, 0.055, 0.07],
    b: [0.78, 0.82, 0.88],
    c: [0.36, 0.4, 0.46],
    d: [0.95, 0.96, 1.0],
  },
};

const VERTEX_SOURCE = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SOURCE = `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uWarp;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;

float field(vec2 p, float t) {
  float w = sin(p.x * 1.6 + t * 0.7) * cos(p.y * 1.4 - t * 0.5);
  float w2 = sin((p.x + w * uWarp) * 2.3 - t * 0.6) * sin((p.y + w * uWarp) * 2.1 + t * 0.4);
  return sin(p.x * 2.8 + w2 * uWarp * 2.2 + t) * cos(p.y * 2.2 + w2 * uWarp * 1.8 - t * 0.8);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  vec2 pointerOffset = (uPointer - 0.5) * vec2(1.4, -1.4);
  float pointerPull = exp(-length(p - pointerOffset) * 1.8);
  p += pointerOffset * pointerPull * 0.38;

  float t = uTime * 0.35;
  float v1 = field(p * 1.5, t);
  float v2 = field(p * 2.3 + vec2(1.7, -0.8), t * 1.25 + 2.0);
  float silk = smoothstep(-0.9, 0.95, v1 * 0.6 + v2 * 0.4);

  vec3 col = mix(uColorA, uColorB, smoothstep(0.05, 0.65, silk));
  col = mix(col, uColorC, smoothstep(0.45, 0.95, silk) * 0.85);
  float sheen = pow(max(0.0, 1.0 - abs(v2 - v1)), 7.0);
  col += uColorD * sheen * 0.42;
  col += uColorD * pointerPull * 0.08;

  float vignette = smoothstep(1.25, 0.2, length((uv - 0.5) * vec2(1.25, 1.0)));
  col *= mix(0.55, 1.0, vignette);
  gl_FragColor = vec4(col, 1.0);
}
`;

const canvas = document.getElementById('silk-canvas');
const fpsEl = document.getElementById('fps-readout');
const modeEl = document.getElementById('mode-readout');
const pauseButton = document.getElementById('pause-button');
const speedInput = document.getElementById('speed-range');
const warpInput = document.getElementById('warp-range');
const speedValue = document.getElementById('speed-value');
const warpValue = document.getElementById('warp-value');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  preset: 'aurora',
  speed: Number(speedInput.value),
  warp: Number(warpInput.value),
  paused: false,
  pointer: { x: 0.5, y: 0.5 },
  targetPointer: { x: 0.5, y: 0.5 },
  time: 12,
  lastFrame: 0,
  frames: 0,
  fpsStamp: 0,
};

const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
let program = null;
let uniforms = null;

function compileShader(context, type, source) {
  const shader = context.createShader(type);
  context.shaderSource(shader, source);
  context.compileShader(shader);
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
    context.deleteShader(shader);
    return null;
  }
  return shader;
}

function initProgram(context) {
  const vs = compileShader(context, context.VERTEX_SHADER, VERTEX_SOURCE);
  const fs = compileShader(context, context.FRAGMENT_SHADER, FRAGMENT_SOURCE);
  if (!vs || !fs) return null;
  const nextProgram = context.createProgram();
  context.attachShader(nextProgram, vs);
  context.attachShader(nextProgram, fs);
  context.linkProgram(nextProgram);
  if (!context.getProgramParameter(nextProgram, context.LINK_STATUS)) return null;
  return nextProgram;
}

if (gl) {
  program = initProgram(gl);
  if (program) {
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const positionLocation = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    uniforms = {
      resolution: gl.getUniformLocation(program, 'uResolution'),
      time: gl.getUniformLocation(program, 'uTime'),
      pointer: gl.getUniformLocation(program, 'uPointer'),
      warp: gl.getUniformLocation(program, 'uWarp'),
      colorA: gl.getUniformLocation(program, 'uColorA'),
      colorB: gl.getUniformLocation(program, 'uColorB'),
      colorC: gl.getUniformLocation(program, 'uColorC'),
      colorD: gl.getUniformLocation(program, 'uColorD'),
    };
  }
}

if (!gl || !program) {
  document.body.classList.add('is-fallback');
  modeEl.textContent = 'CSS field';
} else {
  resizeCanvas();
}

function resizeCanvas() {
  if (!gl || !program) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const width = Math.max(1, Math.floor(window.innerWidth * dpr));
  const height = Math.max(1, Math.floor(window.innerHeight * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
}

function drawFrame(deltaSeconds = 0) {
  if (!gl || !program || !uniforms) return;
  resizeCanvas();
  if (!state.paused && !reducedMotionQuery.matches) {
    state.time += deltaSeconds * state.speed;
  }
  state.pointer.x += (state.targetPointer.x - state.pointer.x) * 0.08;
  state.pointer.y += (state.targetPointer.y - state.pointer.y) * 0.08;

  const palette = PRESETS[state.preset];
  gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
  gl.uniform1f(uniforms.time, state.time);
  gl.uniform2f(uniforms.pointer, state.pointer.x, state.pointer.y);
  gl.uniform1f(uniforms.warp, state.warp);
  gl.uniform3fv(uniforms.colorA, palette.a);
  gl.uniform3fv(uniforms.colorB, palette.b);
  gl.uniform3fv(uniforms.colorC, palette.c);
  gl.uniform3fv(uniforms.colorD, palette.d);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function tick(now) {
  const delta = state.lastFrame ? Math.min((now - state.lastFrame) / 1000, 0.1) : 0.016;
  state.lastFrame = now;

  if (!state.paused && !reducedMotionQuery.matches && !document.hidden) {
    drawFrame(delta);
    state.frames += 1;
    if (!state.fpsStamp) state.fpsStamp = now;
    if (now - state.fpsStamp >= 700) {
      const fps = Math.round((state.frames * 1000) / (now - state.fpsStamp));
      fpsEl.textContent = `${Math.min(fps, 120)} FPS`;
      state.frames = 0;
      state.fpsStamp = now;
    }
  }
  requestAnimationFrame(tick);
}

function syncMotionMode() {
  const still = reducedMotionQuery.matches || state.paused;
  pauseButton.textContent = state.paused ? 'Play' : 'Pause';
  pauseButton.setAttribute('aria-pressed', String(state.paused));
  if (reducedMotionQuery.matches) {
    fpsEl.textContent = 'Still';
    modeEl.textContent = 'Reduced motion';
    drawFrame(0);
  } else {
    if (modeEl.textContent === 'Reduced motion') modeEl.textContent = program ? 'WebGL 1.0' : 'CSS field';
    state.lastFrame = 0;
    state.frames = 0;
    state.fpsStamp = 0;
  }
  if (still) fpsEl.textContent = reducedMotionQuery.matches ? 'Still' : 'Paused';
}

for (const button of document.querySelectorAll('.preset')) {
  button.addEventListener('click', () => {
    state.preset = button.dataset.preset;
    document.body.dataset.activePreset = state.preset;
    for (const other of document.querySelectorAll('.preset')) {
      const active = other === button;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    }
    if (state.paused || reducedMotionQuery.matches) drawFrame(0);
  });
}

speedInput.addEventListener('input', () => {
  state.speed = Number(speedInput.value);
  speedValue.textContent = `${state.speed.toFixed(2)}×`;
});

warpInput.addEventListener('input', () => {
  state.warp = Number(warpInput.value);
  warpValue.textContent = state.warp.toFixed(2);
  if (state.paused || reducedMotionQuery.matches) drawFrame(0);
});

pauseButton.addEventListener('click', () => {
  state.paused = !state.paused;
  syncMotionMode();
  drawFrame(0);
});

window.addEventListener('pointermove', (event) => {
  state.targetPointer.x = event.clientX / window.innerWidth;
  state.targetPointer.y = event.clientY / window.innerHeight;
});

window.addEventListener('resize', () => drawFrame(0));
reducedMotionQuery.addEventListener('change', syncMotionMode);

document.body.dataset.activePreset = state.preset;
drawFrame(0);
syncMotionMode();
requestAnimationFrame(tick);
