import { useEffect, useRef } from "react";
import { ProjectCapsuleGlyph } from "./pill-media";

interface AppCrtHeroProps {
  slug?: string;
  label?: string;
}

interface FluidShaderPreset {
  colors: [[number, number, number], [number, number, number], [number, number, number], [number, number, number], [number, number, number]];
  stops: [number, number, number, number, number];
  scale: number;
  swirl: number;
  distortion: number;
  speed: number;
  grain: number;
  seed: number;
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

const FLUID_PRESETS: Record<string, FluidShaderPreset> = {
  // Acid-lime, periwinkle mist & orchid-magenta liquid contour
  dote: {
    colors: [
      hexToRgb01("#9aa7f8"),
      hexToRgb01("#7e66f2"),
      hexToRgb01("#ea5894"),
      hexToRgb01("#f6a45e"),
      hexToRgb01("#d2f85a"),
    ],
    stops: [0.08, 0.32, 0.56, 0.74, 0.9],
    scale: 1.38,
    swirl: 1.55,
    distortion: 1.15,
    speed: 0.2,
    grain: 0.042,
    seed: 1.4,
  },
  // Obsidian grain marbled with electric cobalt & molten vermilion
  nto: {
    colors: [
      hexToRgb01("#0b0c10"),
      hexToRgb01("#161a36"),
      hexToRgb01("#4c56f5"),
      hexToRgb01("#d66494"),
      hexToRgb01("#eb6938"),
    ],
    stops: [0.34, 0.48, 0.6, 0.71, 0.88],
    scale: 1.45,
    swirl: 1.85,
    distortion: 1.25,
    speed: 0.22,
    grain: 0.068,
    seed: 4.7,
  },
  // Porcelain field sliced by crimson-coral & vivid cobalt ribbons
  gute: {
    colors: [
      hexToRgb01("#f4f3f6"),
      hexToRgb01("#f59ca4"),
      hexToRgb01("#ea2e44"),
      hexToRgb01("#2348f5"),
      hexToRgb01("#7294ff"),
    ],
    stops: [0.3, 0.45, 0.59, 0.75, 0.92],
    scale: 1.34,
    swirl: 1.62,
    distortion: 1.18,
    speed: 0.19,
    grain: 0.038,
    seed: 8.2,
  },
  // Carbon obsidian with sapphire contours & warm terracotta folds
  wegrewup: {
    colors: [
      hexToRgb01("#0d0f14"),
      hexToRgb01("#3748ef"),
      hexToRgb01("#6662f0"),
      hexToRgb01("#df7041"),
      hexToRgb01("#f2a679"),
    ],
    stops: [0.28, 0.44, 0.58, 0.74, 0.92],
    scale: 1.52,
    swirl: 1.9,
    distortion: 1.28,
    speed: 0.21,
    grain: 0.056,
    seed: 12.1,
  },
};

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uScale;
uniform float uSwirl;
uniform float uDistortion;
uniform float uGrain;
uniform float uSeed;
uniform vec2 uPointer;

uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;
uniform float uS0;
uniform float uS1;
uniform float uS2;
uniform float uS3;
uniform float uS4;

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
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
  float amp = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * vnoise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec3 ramp(float t) {
  vec3 col = uC0;
  col = mix(col, uC1, smoothstep(uS0, uS1, t));
  col = mix(col, uC2, smoothstep(uS1, uS2, t));
  col = mix(col, uC3, smoothstep(uS2, uS3, t));
  col = mix(col, uC4, smoothstep(uS3, uS4, t));
  return col;
}

void main() {
  vec2 st = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
  st *= uScale;
  st += uPointer * 0.24;

  float t = uTime;
  vec2 offsetSeed = vec2(uSeed * 1.37, uSeed * 0.83);

  vec2 q = vec2(
    fbm(st + offsetSeed + vec2(t * 0.34, -t * 0.21)),
    fbm(st + offsetSeed + vec2(5.2, 1.3) + vec2(-t * 0.27, t * 0.29))
  );

  float swirlAngle = (q.x - q.y) * uSwirl;
  mat2 swirlMat = rot2(swirlAngle);

  vec2 r = vec2(
    fbm(st + 2.8 * (swirlMat * q) + vec2(1.7, 9.2) + vec2(t * 0.24, -t * 0.14)),
    fbm(st + 2.8 * (swirlMat * q) + vec2(8.3, 2.8) - vec2(t * 0.18, t * 0.22))
  );

  float f = fbm(st + uDistortion * 2.1 * r + 0.55 * q);
  float contour = clamp(f * 0.82 + 0.52 + (r.x - r.y) * 0.18, 0.0, 1.0);

  vec3 color = ramp(contour);

  float grain = fract(sin(dot(gl_FragCoord.xy + fract(t) * 19.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  color += grain * uGrain;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

export function AppCrtHero({ slug = "wegrewup", label }: AppCrtHeroProps) {
  const key = slug.toLowerCase();
  const preset = FLUID_PRESETS[key] ?? FLUID_PRESETS.wegrewup;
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
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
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
      scale: gl.getUniformLocation(program, "uScale"),
      swirl: gl.getUniformLocation(program, "uSwirl"),
      distortion: gl.getUniformLocation(program, "uDistortion"),
      grain: gl.getUniformLocation(program, "uGrain"),
      seed: gl.getUniformLocation(program, "uSeed"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      c0: gl.getUniformLocation(program, "uC0"),
      c1: gl.getUniformLocation(program, "uC1"),
      c2: gl.getUniformLocation(program, "uC2"),
      c3: gl.getUniformLocation(program, "uC3"),
      c4: gl.getUniformLocation(program, "uC4"),
      s0: gl.getUniformLocation(program, "uS0"),
      s1: gl.getUniformLocation(program, "uS1"),
      s2: gl.getUniformLocation(program, "uS2"),
      s3: gl.getUniformLocation(program, "uS3"),
      s4: gl.getUniformLocation(program, "uS4"),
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
      gl.uniform1f(loc.scale, preset.scale);
      gl.uniform1f(loc.swirl, preset.swirl);
      gl.uniform1f(loc.distortion, preset.distortion);
      gl.uniform1f(loc.grain, preset.grain);
      gl.uniform1f(loc.seed, preset.seed);
      gl.uniform2f(loc.pointer, pointerX, pointerY);

      gl.uniform3fv(loc.c0, preset.colors[0]);
      gl.uniform3fv(loc.c1, preset.colors[1]);
      gl.uniform3fv(loc.c2, preset.colors[2]);
      gl.uniform3fv(loc.c3, preset.colors[3]);
      gl.uniform3fv(loc.c4, preset.colors[4]);

      gl.uniform1f(loc.s0, preset.stops[0]);
      gl.uniform1f(loc.s1, preset.stops[1]);
      gl.uniform1f(loc.s2, preset.stops[2]);
      gl.uniform1f(loc.s3, preset.stops[3]);
      gl.uniform1f(loc.s4, preset.stops[4]);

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
