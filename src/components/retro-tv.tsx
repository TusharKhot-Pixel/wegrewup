import React, { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";

/* ------------------------------------------------------------------ Shaders */

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uGrid;      // cols x rows, R8, linear
uniform vec2  uGridSize;
uniform float uTime;
uniform float uCurve;
uniform float uVignette;
uniform float uDotSoft;       // dot radius in cell space
uniform vec3  uOn;
uniform vec3  uOff;
uniform float uAmbient;       // ambient dot brightness
uniform float uLit;           // lit gain
uniform float uBloom;
uniform float uBloomVar;      // 0..1 random per-dot bloom flare
uniform vec2  uAmbFlick;      // (depth, speed)
uniform vec2  uLitFlick;      // (depth, speed)
uniform float uTwinkle;       // sharp random-blink intensity (0..1)
uniform float uReduced;       // 1.0 => no flicker
uniform float uCrt;           // 1.0 => CRT skin (lit screen), 0.0 => black-screen panel
uniform vec3  uScreen;        // CRT screen colour (darkened top→bottom)
uniform float uGridDarken;    // CRT shadow-mask dot depth (0..1)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
}

// Per-dot hotspot: mostly ~0, occasional slow pulse to 1 on a random phase.
float peak(vec2 g) {
  float s = 0.5 + 0.5 * sin(uTime * 1.1 + hash(g) * 6.2831853);
  return s * s * s;
}

