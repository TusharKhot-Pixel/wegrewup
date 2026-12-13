import { useEffect, useRef } from "react";
import { ProjectCapsuleGlyph } from "./pill-media";

interface AppCrtHeroProps {
  slug?: string;
  label?: string;
}

type ShaderMode = "halftone" | "ribbons" | "aurora" | "plates";

interface EffectPreset {
  mode: ShaderMode;
  speed: number;
  seed: number;
}

const EFFECT_PRESETS: Record<string, EffectPreset> = {
  // DOTe: Quantized dot-matrix halftone interference grid
  dote: {
    mode: "halftone",
    speed: 0.48,
    seed: 1.7,
  },
  // NTO: Anisotropic acoustic silk ribbons & heavy 35mm analog grain
  nto: {
    mode: "ribbons",
    speed: 0.42,
    seed: 5.3,
  },
  // GUTe: Soft iridescent caustic bokeh mesh / floating color wells
  gute: {
    mode: "aurora",
    speed: 0.36,
    seed: 9.1,
  },
  // wegrewup: Crisp Voronoi ridge-folded ink & metal contour plates
  wegrewup: {
    mode: "plates",
    speed: 0.32,
    seed: 13.4,
  },
};

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const GLSL_NOISE_HELPERS = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uSeed;
uniform vec2 uPointer;

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  return mix(
    mix(dot(hash22(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * vnoise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float filmGrain(vec2 fragCoord, float t) {
  return fract(sin(dot(fragCoord + fract(t) * 23.1, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
}
`;

// Mode 1 (DOTe): Quantized dot-matrix / halftone squircle grid driven by interference blobs
const HALFTONE_FRAG = `
${GLSL_NOISE_HELPERS}

float sdRoundedSquare(vec2 p, float r, float corner) {
  vec2 q = abs(p) - vec2(r - corner);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

void main() {
  float minDim = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / minDim;
  float cols = mix(24.0, 40.0, smoothstep(320.0, 900.0, minDim));
  vec2 uv = gl_FragCoord.xy / minDim;

  vec2 gridId = floor(uv * cols);
  vec2 cellLocal = fract(uv * cols) - 0.5;
  vec2 cellUv = ((gridId + 0.5) / cols) - 0.5 * aspect;

  float t = uTime;
  vec2 ptr = uPointer * 0.45;

  // Orbiting organic energy cores
  vec2 c1 = vec2(sin(t * 0.72) * 0.34, cos(t * 0.54) * 0.24) + ptr * 0.6;
  vec2 c2 = vec2(cos(t * 0.61 + 1.8) * 0.38, sin(t * 0.79 + 0.7) * 0.26) - ptr * 0.35;
  vec2 c3 = vec2(sin(t * 0.48 + 3.4) * 0.28, -cos(t * 0.66 + 2.1) * 0.31);

  float d1 = exp(-dot(cellUv - c1, cellUv - c1) * 7.8);
  float d2 = exp(-dot(cellUv - c2, cellUv - c2) * 6.5);
  float d3 = exp(-dot(cellUv - c3, cellUv - c3) * 8.4);

  float flow = fbm(cellUv * 2.4 + vec2(t * 0.22, -t * 0.16) + uSeed);
  float field = clamp((d1 + d2 * 0.85 - d3 * 0.55) * 0.78 + flow * 0.42 + 0.38, 0.0, 1.0);

  // Ring-band modulation creates hollow cream/paper valleys + warm terracotta cores inside cobalt fields
  float warmMask = smoothstep(0.62, 0.86, field);
  float coolMask = 1.0 - smoothstep(0.32, 0.54, field);

  float dotScale = mix(0.14, 0.43, max(coolMask, warmMask * 0.92));
  // Subtle micro-dots even in negative space valleys
  dotScale = mix(0.08, dotScale, smoothstep(0.45, 0.56, abs(field - 0.56) + 0.45));

  float sdf = sdRoundedSquare(cellLocal, dotScale, dotScale * 0.28);
  float edgeWidth = 1.4 / (minDim / cols);
  float inside = 1.0 - smoothstep(-edgeWidth, edgeWidth, sdf);

  vec3 paper = vec3(0.962, 0.965, 0.976);
  vec3 cobalt = vec3(0.175, 0.345, 0.865);
  vec3 deepCobalt = vec3(0.115, 0.215, 0.675);
  vec3 ember = vec3(0.845, 0.425, 0.225);
  vec3 amberGlow = vec3(0.925, 0.595, 0.315);

  vec3 coolDot = mix(cobalt, deepCobalt, smoothstep(0.05, 0.38, coolMask));
  vec3 warmDot = mix(ember, amberGlow, smoothstep(0.66, 0.95, field));
  vec3 dotColor = mix(coolDot, warmDot, smoothstep(0.50, 0.66, field));

  vec3 col = mix(paper, dotColor, inside);
  col += filmGrain(gl_FragCoord.xy, t) * 0.022;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

// Mode 2 (NTO): Vertical acoustic silk curtains + heavy analog film grain
const RIBBONS_FRAG = `
${GLSL_NOISE_HELPERS}

void main() {
  vec2 st = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
  float t = uTime;
  st += uPointer * 0.22;

  // Anisotropic stretch vertically so waves drape like curtains / audio waveforms
  vec2 p = vec2(st.x * 2.15, st.y * 0.72);
  float n1 = fbm(p * 1.35 + vec2(t * 0.16, -t * 0.28) + uSeed);
  float n2 = fbm(p * 2.6 - vec2(t * 0.24, t * 0.18) + n1 * 1.45);

  // Folded harmonic ribbon waves
  float curtain = sin(p.x * 3.1 + n1 * 4.4 + sin(p.y * 2.4 - t * 0.9) * 1.35);
  float ribbon2 = cos(p.x * 1.85 - n2 * 3.8 + t * 0.65);
  float phase = curtain * 0.58 + ribbon2 * 0.42 + n2 * 0.55;

  // Steep wave slope for obsidian troughs vs glowing indigo/vermilion crests
  float lit = smoothstep(-0.32, 0.88, phase);
  float crest = smoothstep(0.32, 0.76, phase) * (1.0 - smoothstep(0.76, 1.08, phase));
  float hotCore = smoothstep(0.62, 1.02, phase);

  vec3 obsidian = vec3(0.052, 0.054, 0.078);
  vec3 indigo = vec3(0.245, 0.295, 0.885);
  vec3 periwinkle = vec3(0.495, 0.545, 0.965);
  vec3 vermilion = vec3(0.915, 0.425, 0.265);
  vec3 peachCrest = vec3(0.965, 0.585, 0.435);

  vec3 col = mix(obsidian, indigo, smoothstep(0.08, 0.46, lit));
  col = mix(col, periwinkle, crest * 0.72);
  col = mix(col, vermilion, smoothstep(0.48, 0.76, hotCore));
  col = mix(col, peachCrest, smoothstep(0.78, 0.98, hotCore));

  // Heavy darkroom analog film grain across the obsidian and crests
  float g = filmGrain(gl_FragCoord.xy, t);
  col += g * mix(0.075, 0.048, hotCore);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

// Mode 3 (GUTe): Soft translucent aurora bokeh mesh (Gaussian color wells + dispersion)
const AURORA_FRAG = `
${GLSL_NOISE_HELPERS}

void main() {
  vec2 st = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
  float t = uTime;
  st += uPointer * 0.2;

  // Very gentle macro warp so the gradient blobs breathe organically
  vec2 warp = vec2(
    vnoise(st * 1.15 + vec2(t * 0.22, -t * 0.14)),
    vnoise(st * 1.15 + vec2(-t * 0.18, t * 0.24) + 4.1)
  );
  vec2 p = st + warp * 0.19;

  // Five softly orbiting atmospheric color wells
  vec2 p0 = vec2(-0.36 + sin(t * 0.48) * 0.18,  0.22 + cos(t * 0.41) * 0.16);
  vec2 p1 = vec2( 0.34 + cos(t * 0.52) * 0.20,  0.14 + sin(t * 0.44) * 0.22);
  vec2 p2 = vec2( 0.05 + sin(t * 0.39 + 1.4) * 0.24, -0.28 + cos(t * 0.47) * 0.16);
  vec2 p3 = vec2(-0.28 + cos(t * 0.34 + 2.2) * 0.18, -0.18 + sin(t * 0.51) * 0.18);
  vec2 p4 = vec2( 0.28 + sin(t * 0.43 + 3.1) * 0.16,  0.34 + cos(t * 0.37) * 0.14);

  float w0 = exp(-dot(p - p0, p - p0) * 3.1);
  float w1 = exp(-dot(p - p1, p - p1) * 3.4);
  float w2 = exp(-dot(p - p2, p - p2) * 2.9);
  float w3 = exp(-dot(p - p3, p - p3) * 3.6);
  float w4 = exp(-dot(p - p4, p - p4) * 3.8);

  // Subtle spectral offset on highlight channel for optical bloom
  float w1b = exp(-dot(p + vec2(0.045, -0.025) - p1, p + vec2(0.045, -0.025) - p1) * 4.2);

  float sum = w0 + w1 + w2 + w3 + w4 + 0.22;

  vec3 lavender = vec3(0.555, 0.465, 0.945);
  vec3 lemon = vec3(0.915, 0.955, 0.385);
  vec3 orchid = vec3(0.895, 0.385, 0.655);
  vec3 iceMist = vec3(0.845, 0.895, 0.985);
  vec3 blushGlow = vec3(0.955, 0.625, 0.725);
  vec3 baseWash = vec3(0.665, 0.615, 0.935);

  vec3 col = (
    baseWash * 0.22 +
    lavender * w0 +
    lemon * w1 +
    orchid * w2 +
    iceMist * w3 +
    blushGlow * w4
  ) / sum;

  // Lift bright lemon/ice highlight caustics cleanly
  col += vec3(0.12, 0.11, 0.04) * smoothstep(0.42, 0.9, w1b);
  col += filmGrain(gl_FragCoord.xy, t) * 0.026;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

// Mode 4 (wegrewup): Sharp-cut Voronoi ridge contour plates (porcelain / ink / crimson / cobalt)
const PLATES_FRAG = `
${GLSL_NOISE_HELPERS}

float ridgeNoise(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.76, 0.65, -0.65, 0.76);
  for (int i = 0; i < 4; i++) {
    float n = 1.0 - abs(vnoise(p));
    v += (n * n) * amp;
    p = rot * p * 2.08 + vec2(3.1, 7.4);
    amp *= 0.48;
  }
  return v;
}

void main() {
  vec2 st = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
  float t = uTime;
  st = rot2(-0.18) * st * 1.28 + uPointer * 0.24;

  vec2 q = vec2(
    ridgeNoise(st + vec2(t * 0.14, -t * 0.11) + uSeed),
    ridgeNoise(st + vec2(5.7, 2.3) - vec2(t * 0.12, t * 0.15))
  );

  float height = ridgeNoise(st + q * 1.42 + vec2(t * 0.09, t * 0.07));
  float grad = length(q - vec2(0.62));

  // Hard architectural plateau cuts with tight anti-aliased rims
  float pInk = smoothstep(0.46, 0.505, height);
  float pCobalt = smoothstep(0.60, 0.645, height);
  float pCoral = smoothstep(0.74, 0.785, height);
  float pRim = smoothstep(0.585, 0.60, height) * (1.0 - smoothstep(0.645, 0.665, height));

  vec3 obsidian = vec3(0.045, 0.048, 0.068);
  vec3 cobalt = vec3(0.145, 0.255, 0.945);
  vec3 skyEdge = vec3(0.545, 0.685, 0.995);
  vec3 terracotta = vec3(0.865, 0.435, 0.245);
  vec3 emberBright = vec3(0.945, 0.565, 0.345);

  vec3 col = obsidian;
  col = mix(col, mix(cobalt, vec3(0.085, 0.145, 0.525), clamp(grad, 0.0, 1.0)), pInk);
  col = mix(col, skyEdge, pRim * 0.72);
  col = mix(col, mix(terracotta, emberBright, smoothstep(0.15, 0.55, grad)), pCobalt);
  col = mix(col, obsidian, pCoral * 0.92);

  col += filmGrain(gl_FragCoord.xy, t) * 0.036;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const FRAG_SHADERS: Record<ShaderMode, string> = {
  halftone: HALFTONE_FRAG,
  ribbons: RIBBONS_FRAG,
  aurora: AURORA_FRAG,
  plates: PLATES_FRAG,
};

export function AppCrtHero({ slug = "wegrewup", label }: AppCrtHeroProps) {
  const key = slug.toLowerCase();
  const preset = EFFECT_PRESETS[key] ?? EFFECT_PRESETS.wegrewup;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const gl =
      canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" }) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SHADERS[preset.mode]);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      res: gl.getUniformLocation(program, "uResolution"),
      time: gl.getUniformLocation(program, "uTime"),
      seed: gl.getUniformLocation(program, "uSeed"),
      pointer: gl.getUniformLocation(program, "uPointer"),
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (inViewport && !reducedMotion && !rafId) {
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(draw);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    let disposed = false;
    let rafId = 0;
    let simTime = 0;
    let lastNow = performance.now();
    let pointerX = 0;
    let pointerY = 0;

    const draw = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      if (!reducedMotion) {
        simTime += dt * preset.speed;
      }

      pointerX += (pointerTargetRef.current.x - pointerX) * 0.08;
      pointerY += (pointerTargetRef.current.y - pointerY) * 0.08;

      gl.useProgram(program);
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform1f(loc.time, simTime);
      gl.uniform1f(loc.seed, preset.seed);
      gl.uniform2f(loc.pointer, pointerX, pointerY);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion && inViewport && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !reducedMotion && inViewport && !rafId) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    draw(performance.now());

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [preset]);

  return (
    <div
      className={`app-crt-shell is-${key}`}
      role="img"
      aria-label={label ? `${label} shader CRT display` : "App CRT display"}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        pointerTargetRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: -((e.clientY - rect.top) / rect.height - 0.5),
        };
      }}
      onPointerLeave={() => {
        pointerTargetRef.current = { x: 0, y: 0 };
      }}
    >
      <div className="app-crt-bezel">
        <div className="app-crt-gasket">
          <div className="app-crt-glass">
            <canvas ref={canvasRef} className="app-crt-shader-canvas" />
            <div className="app-crt-pill-overlay" aria-hidden="true">
              <span className="app-crt-pill-glyph">
                <ProjectCapsuleGlyph slug={key} />
              </span>
            </div>
            <span className="app-crt-scanlines" aria-hidden="true" />
            <span className="app-crt-reflection" aria-hidden="true" />
            <span className="app-crt-depth" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
