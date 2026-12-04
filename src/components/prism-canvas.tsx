import { useEffect, useRef } from "react";

interface PrismCanvasProps {
  theme: "light" | "dark";
  /** Normalized focal position inside the card (0..1, top-left origin). */
  focal?: { x: number; y: number };
}

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Replicates visualriffs.dev/prism optical dispersion:
// Irregularly scattered particles in upper-hemisphere polar space,
// stretched radially into continuous rainbow needles (ZoomBlur, negative dispersion)
// and blended into soft chromatic halos at the rim (AngularBlur, positive dispersion).
const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform vec2 u_focal;
uniform float u_time;
uniform float u_isLight;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float ign(vec2 px) {
  return fract(52.9829189 * fract(px.x * 0.06711056 + px.y * 0.00583715));
}

// Vivid optical glass spectrum LUT
vec3 spectrum(float t) {
  float x = clamp(t, 0.0, 1.0) * 6.0;
  vec3 c0 = vec3(1.00, 0.12, 0.08); // ruby red
  vec3 c1 = vec3(1.00, 0.56, 0.04); // warm amber
  vec3 c2 = vec3(0.95, 0.88, 0.10); // solar gold
  vec3 c3 = vec3(0.06, 0.88, 0.45); // emerald green
  vec3 c4 = vec3(0.04, 0.78, 0.98); // electric cyan
  vec3 c5 = vec3(0.16, 0.34, 1.00); // deep cobalt
  vec3 c6 = vec3(0.76, 0.16, 0.96); // violet

  if (x < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, x));
  if (x < 2.0) return mix(c1, c2, smoothstep(0.0, 1.0, x - 1.0));
  if (x < 3.0) return mix(c2, c3, smoothstep(0.0, 1.0, x - 2.0));
  if (x < 4.0) return mix(c3, c4, smoothstep(0.0, 1.0, x - 3.0));
  if (x < 5.0) return mix(c4, c5, smoothstep(0.0, 1.0, x - 4.0));
  return mix(c5, c6, smoothstep(0.0, 1.0, x - 5.0));
}

// Sparse organic dots in polar space (non-periodic across cells to avoid concentric rings)
float particleLayer(vec2 polar, float cols, float rows, float seedOffset) {
  float u = polar.x;
  float v = polar.y;
  if (u <= 0.0 || u >= 1.0 || v <= 0.01 || v >= 1.25) return 0.0;

  float horizon = smoothstep(0.0, 0.09, u) * smoothstep(1.0, 0.91, u);
  float radialEnv = smoothstep(0.015, 0.09, v) * smoothstep(1.18, 0.18, v);

  vec2 grid = vec2(u * cols, v * rows);
  vec2 cell = floor(grid);
  float sum = 0.0;

  for (int iy = -1; iy <= 1; iy++) {
    for (int ix = -1; ix <= 1; ix++) {
      vec2 c = cell + vec2(float(ix), float(iy));
      if (c.x < 0.0 || c.x >= cols) continue;

      vec2 rnd = hash22(c + seedOffset);
      // Sparse occupancy so individual rainbow streaks stand apart cleanly
      if (rnd.x < 0.56) continue;

      float speed = 0.045 * (0.4 + 1.1 * rnd.y);
      float drift = fract(rnd.y * 3.17 - u_time * speed);
      float angJitter = 0.15 + 0.70 * fract(rnd.x * 7.13);
      vec2 center = vec2(c.x + angJitter, c.y + drift);

      vec2 d = abs(grid - center);
      float dotR = 0.24 + 0.12 * fract(rnd.x * 13.7);
      float dot = smoothstep(dotR, dotR * 0.15, d.x) * smoothstep(dotR * 0.95, dotR * 0.12, d.y);

      float phase = hash12(c + seedOffset * 2.1) * 6.283185;
      float twinkle = 0.35 + 0.65 * (0.5 + 0.5 * sin(u_time * 1.9 + phase));
      sum += dot * twinkle * (0.55 + 0.45 * fract(rnd.y * 5.3));
    }
  }

  return sum * horizon * radialEnv;
}

float samplePolarField(vec2 polar) {
  // Two non-harmonic octaves break any circular/ring regularity
  float p1 = particleLayer(polar, 29.0, 5.5, 11.7);
  float p2 = particleLayer(polar, 43.0, 8.3, 47.3) * 0.85;
  return clamp(p1 + p2, 0.0, 1.5);
}

vec2 toPolar(vec2 p) {
  float ang = atan(-p.y, p.x); // 0 = right, PI/2 = straight up, PI = left
  float u = ang / 3.14159265;
  float r = length(p);
  return vec2(u, r);
}

vec3 zoomDispersion(vec2 p, float dither) {
  const int TAPS = 24;
  vec3 acc = vec3(0.0);
  float wSum = 0.0;

  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) + dither * 0.65) / float(TAPS - 1);
    // Stretch radially around focal center so dots elongate into spectral needles
    float scale = mix(0.48, 1.62, t);
    float s = samplePolarField(toPolar(p * scale));

    // Smooth bell weight + vivid per-tap spectral tint
    float bell = sin(t * 3.14159265);
    vec3 tint = spectrum(1.0 - t);
    acc += tint * s * bell;
    wSum += bell;
  }

  return (acc / max(wSum, 0.001)) * 4.4;
}