void main() {
  // Barrel distortion: bow the panel out from centre.
  vec2 c = vUv * 2.0 - 1.0;
  c += c * dot(c, c) * uCurve;
  vec2 uv = c * 0.5 + 0.5;

  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec2 grid = uv * uGridSize;
  vec2 gid  = floor(grid);
  vec2 cell = fract(grid);
  vec2 gcenter = (gid + 0.5) / uGridSize;

  // Soft round dot mask (panel skin).
  float d = distance(cell, vec2(0.5));
  float dotMask = 1.0 - smoothstep(uDotSoft, uDotSoft + 0.08, d);

  // Square dot mask (CRT skin) — Chebyshev distance → square cells instead of circles.
  float dSquare = max(abs(cell.x - 0.5), abs(cell.y - 0.5));
  float dotMaskSquare = 1.0 - smoothstep(uDotSoft, uDotSoft + 0.08, dSquare);

  // This dot's brightness (linear sample at the exact texel centre = crisp).
  float b = texture(uGrid, gcenter).r;

  // Neighbour-gather bloom: a small gaussian blur of the brightness field so
  // lit dots bleed a soft halo into the gaps (not masked to the dot).
  float glow = 0.0;
  float wsum = 0.0;
  for (int dy = -2; dy <= 2; dy++) {
    for (int dx = -2; dx <= 2; dx++) {
      vec2 off = vec2(float(dx), float(dy));
      float w = exp(-dot(off, off) / 2.2);
      // Random per-dot flare: some LEDs bloom brighter than their neighbours.
      float flare = 1.0 + uBloomVar * 2.5 * peak(gid + off);
      glow += texture(uGrid, gcenter + off / uGridSize).r * w * flare;
      wsum += w;
    }
  }
  glow /= wsum;

  // Per-dot random flicker (random phase per cell → no marching pattern).
  float ambFlick = 1.0;
  float litFlick = 1.0;
  if (uReduced < 0.5) {
    float pa = hash(gid) * 6.2831853;
    float pl = hash(gid + 7.3) * 6.2831853;
    ambFlick = 1.0 - uAmbFlick.x + uAmbFlick.x * (0.5 + 0.5 * sin(uTime * uAmbFlick.y + pa));
    // Smooth shimmer.
    litFlick = 1.0 - uLitFlick.x + uLitFlick.x * (0.5 + 0.5 * sin(uTime * uLitFlick.y + pl));
    // Sharp random blinks — a few dots briefly dim/flare each step (LED twinkle).
    float step = floor(uTime * uLitFlick.y * 2.5);
    float rnd = hash(gid * 1.7 + vec2(step, step * 0.31));
    float dip = rnd < uTwinkle * 0.18 ? mix(1.0, 0.3, uTwinkle) : 1.0;
    litFlick *= dip;
  }

  // Compose. Two skins share dotMask / b / glow / flicker.
  float coreFlare = 1.0 + uBloomVar * 0.7 * peak(gid);
  vec3 col;
  if (uCrt > 0.5) {
    // Static screen square radial gradient:
    // center (0.5, 1.0), rx = 1.4502, ry = 1.0003
    vec2 gv = vec2((uv.x - 0.5) / 1.4502, (uv.y - 1.0) / 1.0003);
    float gd = clamp(length(gv), 0.0, 1.0);
    vec3 screen = mix(uScreen, uScreen * vec3(0.65, 0.63426, 0.63902), gd);

    // Dot colour lives inside dotMask; gaps stay = screen
    vec3 ambDot = screen * (1.0 - uGridDarken) * ambFlick;
    vec3 litDot = uOn * (uLit * litFlick * coreFlare);
    vec3 dotColor = mix(ambDot, litDot, clamp(b, 0.0, 1.0));
    col = mix(screen, dotColor, dotMaskSquare);

    // Phosphor bloom
    col += uOn * glow * uBloom * litFlick;
  } else {
    vec3 amb  = uOff * uAmbient * ambFlick;
    vec3 lit  = uOn  * (b * uLit * litFlick * coreFlare);
    vec3 dots = (amb + lit) * dotMask;
    vec3 halo = uOn * glow * uBloom * litFlick;
    col = dots + halo;
  }

  // Vignette.
  col *= clamp(1.0 - uVignette * dot(c, c), 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}`;

/* ------------------------------------------------------------- Math utils */

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const pseudoRandom = (seed: number) => {
  const v = 43758.5453 * Math.sin(seed);
  return v - Math.floor(v);
};

const hexToRgb01 = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
};

const calcRows = (cols: number) => Math.round(580 / (980 / cols));

const makeDissolve = (size: number): Float32Array => {
  const arr = new Float32Array(size);
  for (let i = 0; i < size; i++) arr[i] = Math.random();
  return arr;
};

const makeCircleGrid = (cols: number, circleRadius: number) => {
  const rows = calcRows(cols);
  const coverage = new Float32Array(cols * rows);
  const cx = cols / 2;
  const cy = rows / 2;
  const rLimit = circleRadius * rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      coverage[y * cols + x] = clamp01((rLimit - Math.hypot(x + 0.5 - cx, y + 0.5 - cy)) / 1.2);
    }
  }
  return { cols, rows, coverage, dissolve: makeDissolve(cols * rows) };
};

/* ------------------------------------------------------ Built-in SVG logos */

export const PROJECT_SVGS: Record<string, string> = {
  reader: `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 14C16 14 24 18 32 22C40 18 48 14 56 14V48C48 48 40 52 32 56C24 52 16 48 8 48V14Z" fill="#202020"/>
    <path d="M32 22V56" stroke="#ffffff" stroke-width="2.5"/>
    <path d="M16 26H24M16 33H24M16 40H22" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M40 26H48M40 33H48M42 40H48" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  "fintech-onboarding": `<svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 4L9 13.5V28C9 41.5 18 52 30 56C42 52 51 41.5 51 28V13.5L30 4Z" fill="#202020"/>
    <path d="M22 29L28 35L39 23" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  "focus-os": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="10" width="48" height="44" rx="7" fill="#202020"/>
    <circle cx="16" cy="18" r="2.5" fill="#ffffff"/>
    <circle cx="23" cy="18" r="2.5" fill="#ffffff"/>
    <circle cx="30" cy="18" r="2.5" fill="#ffffff"/>
    <circle cx="32" cy="35" r="10" stroke="#ffffff" stroke-width="3" fill="none"/>
    <circle cx="32" cy="35" r="4" fill="#ffffff"/>
  </svg>`,

  "mono-camera": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11 20C11 17 13 15 16 15H22L25 10H39L42 15H48C51 15 53 17 53 20V47C53 50 51 52 48 52H16C13 52 11 50 11 47V20Z" fill="#202020"/>
    <circle cx="32" cy="33.5" r="12" stroke="#ffffff" stroke-width="3" fill="none"/>
    <circle cx="32" cy="33.5" r="6" fill="#ffffff"/>
    <circle cx="45" cy="22" r="2" fill="#ffffff"/>
  </svg>`,

  "city-noise": `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="26" width="5" height="12" rx="2" fill="#202020"/>
    <rect x="16" y="18" width="5" height="28" rx="2" fill="#202020"/>
    <rect x="24" y="10" width="5" height="44" rx="2" fill="#202020"/>
    <rect x="32" y="6" width="5" height="52" rx="2" fill="#202020"/>
    <rect x="40" y="14" width="5" height="36" rx="2" fill="#202020"/>
    <rect x="48" y="22" width="5" height="20" rx="2" fill="#202020"/>
    <rect x="56" y="28" width="5" height="8" rx="2" fill="#202020"/>
  </svg>`,

  aspora: `<svg width="283" height="60" viewBox="0 0 283 60" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.10091 1.41353V13.9702H21.037C18.4183 15.1942 12.1854 16.2194 6.78356 19.7063C1.94338 22.83 -0.768952 27.5888 0.192236 33.971C1.69224 43.9383 12.2744 46.7104 20.9731 43.203C25.7973 41.2575 28.9411 36.6061 29.3041 33.4983V43.6734H45.3818V1.41353H1.10091ZM29.3041 20.5306C29.3041 25.1706 28.2881 30.112 23.1466 32.0415C18.6694 33.7221 14.6511 30.4979 15.1511 26.5909C15.5142 23.7503 18.2722 22.0491 20.884 20.9462C25.1557 19.1423 27.8521 17.7357 29.3018 15.9546V20.5306H29.3041Z" fill="#202020"/><path d="M129.523 0.223765C121.411 0.223765 115.158 5.28618 114.562 11.4652V1.41344H98.4844V60H114.562V33.4982C115.158 39.6773 121.336 44.7397 129.448 44.7397C139.793 44.7397 146.642 35.8068 146.642 22.3322C146.642 8.8575 139.795 0.223765 129.523 0.223765ZM122.601 32.457C117.615 32.457 114.562 28.6596 114.562 22.4806C114.562 16.3016 117.615 12.5065 122.601 12.5065C127.587 12.5065 130.564 16.3038 130.564 22.4806C130.564 28.6573 127.512 32.457 122.601 32.457Z" fill="#202020"/><path d="M201.617 1.41353H217.695V16.1532C217.77 5.21092 226.254 1.41353 233.772 1.41353H236.327V13.9702H232.953C222.16 13.9702 217.695 20.1744 217.695 29.7763V43.6734H201.617V1.41353Z" fill="#202020"/><path d="M72.6399 15.7809C66.3888 15.7809 63.9321 15.7056 63.9321 13.7715C63.9321 12.1343 66.0897 10.714 71.0783 10.714C74.7563 10.714 78.334 11.8397 80.3522 13.9291L93.3933 7.44406C89.3317 3.15801 81.4344 0 71.4481 0C60.5075 0 49.5645 4.76328 49.5645 15.1119C49.5645 27.2462 63.1102 27.543 70.7769 27.543C77.2518 27.543 80.6764 27.7668 80.6764 30.4453C80.6764 32.3063 77.7746 34.0988 72.3408 34.0988C67.9344 34.0988 62.8499 32.795 60.6262 28.9679L48.7198 36.7864L48.6696 36.7453C53.0417 41.8077 60.7061 44.9612 71.8933 44.9612C84.5463 44.9612 95.5623 39.2297 95.5623 29.1049C95.5623 16.0778 80.1559 15.7809 72.6376 15.7809H72.6399Z" fill="#202020"/><path d="M59.7492 27.1548L59.8679 27.1936C59.8588 27.1617 59.8473 27.1297 59.8382 27.0977L59.7492 27.1548Z" fill="#202020"/><path d="M239.48 1.41353V13.9702H257.818C255.199 15.1942 248.966 16.2194 243.564 19.7063C238.724 22.83 236.012 27.5888 236.973 33.971C238.473 43.9383 249.055 46.7104 257.754 43.203C262.578 41.2575 264.923 37.145 266.085 33.9687V43.6734H282.163V1.41353H239.48ZM266.085 20.5306C266.085 25.1706 265.069 30.112 259.928 32.0415C255.45 33.7221 251.432 30.4979 251.932 26.5909C252.295 23.7503 255.053 22.0491 257.665 20.9462C261.937 19.1423 264.633 17.7357 266.083 15.9546V20.5306H266.085Z" fill="#202020"/><path d="M173.939 0.0159945C159.35 0.0159945 149.601 9.02422 149.601 22.4966C149.601 35.969 159.352 45.0525 173.939 45.0525C188.526 45.0525 198.204 36.0443 198.204 22.4966C198.204 8.94886 188.526 0.0159945 173.939 0.0159945ZM181.334 26.1044C179.66 26.9402 178.304 28.2966 177.469 29.9703L173.9 37.1175L170.332 29.9703C169.496 28.2966 168.14 26.9402 166.466 26.1044L159.32 22.5354L166.466 18.9664C168.14 18.1306 169.496 16.7743 170.332 15.1005L173.9 7.95328L177.469 15.1005C178.304 16.7743 179.66 18.1306 181.334 18.9664L188.48 22.5354L181.334 26.1044Z" fill="#202020"/></svg>`,

  cred: `<svg width="53" height="60" viewBox="0 0 53 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M26.3915 60C26.0614 60.0011 25.7368 59.9158 25.4498 59.7527L0.974486 45.9719C0.678316 45.8048 0.431958 45.562 0.260704 45.2683C0.0894503 44.9746 -0.000529607 44.6406 2.34501e-06 44.3007V1.9155C2.34501e-06 1.40747 0.201886 0.920261 0.561241 0.561036C0.920596 0.201811 1.40799 0 1.91619 0H50.8639C51.3721 0 51.8595 0.201811 52.2188 0.561036C52.5782 0.920261 52.7801 1.40747 52.7801 1.9155V44.3007C52.7806 44.6406 52.6906 44.9746 52.5194 45.2683C52.3481 45.562 52.1018 45.8048 51.8056 45.9719L27.3303 59.7527C27.0442 59.9155 26.7206 60.0007 26.3915 60Z" fill="#202020"/>
    <path d="M26.3915 40.8123C26.0614 40.8122 25.7371 40.7275 25.4498 40.5658L17.3391 36.0311C17.043 35.8643 16.7967 35.6217 16.6254 35.3283C16.454 35.0349 16.3637 34.7011 16.3637 34.3614V25.2921C16.3637 24.7839 16.5656 24.2968 16.9249 23.9376C17.2843 23.5784 17.7717 23.3765 18.2799 23.3765H34.5031C35.0113 23.3765 35.4987 23.5784 35.8581 23.9376C36.2174 24.2968 36.4193 24.7839 36.4193 25.2921V34.3614C36.4193 34.7011 36.329 35.0349 36.1576 35.3283C35.9863 35.6217 35.74 35.8643 35.4439 36.0311L27.3332 40.5658C27.0459 40.7275 26.7216 40.8122 26.3915 40.8123ZM26.3915 40.8123C26.0614 40.8143 25.736 40.7312 25.4468 40.571L17.6986 36.2038L19.579 32.8673L26.3885 36.7042L32.2265 33.4273V26.5131H36.0588V34.5296C36.0582 34.8692 35.9674 35.2027 35.7957 35.4958C35.6239 35.7889 35.3774 36.0311 35.0813 36.1978L27.3332 40.5686C27.0461 40.7297 26.7214 40.8141 26.3915 40.8123ZM26.3915 40.8123L27.3332 40.5686C27.0461 40.7297 26.7214 40.8141 26.3915 40.8123Z" fill="#202020"/>
    <path d="M26.3915 50.4076C26.0616 50.4072 25.7374 50.3221 25.4498 50.1604L9.33657 41.0863C9.04084 40.9195 8.79477 40.6771 8.62354 40.384C8.45231 40.0909 8.36208 39.7575 8.36209 39.4181V18.6307C8.36209 18.1226 8.56397 17.6354 8.92332 17.2762C9.28268 16.917 9.77007 16.7152 10.2783 16.7152H33.943V20.5551H12.1885V38.3069L26.3856 46.3026L40.5797 38.3069V30.0015H44.412V39.4181C44.412 39.7575 44.3218 40.0909 44.1506 40.384C43.9794 40.6771 43.7333 40.9195 43.4376 41.0863L27.3243 50.1604C27.0395 50.3207 26.7184 50.4058 26.3915 50.4076Z" fill="#202020"/>
    <path d="M44.418 22.6791H40.5856V12.1901H15.1447V8.35907H42.5048C43.013 8.35907 43.5004 8.56088 43.8597 8.9201C44.2191 9.27933 44.421 9.76654 44.421 10.2746L44.418 22.6791Z" fill="#202020"/>
  </svg>`,

  pocket: `<svg width="189" height="66" viewBox="0 0 189 66" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.79338 62.7444C1.95587 62.7444 1.53711 62.4373 1.53711 61.8231C1.53711 61.3206 1.90003 60.9856 2.62588 60.8181L4.55216 60.4831C5.72468 60.2597 6.47844 59.9526 6.81345 59.5618C7.20429 59.171 7.39971 58.3893 7.39971 57.2168V7.97093C7.39971 6.79841 7.20429 6.01673 6.81345 5.62589C6.47844 5.23505 5.72468 4.92796 4.55216 4.70463L2.62588 4.36962C1.90003 4.20212 1.53711 3.86711 1.53711 3.3646C1.53711 2.75043 1.95587 2.44334 2.79338 2.44334H20.2974C23.5916 2.44334 26.495 3.16918 29.0076 4.62088C31.5201 6.01673 33.4743 7.97093 34.8702 10.4835C36.266 12.996 36.964 15.8994 36.964 19.1936C36.964 22.3762 36.266 25.1958 34.8702 27.6525C33.4743 30.1092 31.548 32.0355 29.0913 33.4314C26.6346 34.7714 23.7871 35.4414 20.5487 35.4414H14.5186C13.7369 35.4414 13.3461 35.8322 13.3461 36.6139V56.8818C13.3461 58.0543 13.5694 58.8639 14.0161 59.3105C14.4627 59.7014 15.4678 60.0364 17.0311 60.3156L20.1299 60.8181C20.7441 60.9297 21.0512 61.2368 21.0512 61.7393C21.0512 62.4093 20.6324 62.7444 19.7949 62.7444H2.79338ZM13.3461 28.7413C13.3461 31.8122 15.2165 33.3476 18.9574 33.3476C22.5866 33.3476 25.4342 32.0634 27.5 29.495C29.6218 26.9267 30.6826 23.4091 30.6826 18.9424C30.6826 14.364 29.6218 10.8185 27.5 8.30594C25.3783 5.79339 22.3633 4.53712 18.4549 4.53712C15.049 4.53712 13.3461 5.65381 13.3461 7.88718V28.7413Z" fill="#202020"/><path d="M54.8248 63.4981C51.9773 63.4981 49.4089 62.5489 47.1197 60.6506C44.8863 58.6964 43.0996 56.0442 41.7596 52.6942C40.4196 49.3441 39.7495 45.6032 39.7495 41.4715C39.7495 37.3398 40.4196 33.6268 41.7596 30.3326C43.0996 27.0383 44.9142 24.4141 47.2034 22.4599C49.4926 20.5057 52.0331 19.5286 54.8248 19.5286C57.6724 19.5286 60.2128 20.5057 62.4462 22.4599C64.7354 24.4141 66.55 27.0383 67.89 30.3326C69.23 33.6268 69.9001 37.3398 69.9001 41.4715C69.9001 45.6032 69.23 49.3441 67.89 52.6942C66.6058 56.0442 64.8191 58.6964 62.5299 60.6506C60.2407 62.5489 57.6724 63.4981 54.8248 63.4981ZM54.8248 61.4043C60.6316 61.4043 63.535 54.7601 63.535 41.4715C63.535 28.2388 60.6316 21.6224 54.8248 21.6224C49.018 21.6224 46.1147 28.2388 46.1147 41.4715C46.1147 54.7601 49.018 61.4043 54.8248 61.4043Z" fill="#202020"/><path d="M87.4226 63.4981C84.9659 63.4981 82.7325 62.6885 80.7225 61.0693C78.7683 59.3943 77.205 57.0213 76.0324 53.9505C74.8599 50.8796 74.2737 47.2224 74.2737 42.979C74.2737 38.2331 74.9716 34.1014 76.3674 30.5838C77.8191 27.0663 79.7733 24.3583 82.23 22.4599C84.6867 20.5057 87.4226 19.5286 90.4377 19.5286C93.0061 19.5286 95.0161 20.0311 96.4678 21.0361C97.0261 21.427 97.3053 22.0412 97.3053 22.8787L97.4728 33.0964C97.4728 33.9339 97.1378 34.3526 96.4678 34.3526C95.8536 34.3526 95.4628 33.9897 95.2953 33.2639C94.5136 30.193 93.7598 27.82 93.034 26.145C92.3081 24.47 91.5544 23.3254 90.7727 22.7112C89.991 22.0412 89.1256 21.7062 88.1764 21.7062C87.0597 21.7062 85.8872 22.3483 84.6588 23.6324C83.4863 24.9166 82.4813 27.0104 81.6438 29.9138C80.8621 32.7613 80.4713 36.5302 80.4713 41.2202C80.4713 47.1945 81.225 51.6892 82.7325 54.7042C84.2959 57.7193 86.3059 59.2268 88.7626 59.2268C90.7168 59.2268 92.336 58.4172 93.6202 56.798C94.9602 55.1788 96.1049 52.2475 97.054 48.0041C97.2215 47.3899 97.5565 47.0828 98.0591 47.0828C98.7291 47.0828 98.9803 47.6412 98.8128 48.7579C98.1986 52.6663 97.3332 55.7092 96.2165 57.8868C95.1557 60.0085 93.8715 61.4881 92.364 62.3256C90.9123 63.1073 89.2652 63.4981 87.4226 63.4981Z" fill="#202020"/><path d="M103.326 62.7444C102.656 62.7444 102.321 62.4373 102.321 61.8231C102.321 61.2647 102.628 60.9297 103.242 60.8181L104.415 60.6506C105.587 60.4831 106.341 60.1481 106.676 59.6456C107.067 59.143 107.262 58.3055 107.262 57.133V9.14345C107.262 8.13843 107.095 7.46842 106.76 7.13342C106.48 6.74258 105.95 6.49132 105.168 6.37965L103.41 6.1284C102.795 6.01673 102.488 5.68172 102.488 5.12338C102.488 4.56504 102.795 4.23003 103.41 4.11836C104.973 3.78336 106.285 3.39252 107.346 2.94584C108.407 2.49917 109.3 2.0525 110.026 1.60582C110.919 1.04748 111.589 0.768311 112.036 0.768311C112.65 0.768311 112.957 1.21498 112.957 2.10833V37.2002C112.957 37.7585 113.181 38.1214 113.627 38.2889C114.13 38.4006 114.604 38.2052 115.051 37.7027L124.85 27.15C126.022 25.8658 126.497 24.805 126.274 23.9674C126.106 23.0741 125.464 22.5158 124.347 22.2924L122.421 21.9574C121.695 21.7899 121.332 21.427 121.332 20.8687C121.332 20.3103 121.723 20.0311 122.505 20.0311H136.91C137.692 20.0311 138.083 20.3382 138.083 20.9524C138.083 21.5666 137.72 21.9016 136.994 21.9574L136.24 22.0412C134.956 22.1528 133.672 22.6553 132.388 23.5487C131.103 24.3862 129.568 25.7262 127.781 27.5688L122.589 33.0964C121.416 34.3805 121.137 35.6368 121.751 36.8652L132.304 57.133C132.918 58.2497 133.588 59.0593 134.314 59.5618C135.04 60.0643 135.933 60.4272 136.994 60.6506L137.831 60.8181C138.501 60.9856 138.836 61.3206 138.836 61.8231C138.836 62.4373 138.446 62.7444 137.664 62.7444H123.091C122.309 62.7444 121.919 62.4373 121.919 61.8231C121.919 61.2647 122.282 60.9297 123.007 60.8181L124.431 60.6506C126.553 60.3714 127 59.0035 125.771 56.5468L117.815 41.0527C117.536 40.4944 117.117 40.1873 116.559 40.1315C116.056 40.0756 115.581 40.2711 115.135 40.7177L114.213 41.639C113.711 42.1415 113.376 42.644 113.208 43.1465C113.041 43.649 112.957 44.2074 112.957 44.8216V57.133C112.957 58.3055 113.125 59.143 113.46 59.6456C113.851 60.1481 114.632 60.4551 115.805 60.5668L118.066 60.8181C118.68 60.9297 118.987 61.2647 118.987 61.8231C118.987 62.4373 118.652 62.7444 117.982 62.7444H103.326Z" fill="#202020"/><path d="M152.569 63.4981C149.888 63.4981 147.488 62.6048 145.366 60.8181C143.244 59.0314 141.541 56.5188 140.257 53.2804C139.029 49.9862 138.415 46.1895 138.415 41.8903C138.415 37.4793 139.057 33.5989 140.341 30.2488C141.625 26.8988 143.384 24.2745 145.617 22.3762C147.851 20.4778 150.335 19.5286 153.071 19.5286C156.365 19.5286 159.017 20.8966 161.027 23.6324C163.093 26.3125 164.126 30.6955 164.126 36.7814C164.126 38.6239 163.428 39.5452 162.032 39.5452H146.12C145.003 39.5452 144.445 40.1873 144.445 41.4715C144.445 47.3899 145.31 51.8288 147.041 54.788C148.772 57.7472 150.977 59.2268 153.657 59.2268C155.779 59.2268 157.51 58.473 158.85 56.9655C160.19 55.458 161.279 52.9175 162.116 49.3441C162.284 48.73 162.647 48.4229 163.205 48.4229C163.875 48.4229 164.126 48.9812 163.959 50.0979C163.065 55.0671 161.642 58.5568 159.687 60.5668C157.733 62.521 155.36 63.4981 152.569 63.4981ZM145.868 37.4514H154.327C157.007 37.4514 158.347 36.0556 158.347 33.2639C158.347 29.6346 157.901 26.7871 157.007 24.7212C156.114 22.6553 154.774 21.6224 152.987 21.6224C150.81 21.6224 148.967 22.8787 147.46 25.3912C146.008 27.9038 145.059 31.4772 144.612 36.1114C144.5 37.0048 144.919 37.4514 145.868 37.4514Z" fill="#202020"/><path d="M178.907 63.4981C176.953 63.4981 175.334 62.8281 174.05 61.4881C172.821 60.0922 172.207 57.8309 172.207 54.7042V23.3812C172.207 22.7112 171.872 22.3762 171.202 22.3762H168.773C167.88 22.3762 167.433 22.0412 167.433 21.3712C167.433 20.9245 167.685 20.5336 168.187 20.1986C170.03 18.9144 171.509 17.5465 172.626 16.0948C173.743 14.5873 174.72 12.5493 175.557 9.98096C175.948 8.80844 176.423 8.22219 176.981 8.22219C177.595 8.22219 177.902 8.66886 177.902 9.56221V18.8586C177.902 19.6403 178.293 20.0311 179.075 20.0311H184.519C185.412 20.0311 185.859 20.422 185.859 21.2037C185.859 21.9853 185.412 22.3762 184.519 22.3762H179.075C178.293 22.3762 177.902 22.767 177.902 23.5487V54.788C177.902 56.0163 178.098 56.9934 178.488 57.7193C178.879 58.3893 179.605 58.7243 180.666 58.7243C181.839 58.7243 182.788 58.138 183.514 56.9655C184.295 55.793 184.798 53.8946 185.021 51.2704C185.133 50.4887 185.496 50.0979 186.11 50.0979C186.78 50.0979 187.115 50.5166 187.115 51.3542C186.947 55.6534 186.054 58.7522 184.435 60.6506C182.871 62.5489 181.029 63.4981 178.907 63.4981Z" fill="#202020"/></svg>`,

  wegrewup: `<svg width="240" height="60" viewBox="0 0 240 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="120" y="42" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="900" fill="#202020" text-anchor="middle" letter-spacing="-1">wegrewup</text>
    <rect x="36" y="50" width="168" height="4" rx="2" fill="#2A2FD9"/>
  </svg>`,

  tk: `<svg width="100" height="60" viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="50" y="45" font-family="Georgia, serif" font-size="44" font-weight="600" fill="#202020" text-anchor="middle">TK</text>
  </svg>`,
};

