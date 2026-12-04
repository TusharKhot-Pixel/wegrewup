import { useEffect, useRef } from "react";

interface PrismCanvasProps {
  theme: "light" | "dark";
  /** Normalized focal position inside the card (0..1, top-left origin). */
  focal?: { x: number; y: number };
}

const PARTICLE_COUNT = 660;
const PARTICLE_FBO_SIZE = 1024;

// Pass 1: Sparse crisp square particles in Cartesian [0,1]^2 FBO
const PARTICLE_VERT = `#version 300 es
precision highp float;

in vec4 a_particle; // x0, y0, speedMult, phase
uniform float u_time;
uniform float u_pointSize;
out float v_alpha;

void main() {
  float drift = 0.028;
  float y = fract(a_particle.y - u_time * drift * a_particle.z);
  vec2 ndc = vec2(a_particle.x, y) * 2.0 - 1.0;

  float twinkle = 0.5 + 0.5 * sin(u_time * 1.85 + a_particle.w);
  float presence = 0.45 + 0.55 * fract(a_particle.x * 13.37 + a_particle.y * 7.91);
  v_alpha = twinkle * presence;

  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = u_pointSize;
}
`;

const PARTICLE_FRAG = `#version 300 es
precision highp float;
in float v_alpha;
out vec4 outColor;

void main() {
  vec2 d = abs(gl_PointCoord - 0.5);
  float sq = 1.0 - smoothstep(0.32, 0.5, max(d.x, d.y));
  float a = v_alpha * sq;
  outColor = vec4(vec3(a), a);
}
`;

const QUAD_VERT = `#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Exact optical spectrum LUT (red -> orange -> amber -> green -> cyan -> cobalt -> violet)
const DISPERSION_GLSL = `
vec3 spectrumColor(float t) {
  float x = clamp(t, 0.0, 1.0) * 6.0;
  vec3 c0 = vec3(1.00, 0.14, 0.08);
  vec3 c1 = vec3(1.00, 0.58, 0.04);
  vec3 c2 = vec3(0.96, 0.90, 0.12);
  vec3 c3 = vec3(0.08, 0.90, 0.44);
  vec3 c4 = vec3(0.05, 0.80, 1.00);
  vec3 c5 = vec3(0.18, 0.36, 1.00);
  vec3 c6 = vec3(0.80, 0.18, 0.96);

  if (x < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, x));
  if (x < 2.0) return mix(c1, c2, smoothstep(0.0, 1.0, x - 1.0));
  if (x < 3.0) return mix(c2, c3, smoothstep(0.0, 1.0, x - 2.0));
  if (x < 4.0) return mix(c3, c4, smoothstep(0.0, 1.0, x - 3.0));
  if (x < 5.0) return mix(c4, c5, smoothstep(0.0, 1.0, x - 4.0));
  return mix(c5, c6, smoothstep(0.0, 1.0, x - 5.0));
}

float ign(vec2 px) {
  return fract(52.9829189 * fract(px.x * 0.06711056 + px.y * 0.00583715));
}
`;

// Pass 2: PolarCoordinates + 36-tap radial ZoomBlur with interleaved gradient noise
// Elongates each crisp dot radially into a continuous spectral blade pointing to the logo
const ZOOM_FRAG = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_particles;
uniform vec2 u_res;
uniform vec2 u_focal;

const float PI = 3.14159265359;

${DISPERSION_GLSL}

vec4 samplePolar(vec2 topUv, float aspect) {
  vec2 delta = vec2(topUv.x * aspect, topUv.y) - vec2(u_focal.x * aspect, u_focal.y);
  float ang = atan(delta.y, delta.x) + PI;
  float u = (ang / (2.0 * PI)) * 2.0;
  float v = length(delta) * 0.68;

  if (u <= 0.0 || u >= 1.0 || v <= 0.01 || v >= 0.98) {
    return vec4(0.0);
  }
  float horizon = smoothstep(0.0, 0.055, u) * smoothstep(1.0, 0.945, u);
  float innerRim = smoothstep(0.01, 0.045, v);
  return texture(u_particles, vec2(u, v)) * horizon * innerRim;
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 topUv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 delta = vec2(topUv.x * aspect, topUv.y) - vec2(u_focal.x * aspect, u_focal.y);

  float dither = ign(gl_FragCoord.xy) - 0.5;
  vec3 accumRGB = vec3(0.0);
  float accumW = 0.0;

  const int TAPS = 44;
  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) + dither * 0.75) / float(TAPS - 1);
    float scale = mix(0.45, 1.55, t);

    vec2 scaledDelta = delta * scale;
    vec2 sampleTopUv = vec2((u_focal.x * aspect + scaledDelta.x) / aspect, u_focal.y + scaledDelta.y);
    vec4 s = samplePolar(sampleTopUv, aspect);

    float bell = 0.3 + 0.7 * sin(clamp(t, 0.0, 1.0) * PI);
    vec3 spec = spectrumColor(1.0 - t);
    accumRGB += s.rgb * spec * bell;
    accumW += bell;
  }

  vec3 res = (accumRGB / max(accumW, 0.0001)) * 42.0;
  outColor = vec4(res, 1.0);
}
`;

