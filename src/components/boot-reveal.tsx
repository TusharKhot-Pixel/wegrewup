import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "./brand-icon";

const NUM_BINS = 12;
const BIN_STYLES = Array.from({ length: NUM_BINS }, (_, i) => {
  const t = (i + 1) / NUM_BINS;
  const v = Math.round(38 + Math.pow(t, 1.15) * 217);
  return `rgb(${v}, ${v}, ${v})`;
});

function hash2d(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Smooth value noise over integer grid with cubic Hermite interpolation.
 */
function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * Crisp 60fps procedural monochrome halftone matrix canvas.
 * Draws razor-sharp circular-to-vertical-capsule dots on pitch-black #000000
 * driven by multi-octave drifting FBM noise, column pulses, and luminous focal peaks.
 */
function BootTextureCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const seed = Math.random() * 1000;
    const driftAx = (Math.random() - 0.5) * 0.45;
    const driftAy = (Math.random() - 0.5) * 0.45;
    const bloomAngleA = Math.random() * Math.PI * 2;
    const bloomAngleB = Math.random() * Math.PI * 2;
    const voidAngle = Math.random() * Math.PI * 2;

    const stepX = 7;
    const stepY = 7;
    const coarseStride = 3; // evaluate heavy noise on 3x coarser field, then bilinearly interpolate

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let cCols = 0;
    let cRows = 0;
    let field = new Float32Array(0);
    let colJitter = new Float32Array(0);
    let colSpeed = new Float32Array(0);
    let colPhase = new Float32Array(0);
    let dotRand = new Float32Array(0);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 320);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";

      cols = Math.ceil(width / stepX) + 1;
      rows = Math.ceil(height / stepY) + 1;
      cCols = Math.ceil(cols / coarseStride) + 2;
      cRows = Math.ceil(rows / coarseStride) + 2;
      field = new Float32Array(cCols * cRows);

      colJitter = new Float32Array(cols);
      colSpeed = new Float32Array(cols);
      colPhase = new Float32Array(cols);
      for (let x = 0; x < cols; x++) {
        // Horizontally coherent smooth modulation prevents sharp barcode-like striping
        const nCol = smoothNoise(x * 0.42, 1.5, seed);
        colJitter[x] = 0.72 + nCol * 0.46;
        colSpeed[x] = 0.65 + smoothNoise(x * 0.35, 7.2, seed) * 0.85;
        colPhase[x] = smoothNoise(x * 0.3, 13.8, seed) * Math.PI * 2;
      }

      dotRand = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          dotRand[y * cols + x] = hash2d(x, y, seed);
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const binX: number[][] = Array.from({ length: NUM_BINS }, () => []);
    const binY: number[][] = Array.from({ length: NUM_BINS }, () => []);

    const startTime = performance.now();
    let rafId = 0;

    const drawFrame = (now: number) => {
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      for (let b = 0; b < NUM_BINS; b++) {
        binX[b].length = 0;
        binY[b].length = 0;
      }

      // Wandering luminous focal clusters & a moving dark void pocket
      const bx1 = width * (0.46 + Math.sin(t * 0.48 + bloomAngleA) * 0.085);
      const by1 = height * (0.52 + Math.cos(t * 0.39 + bloomAngleA) * 0.075);
      const bx2 = width * (0.55 + Math.cos(t * 0.33 + bloomAngleB) * 0.14);
      const by2 = height * (0.44 + Math.sin(t * 0.44 + bloomAngleB) * 0.12);
      const vx1 = width * (0.52 + Math.sin(t * 0.31 + voidAngle) * 0.18);
      const vy1 = height * (0.58 + Math.cos(t * 0.27 + voidAngle) * 0.14);

      const invR1 = 1 / Math.max(width * 0.12, 95);
      const invR2 = 1 / Math.max(width * 0.18, 145);
      const invVr = 1 / Math.max(width * 0.22, 170);

      // Compute smooth multi-octave drifting FBM + bloom/void field on coarse grid
      const ox = t * (0.38 + driftAx);
      const oy = t * (0.26 + driftAy);
      const invScale = coarseStride / 16;

      for (let cy = 0; cy < cRows; cy++) {
        const py = cy * coarseStride * stepY;
        const sy = cy * invScale;
        for (let cx = 0; cx < cCols; cx++) {
          const px = cx * coarseStride * stepX;
          const sx = cx * invScale;

          const n1 = smoothNoise(sx * 0.9 + ox, sy * 0.9 - oy, seed);
          const n2 = smoothNoise(sx * 1.9 - ox * 1.4, sy * 1.9 + oy * 1.2, seed + 17.3);
          const n3 = smoothNoise(sx * 3.8 + t * 0.55, sy * 3.8 - t * 0.42, seed + 53.1);
          const fbm = n1 * 0.54 + n2 * 0.31 + n3 * 0.15;

          const dx1 = (px - bx1) * invR1;
          const dy1 = (py - by1) * invR1;
          const d1 = dx1 * dx1 + dy1 * dy1;
          const bloom1 = d1 < 4.5 ? Math.exp(-d1 * 1.35) * 0.78 : 0;

          const dx2 = (px - bx2) * invR2;
          const dy2 = (py - by2) * invR2;
          const d2 = dx2 * dx2 + dy2 * dy2;
          const bloom2 = d2 < 4.0 ? Math.exp(-d2 * 1.25) * 0.42 : 0;

          const vdx = (px - vx1) * invVr;
          const vdy = (py - vy1) * invVr;
          const vd = vdx * vdx + vdy * vdy;
          const voidDip = vd < 3.2 ? Math.exp(-vd * 1.2) * 0.42 : 0;

          // S-curve contrast push so dark areas cleanly drop into #000 gaps
          const shaped = Math.max(0, (fbm - 0.24) * 1.22);
          field[cy * cCols + cx] = Math.min(1.15, Math.max(0, shaped + bloom1 + bloom2 - voidDip));
        }
      }

      // Bilinearly sample smooth field per dot + add crisp vertical column motion & twinkle
      for (let iy = 0; iy < rows; iy++) {
        const py = iy * stepY;
        const gy = iy / coarseStride;
        const cy0 = gy | 0;
        const fy = gy - cy0;
        const r0 = cy0 * cCols;
        const r1 = (cy0 + 1) * cCols;
        const rowOffset = iy * cols;
        const ny = py / height;

        for (let ix = 0; ix < cols; ix++) {
          const gx = ix / coarseStride;
          const cx0 = gx | 0;
          const fx = gx - cx0;

          const f00 = field[r0 + cx0];
          const f10 = field[r0 + cx0 + 1];
          const f01 = field[r1 + cx0];
          const f11 = field[r1 + cx0 + 1];
          const base =
            f00 + (f10 - f00) * fx + (f01 - f00) * fy + (f00 - f10 - f01 + f11) * fx * fy;

          if (base < 0.06) continue;

          const rnd = dotRand[rowOffset + ix];
          const colWave =
            0.5 + 0.5 * Math.sin(ny * 10.0 - t * colSpeed[ix] * 1.45 + colPhase[ix]);
          const colMod = colJitter[ix] * (0.68 + 0.36 * colWave);
          const twinkle = 0.86 + 0.14 * Math.sin(t * (1.4 + rnd * 2.2) + rnd * 6.2831);

          let intensity = base * colMod * twinkle * (0.82 + rnd * 0.28);
          if (intensity < 0.09) continue;

          if (intensity > 1) intensity = 1;
          const bin = Math.min(NUM_BINS - 1, Math.floor(intensity * NUM_BINS));
          binX[bin].push(ix * stepX);
          binY[bin].push(py);
        }
      }

      // Render crisp rounded dots/vertical capsules per brightness tier
      for (let b = 0; b < NUM_BINS; b++) {
        const xs = binX[b];
        const ys = binY[b];
        const count = xs.length;
        if (count === 0) continue;

        const norm = (b + 1) / NUM_BINS;
        const dotWidth = 1.65 + norm * 2.05;
        // Faint dots remain circular (~0.05px span); bright clusters swell gently vertically
        const halfLen = norm > 0.52 ? (norm - 0.52) * 1.85 : 0.05;

        ctx.lineWidth = dotWidth;
        ctx.strokeStyle = BIN_STYLES[b];

        if (b >= NUM_BINS - 2) {
          ctx.shadowBlur = b === NUM_BINS - 1 ? 8 : 4;
          ctx.shadowColor = "rgba(255, 255, 255, 0.72)";
        } else if (ctx.shadowBlur !== 0) {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const x = xs[i];
          const y = ys[i];
          ctx.moveTo(x, y - halfLen);
          ctx.lineTo(x, y + halfLen);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="about-boot-backdrop" aria-hidden="true" />;
}

/* ------------------------------------------------------------------ startup
   5-stage VoidwareLabs-style boot reveal:
   - Center aperture grows step-by-step from a compact rounded orb to full-bleed
   - Left side displays our BrandIcon performing a 3D Y-axis spin synced to each step
   - Right side performs VoidwareLabs's blurred character-by-character vertical roll
   --------------------------------------------------------------------------- */

function RollingLabel({ text }: { text: string }) {
  const prevTextRef = useRef(text);
  const [pair, setPair] = useState<{ prev: string | null; curr: string; key: number }>({
    prev: null,
    curr: text,
    key: 0,
  });

  useEffect(() => {
    if (text === prevTextRef.current) return;
    const prev = prevTextRef.current;
    prevTextRef.current = text;
    setPair((p) => ({ prev, curr: text, key: p.key + 1 }));
  }, [text]);

  if (pair.prev === null) {
    return (
      <span className="about-boot-label is-right" aria-label={pair.curr}>
        {pair.curr}
      </span>
    );
  }

  const maxLen = Math.max(pair.prev.length, pair.curr.length);
  let prefixOk = true;
  const sameMask = Array.from({ length: maxLen }, (_, idx) => {
    prefixOk = prefixOk && pair.prev![idx] !== undefined && pair.prev![idx] === pair.curr[idx];
    return prefixOk;
  });

  return (
    <span className="about-boot-label is-right" aria-label={pair.curr}>
      <span key={pair.key} className="about-boot-roll is-anim" aria-hidden="true">
        <span className="about-boot-roll-a">
          {[...pair.prev].map((ch, idx) => (
            <i
              key={`a-${idx}`}
              className={sameMask[idx] ? "is-same" : undefined}
              style={{ "--d": `${idx * 22}ms` } as React.CSSProperties}
            >
              {ch}
            </i>
          ))}
        </span>
        <span className="about-boot-roll-b">
          {[...pair.curr].map((ch, idx) => (
            <i
              key={`b-${idx}`}
              className={sameMask[idx] ? "is-same" : undefined}
              style={{ "--d": `${idx * 22}ms` } as React.CSSProperties}
            >
              {ch}
            </i>
          ))}
        </span>
      </span>
    </span>
  );
}

const RIGHT_WORDS = ["Software", "Aesthetic", "Design", "Design", "Design"];

export function BootReveal({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState(1);
  const [leaving, setLeaving] = useState(false);
  const [skipped, setSkipped] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  });
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setSkipped(true);
      onDone();
      return;
    }

    const push = (fn: () => void, ms: number) =>
      timers.current.push(window.setTimeout(fn, ms));

    // Exact VoidwareLabs timing rhythm (1.0s, 1.9s, 2.7s, 3.45s, 4.4s -> fade out)
    push(() => setStage(2), 1000);
    push(() => setStage(3), 1900);
    push(() => setStage(4), 2700);
    push(() => setStage(5), 3450);
    push(() => setLeaving(true), 4350);
    push(() => onDone(), 5080);

    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, [onDone]);

  if (skipped) return null;

  const rightWord = RIGHT_WORDS[Math.min(stage - 1, RIGHT_WORDS.length - 1)];

  return (
    <div
      className={`about-boot${leaving ? " is-leaving" : ""}`}
      data-stage={stage}
      style={{ "--boot-step": stage } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="about-boot-box">
        <div className="about-boot-clip">
          <BootTextureCanvas />
        </div>

        <span className="about-boot-label is-left">
          <span className="about-boot-logo-3d">
            <BrandIcon size={32} />
          </span>
        </span>

        <RollingLabel text={rightWord} />
      </div>
    </div>
  );
}