/* ----------------------------------------------------------------- Config */

export type RetroTvConfig = {
  shape?: string;
  cols?: number;
  circleRadius?: number;
  iconScale?: number;
  dotRadius?: number;
  phosphor?: string;
  ambient?: string;
  ambientBase?: number;
  baseLit?: number;
  curve?: number;
  vignette?: number;
  bloom?: number;
  bloomVariation?: number;
  ambientFlickerDepth?: number;
  ambientFlickerSpeed?: number;
  litFlickerDepth?: number;
  litFlickerSpeed?: number;
  litFlickerIntensity?: number;
  revealMs?: number;
  skin?: "crt" | "panel";
  screen?: string;
  gridDarken?: number;
  svgUrl?: string;
};

export const DEFAULT_CRT_CONFIG: Required<RetroTvConfig> = {
  shape: "circle",
  cols: 150,
  circleRadius: 0.28,
  iconScale: 0.6,
  dotRadius: 0.28,
  phosphor: "#525252",
  ambient: "#1a3a1e",
  ambientBase: 0.5,
  baseLit: 0.99,
  curve: 0,
  vignette: 0,
  bloom: 0,
  bloomVariation: 0.25,
  ambientFlickerDepth: 0.05,
  ambientFlickerSpeed: 6.5,
  litFlickerDepth: 1,
  litFlickerSpeed: 5.5,
  litFlickerIntensity: 0.45,
  revealMs: 1200,
  skin: "crt",
  screen: "#b4d8cd",
  gridDarken: 0.08,
  svgUrl: "",
};