// Pass 3: Wide outer AngularBlur (sharp inner blades -> soft outer aurora smears) + Cineon tone map
const ANGULAR_FRAG = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_zoomTex;
uniform vec2 u_res;
uniform vec2 u_focal;
uniform float u_isLight;

const float PI = 3.14159265359;

${DISPERSION_GLSL}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 topUv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 delta = vec2(topUv.x * aspect, topUv.y) - vec2(u_focal.x * aspect, u_focal.y);

  float r = length(delta);
  // Keep inner 42% radius crisp & spike-like; smear outer 42%..100% into soft painterly clouds
  float outerMask = smoothstep(0.18, 0.48, r);
  float maxSpread = 0.38 * outerMask;
  float dither = ign(gl_FragCoord.xy) - 0.5;

  const int TAPS = 28;
  vec3 accumRGB = vec3(0.0);
  float accumW = 0.0;

  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) + dither * 0.9) / float(TAPS - 1);
    float a = (t - 0.5) * maxSpread;
    float ca = cos(a);
    float sa = sin(a);

    vec2 rot = vec2(delta.x * ca - delta.y * sa, delta.x * sa + delta.y * ca);
    vec2 sampleGlUv = vec2(
      (u_focal.x * aspect + rot.x) / aspect,
      1.0 - (u_focal.y + rot.y)
    );

    vec3 rgb = vec3(0.0);
    if (sampleGlUv.x >= 0.0 && sampleGlUv.x <= 1.0 && sampleGlUv.y >= 0.0 && sampleGlUv.y <= 1.0) {
      rgb = texture(u_zoomTex, sampleGlUv).rgb;
    }

    float lum = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
    // Preserve high-chroma dispersion across outer aurora without muting into beige
    vec3 tint = mix(vec3(1.0), spectrumColor(t) * 1.75, outerMask * 0.85);
    float w = 1.0 + 0.28 * 11.0 * lum * lum;
    accumRGB += pow(max(rgb, vec3(0.0)), vec3(1.12)) * tint * w;
    accumW += w;
  }

  vec3 col = accumRGB / max(accumW, 0.0001);

  // Smooth elliptical fade bounded naturally inside top & side headroom (zero box edge)
  float rx = max(0.24, min(u_focal.x, 1.0 - u_focal.x) * aspect * 0.92);
  float ry = max(0.22, u_focal.y * 0.94);
  float ellipR = length(vec2(delta.x / rx, delta.y / ry));
  float radialFade = smoothstep(1.0, 0.36, ellipR);
  float horizonMask = smoothstep(0.025, -0.02, delta.y);
  col *= radialFade * horizonMask;

  // Exact Cineon tone curve (UA)
  vec3 c = max(col - 0.004, 0.0);
  vec3 tone = (c * (6.2 * c + 0.5)) / (c * (6.2 * c + 1.7) + 0.06);
  tone = pow(clamp(tone, 0.0, 1.0), vec3(1.14));

  float peak = clamp(max(tone.r, max(tone.g, tone.b)), 0.0, 1.0);

  if (u_isLight > 0.5) {
    vec3 pureHue = clamp(tone / max(peak, 0.001), 0.0, 1.0);
    pureHue = mix(pureHue, pureHue * vec3(0.88, 0.76, 0.96), 0.35);
    outColor = vec4(pureHue, peak * 0.45);
  } else {
    outColor = vec4(tone, peak);
  }
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

function createFbo(gl: WebGL2RenderingContext, w: number, h: number, useFloat: boolean) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (useFloat) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }

  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fb, w, h };
}

