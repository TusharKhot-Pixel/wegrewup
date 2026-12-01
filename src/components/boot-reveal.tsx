import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "./brand-icon";

const NUM_BINS = 14;
const BIN_STYLES = Array.from({ length: NUM_BINS }, (_, i) => {
  const alpha = (0.04 + ((i + 1) / NUM_BINS) ** 1.35 * 0.96).toFixed(3);
  return `rgba(255, 255, 255, ${alpha})`;
});

function hash2d(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Smooth 60fps procedural monochrome halftone dot-matrix canvas.
 * Renders randomized organic silver/white vertical column waves and focal blooms on #000.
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

    // Randomized per-mount seeds so waves and focal clusters never repeat identically
    const seed = Math.random() * 1000;
    const p1 = Math.random() * Math.PI * 2;
    const p2 = Math.random() * Math.PI * 2;
    const p3 = Math.random() * Math.PI * 2;
    const p4 = Math.random() * Math.PI * 2;
    const bloomAngleA = Math.random() * Math.PI * 2;
    const bloomAngleB = Math.random() * Math.PI * 2;

    const stepX = 8;
    const stepY = 7;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let colJitter = new Float32Array(0);
    let colSpeed = new Float32Array(0);
    let colPhase = new Float32Array(0);
    let cellRand = new Float32Array(0);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 320);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / stepX) + 1;
      rows = Math.ceil(height / stepY) + 1;

      colJitter = new Float32Array(cols);
      colSpeed = new Float32Array(cols);
      colPhase = new Float32Array(cols);
      for (let x = 0; x < cols; x++) {
        colJitter[x] = 0.55 + hash2d(x, 1, seed) * 0.65;
        colSpeed[x] = 0.6 + hash2d(x, 2, seed) * 1.1;
        colPhase[x] = hash2d(x, 3, seed) * Math.PI * 2;
      }

      cellRand = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          cellRand[y * cols + x] = hash2d(x, y, seed);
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

      // Wandering luminous focal blooms: one near center-lower-left for Stage 1-3 glow,
      // another drifting smoothly across the upper-center plane.
      const bx1 = width * (0.47 + Math.sin(t * 0.55 + bloomAngleA) * 0.09);
      const by1 = height * (0.53 + Math.cos(t * 0.43 + bloomAngleA) * 0.08);
      const bx2 = width * (0.56 + Math.cos(t * 0.37 + bloomAngleB) * 0.16);
      const by2 = height * (0.42 + Math.sin(t * 0.49 + bloomAngleB) * 0.14);
      const invR1 = 1 / Math.max(width * 0.17, 130);
      const invR2 = 1 / Math.max(width * 0.23, 180);

      for (let iy = 0; iy < rows; iy++) {
        const py = iy * stepY;
        const rowOffset = iy * cols;
        const ny = py / height;

        for (let ix = 0; ix < cols; ix++) {
          const px = ix * stepX;
          const nx = px / width;
          const rnd = cellRand[rowOffset + ix];

          // Smooth multi-octave organic wave field
          const w1 = Math.sin(nx * 4.4 + ny * 2.1 + t * 0.42 + p1);
          const w2 = Math.cos(nx * 2.7 - ny * 4.8 + t * 0.34 + p2);
          const w3 = Math.sin((nx + ny) * 6.5 - t * 0.55 + p3);
          const w4 = Math.cos(nx * 9.2 + Math.sin(ny * 3.5 + t * 0.25) + p4);

          const cloud = 0.5 + 0.5 * (w1 * 0.36 + w2 * 0.3 + w3 * 0.2 + w4 * 0.14);

          // Vertical column streak & shimmer pulse
          const colWave =
            0.5 + 0.5 * Math.sin(ny * 7.5 - t * colSpeed[ix] * 1.15 + colPhase[ix]);
          const colMod = colJitter[ix] * (0.72 + 0.28 * colWave);

          // Focal bright clusters matching the dense glowing silver regions
          const dx1 = (px - bx1) * invR1;
          const dy1 = (py - by1) * invR1;
          const d1 = dx1 * dx1 + dy1 * dy1;
          const bloom1 = d1 < 3.6 ? Math.exp(-d1 * 1.45) * 0.72 : 0;

          const dx2 = (px - bx2) * invR2;
          const dy2 = (py - by2) * invR2;
          const d2 = dx2 * dx2 + dy2 * dy2;
          const bloom2 = d2 < 3.6 ? Math.exp(-d2 * 1.35) * 0.48 : 0;

          // Subtle random per-dot shimmer so texture feels alive
          const twinkle =
            0.84 + 0.16 * Math.sin(t * (1.2 + rnd * 2.1) + rnd * 6.2831);

          let intensity =
            (Math.pow(cloud, 1.55) * 0.72 * colMod + bloom1 + bloom2) * twinkle;
          intensity *= 0.8 + rnd * 0.28;

          if (intensity < 0.055) continue;
          const clamped = intensity > 1 ? 1 : intensity;
          const bin = Math.min(NUM_BINS - 1, Math.floor(clamped * NUM_BINS));
          binX[bin].push(px);
          binY[bin].push(py);
        }
      }

      // Draw each brightness tier in one batched path; bright dots stretch taller into columns
      for (let b = 0; b < NUM_BINS; b++) {
        const xs = binX[b];
        const ys = binY[b];
        const count = xs.length;
        if (count === 0) continue;

        const norm = (b + 1) / NUM_BINS;
        const dotW = 2.0 + norm * 1.75;
        const dotH = 2.4 + norm * 3.85;
        const halfW = dotW * 0.5;
        const halfH = dotH * 0.5;

        ctx.fillStyle = BIN_STYLES[b];
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          ctx.rect(xs[i] - halfW, ys[i] - halfH, dotW, dotH);
        }
        ctx.fill();
      }

      // Soft pure-white radial aura behind the leading bright focal cluster
      const grad = ctx.createRadialGradient(bx1, by1, 0, bx1, by1, Math.max(width * 0.15, 110));
      grad.addColorStop(0, "rgba(255, 255, 255, 0.13)");
      grad.addColorStop(0.55, "rgba(255, 255, 255, 0.04)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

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