/* ------------------------------------------------------------- WebGL Helpers */

function createShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function rasterizeImageToGrid(img: HTMLImageElement, cols: number, iconScale: number) {
  const rows = calcRows(cols);
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { cols, rows, coverage: new Float32Array(cols * rows), dissolve: makeDissolve(cols * rows) };

  ctx.clearRect(0, 0, cols, rows);
  const targetW = 0.9 * cols * iconScale;
  const targetH = 0.9 * rows * iconScale;
  const scale = Math.min(targetW / img.width, targetH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = (cols - drawW) / 2;
  const drawY = (rows - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  // Compute optical centroid to center precisely
  const imgData = ctx.getImageData(0, 0, cols, rows).data;
  let cxSum = 0;
  let cySum = 0;
  let alphaSum = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = imgData[(y * cols + x) * 4 + 3] / 255;
      if (a > 0.25) {
        cxSum += x * a;
        cySum += y * a;
        alphaSum += a;
      }
    }
  }

  const shiftX = alphaSum > 0 ? cols / 2 - (cxSum / alphaSum + 0.5) : 0;
  const shiftY = alphaSum > 0 ? Math.max(0, rows / 2 - (cySum / alphaSum + 0.5)) : 0;
  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(img, drawX + shiftX, drawY + shiftY, drawW, drawH);

  const finalData = ctx.getImageData(0, 0, cols, rows).data;
  const coverage = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const a = finalData[i * 4 + 3] / 255;
    coverage[i] = clamp01((a - 0.25) / 0.6);
  }

  return { cols, rows, coverage, dissolve: makeDissolve(cols * rows) };
}