vec3 angularBloom(vec2 p, float dither, float outerMask) {
  if (outerMask <= 0.001) return vec3(0.0);
  const int TAPS = 14;
  vec3 acc = vec3(0.0);
  float wSum = 0.0;
  float spread = 0.44 * outerMask;

  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) + dither * 0.5) / float(TAPS - 1);
    float a = (t - 0.5) * spread;
    float ca = cos(a);
    float sa = sin(a);
    vec2 rp = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);

    float s = samplePolarField(toPolar(rp * 0.82)) * 0.65
            + samplePolarField(toPolar(rp * 1.18)) * 0.65
            + samplePolarField(toPolar(rp * 1.48)) * 0.45;

    float lumW = 1.0 + 1.8 * s * s;
    acc += spectrum(t) * s * lumW;
    wSum += lumW;
  }

  return (acc / max(wSum, 0.001)) * 3.2;
}

vec3 prismRender(vec2 fragCoord) {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 focalAspect = vec2(u_focal.x * aspect, u_focal.y);
  vec2 p = vec2(uv.x * aspect, uv.y) - focalAspect;

  // Compress vertical distance slightly so the full rainbow arc blooms cleanly inside the headroom
  vec2 pOptic = vec2(p.x * 1.08, p.y * 1.55);
  float r = length(pOptic);
  float dither = ign(fragCoord) - 0.5;

  vec3 needles = zoomDispersion(pOptic, dither);
  float outerMask = smoothstep(0.16, 0.72, r);
  vec3 halo = angularBloom(pOptic, dither, outerMask);

  // Inner rays crisp, outer rim dissolves smoothly into chromatic aura
  vec3 col = mix(needles, needles * 0.35 + halo * 0.95, outerMask * 0.82);

  // Subtle bright convergence glow just above the logo medallion
  float horizonMask = smoothstep(0.055, -0.04, p.y);
  float coreSpark = exp(-r * 7.0) * 0.32 * horizonMask;
  col += vec3(0.82, 0.90, 1.0) * coreSpark;

  // Gentle organic fade toward card perimeter so edges never chop abruptly
  float edgeFade = smoothstep(0.0, 0.11, uv.y)
                 * smoothstep(0.0, 0.07, uv.x)
                 * smoothstep(1.0, 0.91, uv.x);
  col *= horizonMask * smoothstep(1.25, 0.32, r) * edgeFade;

  // Filmic tone curve preserving color saturation
  vec3 c = max(col - 0.004, 0.0);
  vec3 tone = (c * (6.2 * c + 0.5)) / (c * (6.2 * c + 1.7) + 0.06);
  return pow(clamp(tone, 0.0, 1.0), vec3(1.08));
}

void main() {
  vec3 rays = prismRender(gl_FragCoord.xy);
  float strength = clamp(max(rays.r, max(rays.g, rays.b)), 0.0, 1.0);

  if (u_isLight > 0.5) {
    // Normalize chroma so light mode refracts pure vivid glass color without graying out #fcfcfc
    vec3 pureChroma = clamp(rays / max(strength, 0.001), 0.0, 1.0);
    // Slightly deepen yellow/cyan luminance for crisp contrast on bone-white paper
    pureChroma = mix(pureChroma, pureChroma * vec3(0.88, 0.78, 0.95), 0.35);
    outColor = vec4(pureChroma, strength * 0.52);
  } else {
    outColor = vec4(rays, strength * 0.96);
  }
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function PrismCanvas({ theme, focal = { x: 0.24, y: 0.26 } }: PrismCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const focalRef = useRef(focal);
  const themeRef = useRef(theme);
  focalRef.current = focal;
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const locPos = gl.getAttribLocation(prog, "a_pos");
    const locRes = gl.getUniformLocation(prog, "u_res");
    const locFocal = gl.getUniformLocation(prog, "u_focal");
    const locTime = gl.getUniformLocation(prog, "u_time");
    const locLight = gl.getUniformLocation(prog, "u_isLight");

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const start = performance.now();

    const resize = () => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 420;
      const scale = 0.65;
      const rw = Math.max(2, Math.round(w * scale));
      const rh = Math.max(2, Math.round(h * scale));
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const render = (now: number) => {
      resize();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

      const elapsed = reduced ? 14.0 : 14.0 + (now - start) * 0.001;
      gl.uniform2f(locRes, canvas.width, canvas.height);
      gl.uniform2f(locFocal, focalRef.current.x, focalRef.current.y);
      gl.uniform1f(locTime, elapsed);
      gl.uniform1f(locLight, themeRef.current === "light" ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="about-prism-canvas"
      aria-hidden="true"
    />
  );
}