export function PrismCanvas({ theme, focal = { x: 0.5, y: 0.5 } }: PrismCanvasProps) {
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

    const floatExt = gl.getExtension("EXT_color_buffer_float");
    const useFloat = !!floatExt;

    const progParticle = linkProgram(gl, PARTICLE_VERT, PARTICLE_FRAG);
    const progZoom = linkProgram(gl, QUAD_VERT, ZOOM_FRAG);
    const progAngular = linkProgram(gl, QUAD_VERT, ANGULAR_FRAG);
    if (!progParticle || !progZoom || !progAngular) return;

    const particleData = new Float32Array(PARTICLE_COUNT * 4);
    let seed = 4242;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleData[i * 4 + 0] = nextRand();
      particleData[i * 4 + 1] = nextRand();
      particleData[i * 4 + 2] = 0.5 + nextRand() * 1.0;
      particleData[i * 4 + 3] = nextRand() * Math.PI * 2;
    }

    const pBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, particleData, gl.STATIC_DRAW);

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const fboParticles = createFbo(gl, PARTICLE_FBO_SIZE, PARTICLE_FBO_SIZE, useFloat);
    let fboZoom = createFbo(gl, 360, 260, useFloat);

    const pAttrLoc = gl.getAttribLocation(progParticle, "a_particle");
    const pTimeLoc = gl.getUniformLocation(progParticle, "u_time");
    const pSizeLoc = gl.getUniformLocation(progParticle, "u_pointSize");

    const zQuadLoc = gl.getAttribLocation(progZoom, "a_pos");
    const zTexLoc = gl.getUniformLocation(progZoom, "u_particles");
    const zResLoc = gl.getUniformLocation(progZoom, "u_res");
    const zFocalLoc = gl.getUniformLocation(progZoom, "u_focal");

    const aQuadLoc = gl.getAttribLocation(progAngular, "a_pos");
    const aTexLoc = gl.getUniformLocation(progAngular, "u_zoomTex");
    const aResLoc = gl.getUniformLocation(progAngular, "u_res");
    const aFocalLoc = gl.getUniformLocation(progAngular, "u_focal");
    const aLightLoc = gl.getUniformLocation(progAngular, "u_isLight");

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 480;
      const scale = 0.6;
      const rw = Math.max(4, Math.round(w * scale));
      const rh = Math.max(4, Math.round(h * scale));
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
        gl.deleteFramebuffer(fboZoom.fb);
        gl.deleteTexture(fboZoom.tex);
        fboZoom = createFbo(gl, rw, rh, useFloat);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    const start = performance.now();

    const render = (now: number) => {
      resize();
      const elapsed = reduced ? 18.0 : 18.0 + (now - start) * 0.001;

      gl.bindFramebuffer(gl.FRAMEBUFFER, fboParticles.fb);
      gl.viewport(0, 0, PARTICLE_FBO_SIZE, PARTICLE_FBO_SIZE);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      gl.useProgram(progParticle);
      gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
      gl.enableVertexAttribArray(pAttrLoc);
      gl.vertexAttribPointer(pAttrLoc, 4, gl.FLOAT, false, 0, 0);
      gl.uniform1f(pTimeLoc, elapsed);
      gl.uniform1f(pSizeLoc, 6.4);
      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
      gl.disable(gl.BLEND);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fboZoom.fb);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(progZoom);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(zQuadLoc);
      gl.vertexAttribPointer(zQuadLoc, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboParticles.tex);
      gl.uniform1i(zTexLoc, 0);
      gl.uniform2f(zResLoc, canvas.width, canvas.height);
      gl.uniform2f(zFocalLoc, focalRef.current.x, focalRef.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(progAngular);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(aQuadLoc);
      gl.vertexAttribPointer(aQuadLoc, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboZoom.tex);
      gl.uniform1i(aTexLoc, 0);
      gl.uniform2f(aResLoc, canvas.width, canvas.height);
      gl.uniform2f(aFocalLoc, focalRef.current.x, focalRef.current.y);
      gl.uniform1f(aLightLoc, themeRef.current === "light" ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteFramebuffer(fboParticles.fb);
      gl.deleteTexture(fboParticles.tex);
      gl.deleteFramebuffer(fboZoom.fb);
      gl.deleteTexture(fboZoom.tex);
      gl.deleteBuffer(pBuf);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(progParticle);
      gl.deleteProgram(progZoom);
      gl.deleteProgram(progAngular);
    };
  }, []);

  return <canvas ref={canvasRef} className="about-prism-canvas" aria-hidden="true" />;
}
