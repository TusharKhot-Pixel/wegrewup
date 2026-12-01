import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "./brand-icon";

const NUM_BINS = 14;

/**
 * Pre-renders a soft-feathered vertical phosphor glow sprite per brightness tier.
 * Using pre-blurred offscreen sprites gives velvety optical softness and luminous
 * halo bleed at 60fps without expensive per-frame Gaussian blur filters.
 */
function createGlowSprites(): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];
  for (let i = 0; i < NUM_BINS; i++) {
    const t = (i + 1) / NUM_BINS;
    const w = 22;
    const h = 28;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const sctx = c.getContext("2d");
    if (sctx) {
      const cx = w * 0.5;
      const cy = h * 0.5;

      // Wide atmospheric halo so bright regions softly illuminate surrounding dark space
      const haloR = 5.0 + t * 6.5;
      const haloAlpha = 0.015 + Math.pow(t, 1.8) * 0.36;
      const halo = sctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
      halo.addColorStop(0, `rgba(255, 255, 255, ${haloAlpha.toFixed(3)})`);
      halo.addColorStop(0.5, `rgba(235, 238, 244, ${(haloAlpha * 0.42).toFixed(3)})`);
      halo.addColorStop(1, "rgba(255, 255, 255, 0)");
      sctx.fillStyle = halo;
      sctx.fillRect(0, 0, w, h);

      // Soft feathered vertical capsule core (vertical stretch on brighter tiers)
      const stretchY = 1.08 + t * 0.42;
      const coreR = 1.8 + t * 2.4;
      const coreAlpha = 0.05 + Math.pow(t, 1.25) * 0.95;
      sctx.save();
      sctx.translate(cx, cy);
      sctx.scale(1, stretchY);
      const core = sctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
      core.addColorStop(0, `rgba(255, 255, 255, ${coreAlpha.toFixed(3)})`);
      core.addColorStop(0.45, `rgba(242, 244, 248, ${(coreAlpha * 0.68).toFixed(3)})`);
      core.addColorStop(0.82, `rgba(215, 220, 228, ${(coreAlpha * 0.18).toFixed(3)})`);
      core.addColorStop(1, "rgba(255, 255, 255, 0)");
      sctx.fillStyle = core;
      sctx.beginPath();
      sctx.arc(0, 0, coreR, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();
    }
    sprites.push(c);
  }
  return sprites;
}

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
 * Soft-focus 60fps procedural monochrome glowing halftone matrix canvas.
 * Draws feathered circular-to-vertical phosphor dots + soft atmospheric blooms on #000000.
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

    const sprites = createGlowSprites();
    const spriteW = 22;
    const spriteH = 28;
    const halfSw = spriteW * 0.5;
    const halfSh = spriteH * 0.5;

    const seed = Math.random() * 1000;
    const driftAx = (Math.random() - 0.5) * 0.36;
    const driftAy = (Math.random() - 0.5) * 0.36;
    const bloomAngleA = Math.random() * Math.PI * 2;
    const bloomAngleB = Math.random() * Math.PI * 2;
    const voidAngle = Math.random() * Math.PI * 2;

    const stepX = 7;
    const stepY = 7;
    const coarseStride = 3;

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

      cols = Math.ceil(width / stepX) + 1;
      rows = Math.ceil(height / stepY) + 1;
      cCols = Math.ceil(cols / coarseStride) + 2;
      cRows = Math.ceil(rows / coarseStride) + 2;
      field = new Float32Array(cCols * cRows);

      colJitter = new Float32Array(cols);
      colSpeed = new Float32Array(cols);
      colPhase = new Float32Array(cols);
      for (let x = 0; x < cols; x++) {
        const nCol = smoothNoise(x * 0.42, 1.5, seed);
        colJitter[x] = 0.72 + nCol * 0.44;
        colSpeed[x] = 0.55 + smoothNoise(x * 0.35, 7.2, seed) * 0.75;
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

    const startTime = performance.now();
    let rafId = 0;

    const drawFrame = (now: number) => {
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Gentle wandering focal light clusters + soft dark void trough
      const bx1 = width * (0.45 + Math.sin(t * 0.38 + bloomAngleA) * 0.085);
      const by1 = height * (0.53 + Math.cos(t * 0.32 + bloomAngleA) * 0.075);
      const bx2 = width * (0.56 + Math.cos(t * 0.28 + bloomAngleB) * 0.14);
      const by2 = height * (0.43 + Math.sin(t * 0.34 + bloomAngleB) * 0.12);
      const vx1 = width * (0.54 + Math.sin(t * 0.24 + voidAngle) * 0.17);
      const vy1 = height * (0.59 + Math.cos(t * 0.21 + voidAngle) * 0.13);

      const invR1 = 1 / Math.max(width * 0.13, 105);
      const invR2 = 1 / Math.max(width * 0.21, 165);
      const invVr = 1 / Math.max(width * 0.22, 175);

      const ox = t * (0.3 + driftAx);
      const oy = t * (0.22 + driftAy);
      const invScale = coarseStride / 17;

      for (let cy = 0; cy < cRows; cy++) {
        const py = cy * coarseStride * stepY;
        const sy = cy * invScale;
        for (let cx = 0; cx < cCols; cx++) {
          const px = cx * coarseStride * stepX;
          const sx = cx * invScale;

          const n1 = smoothNoise(sx * 0.85 + ox, sy * 0.85 - oy, seed);
          const n2 = smoothNoise(sx * 1.75 - ox * 1.3, sy * 1.75 + oy * 1.1, seed + 17.3);
          const n3 = smoothNoise(sx * 3.4 + t * 0.42, sy * 3.4 - t * 0.32, seed + 53.1);
          const fbm = n1 * 0.56 + n2 * 0.3 + n3 * 0.14;

          const dx1 = (px - bx1) * invR1;
          const dy1 = (py - by1) * invR1;
          const d1 = dx1 * dx1 + dy1 * dy1;
          const bloom1 = d1 < 4.5 ? Math.exp(-d1 * 1.25) * 0.82 : 0;

          const dx2 = (px - bx2) * invR2;
          const dy2 = (py - by2) * invR2;
          const d2 = dx2 * dx2 + dy2 * dy2;
          const bloom2 = d2 < 4.0 ? Math.exp(-d2 * 1.15) * 0.46 : 0;

          const vdx = (px - vx1) * invVr;
          const vdy = (py - vy1) * invVr;
          const vd = vdx * vdx + vdy * vdy;
          const voidDip = vd < 3.4 ? Math.exp(-vd * 1.1) * 0.44 : 0;

          const shaped = Math.max(0, (fbm - 0.2) * 1.15);
          field[cy * cCols + cx] = Math.min(1.18, Math.max(0, shaped + bloom1 + bloom2 - voidDip));
        }
      }

      // Additive volumetric white mist behind glowing clusters
      const glowRadius = Math.max(width * 0.16, 125);
      const mist1 = ctx.createRadialGradient(bx1, by1, 0, bx1, by1, glowRadius);
      mist1.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      mist1.addColorStop(0.42, "rgba(235, 238, 245, 0.08)");
      mist1.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = mist1;
      ctx.fillRect(bx1 - glowRadius, by1 - glowRadius, glowRadius * 2, glowRadius * 2);

      const glowRadius2 = Math.max(width * 0.2, 160);
      const mist2 = ctx.createRadialGradient(bx2, by2, 0, bx2, by2, glowRadius2);
      mist2.addColorStop(0, "rgba(245, 247, 252, 0.12)");
      mist2.addColorStop(0.5, "rgba(225, 228, 235, 0.04)");
      mist2.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = mist2;
      ctx.fillRect(bx2 - glowRadius2, by2 - glowRadius2, glowRadius2 * 2, glowRadius2 * 2);

      // Stamp pre-blurred phosphor glow sprites with screen blend so adjacent haloes merge softly
      ctx.globalCompositeOperation = "screen";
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

          if (base < 0.025) continue;

          const rnd = dotRand[rowOffset + ix];
          const colWave =
            0.5 + 0.5 * Math.sin(ny * 8.5 - t * colSpeed[ix] * 1.2 + colPhase[ix]);
          const colMod = colJitter[ix] * (0.72 + 0.3 * colWave);
          const twinkle = 0.88 + 0.12 * Math.sin(t * (1.1 + rnd * 1.8) + rnd * 6.2831);

          let intensity = base * colMod * twinkle * (0.84 + rnd * 0.24);
          if (intensity < 0.025) continue;

          if (intensity > 1) intensity = 1;
          const bin = Math.min(NUM_BINS - 1, Math.floor(intensity * NUM_BINS));
          ctx.drawImage(sprites[bin], ix * stepX - halfSw, py - halfSh);
        }
      }
      ctx.globalCompositeOperation = "source-over";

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