/* ------------------------------------------------------ RetroTv Component */

export type RetroTvProps = {
  mode?: "scan" | "dissolve";
  config?: Partial<RetroTvConfig>;
  label?: string;
  className?: string;
  revealKey?: string;
  bezel?: "full" | "compact";
  onClick?: () => void;
  style?: CSSProperties;
};

export function RetroTv({
  mode = "scan",
  config,
  label,
  className = "",
  revealKey = "initial",
  bezel = "full",
  onClick,
  style,
}: RetroTvProps) {
  const mergedConfig: Required<RetroTvConfig> = { ...DEFAULT_CRT_CONFIG, ...config };
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridDataRef = useRef<{ cols: number; rows: number; coverage: Float32Array; dissolve: Float32Array } | null>(null);
  const currentCoverageRef = useRef<Float32Array | null>(null);
  const byteBufferRef = useRef<Uint8Array | null>(null);
  const animFrameRef = useRef<number>(0);
  const isIntersectingRef = useRef<boolean>(true);
  const requestFrameRef = useRef<() => void>(() => {});
  const revealStartTimeRef = useRef<number | null>(null);

  const cfgRef = useRef(mergedConfig);
  cfgRef.current = mergedConfig;
  const modeRef = useRef(mode);

  // Load and rasterize the shape/SVG
  useLayoutEffect(() => {
    const cols = mergedConfig.cols;
    const rows = calcRows(cols);
    currentCoverageRef.current = new Float32Array(cols * rows);
    byteBufferRef.current = new Uint8Array(cols * rows);

    const svgUrl = mergedConfig.svgUrl;
    const shape = mergedConfig.shape;

    // Check if shape is in PROJECT_SVGS (case-insensitive)
    const directSvg = PROJECT_SVGS[shape] ?? PROJECT_SVGS[shape.toLowerCase()] ?? null;

    if (!svgUrl && !directSvg && shape === "circle") {
      gridDataRef.current = makeCircleGrid(cols, mergedConfig.circleRadius);
      requestFrameRef.current();
      return;
    }

    gridDataRef.current = {
      cols,
      rows,
      coverage: new Float32Array(cols * rows),
      dissolve: makeDissolve(cols * rows),
    };

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      gridDataRef.current = rasterizeImageToGrid(img, cols, mergedConfig.iconScale);
      requestFrameRef.current();
    };

    if (svgUrl) {
      img.src = svgUrl;
    } else if (directSvg) {
      img.src = "data:image/svg+xml;utf8," + encodeURIComponent(directSvg);
    } else {
      gridDataRef.current = makeCircleGrid(cols, mergedConfig.circleRadius);
      requestFrameRef.current();
    }

    return () => {
      cancelled = true;
    };
  }, [
    mergedConfig.svgUrl,
    mergedConfig.shape,
    mergedConfig.cols,
    mergedConfig.circleRadius,
    mergedConfig.iconScale,
  ]);

  // Restart reveal animation on revealKey or mode changes
  useEffect(() => {
    modeRef.current = mode;
    revealStartTimeRef.current = null;
    requestFrameRef.current();
  }, [mode, mergedConfig.shape, mergedConfig.svgUrl, revealKey]);

  // Visibility observer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting;
        if (entry.isIntersecting) requestFrameRef.current();
      },
      { rootMargin: "100px" },
    );
    io.observe(canvas);
    return () => io.disconnect();
  }, []);

  // WebGL2 lifecycle and render loop
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!gridDataRef.current) {
      const g = makeCircleGrid(cfgRef.current.cols, cfgRef.current.circleRadius);
      gridDataRef.current = g;
      currentCoverageRef.current = new Float32Array(g.cols * g.rows);
      byteBufferRef.current = new Uint8Array(g.cols * g.rows);
    }

    const gl = canvas.getContext("webgl2", {
      antialias: true,
      premultipliedAlpha: false,
    });

    if (!gl) {
      console.warn("RetroTv: WebGL2 unavailable, falling back to 2D context.");
      return;
    }

    let program: WebGLProgram;
    try {
      const vs = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) ?? "WebGL link failed");
      }
    } catch (err) {
      console.error(err);
      return;
    }

    gl.useProgram(program);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const uniforms = {
      grid: gl.getUniformLocation(program, "uGrid"),
      gridSize: gl.getUniformLocation(program, "uGridSize"),
      time: gl.getUniformLocation(program, "uTime"),
      curve: gl.getUniformLocation(program, "uCurve"),
      vignette: gl.getUniformLocation(program, "uVignette"),
      dotSoft: gl.getUniformLocation(program, "uDotSoft"),
      on: gl.getUniformLocation(program, "uOn"),
      off: gl.getUniformLocation(program, "uOff"),
      ambient: gl.getUniformLocation(program, "uAmbient"),
      lit: gl.getUniformLocation(program, "uLit"),
      bloom: gl.getUniformLocation(program, "uBloom"),
      bloomVar: gl.getUniformLocation(program, "uBloomVar"),
      ambFlick: gl.getUniformLocation(program, "uAmbFlick"),
      litFlick: gl.getUniformLocation(program, "uLitFlick"),
      twinkle: gl.getUniformLocation(program, "uTwinkle"),
      reduced: gl.getUniformLocation(program, "uReduced"),
      crt: gl.getUniformLocation(program, "uCrt"),
      screen: gl.getUniformLocation(program, "uScreen"),
      gridDarken: gl.getUniformLocation(program, "uGridDarken"),
    };

    gl.uniform1i(uniforms.grid, 0);

    let lastCols = -1;
    let lastRows = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        requestFrameRef.current();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const startTime = performance.now();

    const render = (timeNow: number) => {
      animFrameRef.current = 0;
      if (document.hidden || !isIntersectingRef.current) return;

      const cfg = cfgRef.current;
      const grid = gridDataRef.current;
      const targetCov = currentCoverageRef.current;

      if (grid && targetCov) {
        const { cols, rows, coverage, dissolve } = grid;

        if (revealStartTimeRef.current === null) {
          revealStartTimeRef.current = timeNow;
        }

        const elapsed = timeNow - revealStartTimeRef.current;
        const phase = elapsed < cfg.revealMs ? "reveal" : "hold";
        const progress = phase === "reveal" ? elapsed / cfg.revealMs : 1;
        const currentMode = modeRef.current;
        const step = Math.floor(timeNow / 42);

        // Update dots with scanline reveal logic
        for (let y = 0; y < rows; y++) {
          const rowNorm = rows > 1 ? y / (rows - 1) : 0;
          for (let x = 0; x < cols; x++) {
            const idx = y * cols + x;
            const cov = coverage[idx];
            if (cov <= 0.001) {
              targetCov[idx] = 0;
              continue;
            }

            let mult = 1;
            if (phase === "reveal") {
              const thresh =
                currentMode === "scan"
                  ? clamp01(rowNorm / 1.12 + (dissolve[idx] - 0.5) * 0.07)
                  : 0.86 * dissolve[idx];
              const edge = (progress - thresh) / 0.09;

              if (edge <= 0) {
                mult = 0;
              } else if (edge < 1) {
                const inv = 1 - edge;
                const rnd =
                  pseudoRandom(12.9898 * idx + 78.233 * step) < 0.5 * inv
                    ? 0.18 + 0.55 * pseudoRandom(3.7 * idx + step)
                    : 1;
                mult = easeOutCubic(edge) * rnd;
              }
            }

            targetCov[idx] = cov * mult;
          }
        }

        // Upload texture
        let u8 = byteBufferRef.current;
        if (!u8 || u8.length !== cols * rows) {
          u8 = byteBufferRef.current = new Uint8Array(cols * rows);
        }
        for (let i = 0; i < targetCov.length; i++) {
          u8[i] = (255 * targetCov[i]) | 0;
        }

        if (cols !== lastCols || rows !== lastRows) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, u8);
          lastCols = cols;
          lastRows = rows;
        } else {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, u8);
        }

        // Set uniforms
        const onRgb = hexToRgb01(cfg.phosphor);
        const offRgb = hexToRgb01(cfg.ambient);
        const screenRgb = hexToRgb01(cfg.screen);

        gl.uniform2f(uniforms.gridSize, cols, rows);
        gl.uniform1f(uniforms.time, (timeNow - startTime) / 1000);
        gl.uniform1f(uniforms.curve, cfg.curve);
        gl.uniform1f(uniforms.vignette, cfg.vignette);
        gl.uniform1f(uniforms.dotSoft, cfg.dotRadius);
        gl.uniform3f(uniforms.on, onRgb[0], onRgb[1], onRgb[2]);
        gl.uniform3f(uniforms.off, offRgb[0], offRgb[1], offRgb[2]);
        gl.uniform1f(uniforms.ambient, cfg.ambientBase);
        gl.uniform1f(uniforms.lit, cfg.baseLit);
        gl.uniform1f(uniforms.bloom, cfg.bloom);
        gl.uniform1f(uniforms.bloomVar, cfg.bloomVariation);
        gl.uniform2f(uniforms.ambFlick, cfg.ambientFlickerDepth, cfg.ambientFlickerSpeed);
        gl.uniform2f(uniforms.litFlick, cfg.litFlickerDepth, cfg.litFlickerSpeed);
        gl.uniform1f(uniforms.twinkle, cfg.litFlickerIntensity);
        gl.uniform1f(uniforms.reduced, 0.0);
        gl.uniform1f(uniforms.crt, cfg.skin === "crt" ? 1.0 : 0.0);
        gl.uniform3f(uniforms.screen, screenRgb[0], screenRgb[1], screenRgb[2]);
        gl.uniform1f(uniforms.gridDarken, cfg.gridDarken);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    const triggerFrame = () => {
      if (!animFrameRef.current) {
        animFrameRef.current = requestAnimationFrame(render);
      }
    };

    requestFrameRef.current = triggerFrame;
    triggerFrame();

    const onVisibility = () => {
      if (!document.hidden) triggerFrame();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      requestFrameRef.current = () => {};
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
      ro.disconnect();
      gl.deleteProgram(program);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
    };
  }, []);

  // Bezel configuration exact to Sayan's design
  const bezelStyle =
    bezel === "compact"
      ? {
          pad: "2px",
          outerR: "4px",
          border: "1px",
          innerR: "2px",
          canvasR: "1px",
          inset: "-0.5px",
          shadow:
            "inset 0 0.95px 4.56px 0 #000000, inset 0 7.327px 7.327px 0 rgba(0,0,0,0.24), inset 0 3.061px 3.061px 0 rgba(0,0,0,0.17), inset 0 1.636px 1.636px 0 rgba(0,0,0,0.14), inset 0 0.917px 0.917px 0 rgba(0,0,0,0.12), inset 0 0.487px 0.487px 0 rgba(0,0,0,0.1), inset 0 0.203px 0.203px 0 rgba(0,0,0,0.07)",
        }
      : {
          pad: "6px",
          outerR: "16px",
          border: "5px",
          innerR: "12px",
          canvasR: "7px",
          inset: "-2.5px",
          shadow:
            "inset 0 4.54px 21.8px 0 #000000, inset 0 35.024px 35.024px 0 rgba(0,0,0,0.24), inset 0 14.632px 14.632px 0 rgba(0,0,0,0.17), inset 0 7.823px 7.823px 0 rgba(0,0,0,0.14), inset 0 4.386px 4.386px 0 rgba(0,0,0,0.12), inset 0 2.329px 2.329px 0 rgba(0,0,0,0.1), inset 0 0.969px 0.969px 0 rgba(0,0,0,0.07)",
        };

  return (
    <div
      className={`about-retro-tv-wrapper ${className}`}
      onClick={onClick}
      style={style}
    >
      <div
        className="about-retro-tv-outer"
        style={{
          padding: bezelStyle.pad,
          borderRadius: bezelStyle.outerR,
          background: "var(--crt-frame)",
        }}
      >
        <div
          className="about-retro-tv-inner"
          style={{
            position: "relative",
            border: `${bezelStyle.border} solid #000000`,
            borderRadius: bezelStyle.innerR,
          }}
        >
          <canvas
            ref={canvasRef}
            aria-label={label ? `${label}, Retro CRT TV dot-matrix render` : "Retro CRT display"}
            role={label ? "img" : undefined}
            style={{
              width: "100%",
              aspectRatio: "980 / 580",
              display: "block",
              borderRadius: bezelStyle.canvasR,
              background: "#000000",
            }}
          />
          {/* Inner 3D CRT shadow overlay */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: bezelStyle.inset,
              borderRadius: bezelStyle.innerR,
              pointerEvents: "none",
              boxShadow: bezelStyle.shadow,
            }}
          />
        </div>
      </div>
    </div>
  );
}
