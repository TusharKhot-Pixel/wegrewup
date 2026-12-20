import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface HomeHeroProps {
  isCompact: boolean;
  onScrollDown: () => void;
}

const GRID_N = 4; // Bold 4x4 architectural cube blocks matching reference scale

interface VoxelState {
  lift: number;
  targetLift: number;
  seedCode: string;
}

// Lookup helper to get continuous field + thermal color (shared between top face & 3D side walls)
function sampleThermalPalette(val: number, bThreshold: number): [number, number, number] {
  // Bold stepped thermal false-color palette: deep navy -> cobalt -> electric cyan -> lime -> cadmium yellow -> white -> crimson red
  const qVal = Math.max(0, Math.min(1, val + (bThreshold - 0.5) * 0.095));

  if (qVal < 0.16) {
    // Deep violet / dark cobalt eddy core
    return [24, 28, 128];
  }
  if (qVal < 0.3) {
    // Electric cobalt blue + magenta accent edge
    return qVal < 0.22 ? [108, 34, 212] : [26, 84, 245];
  }
  if (qVal < 0.44) {
    // Bright neon cyan
    return [0, 232, 248];
  }
  if (qVal < 0.56) {
    // Vivid green contour ring
    return [22, 224, 88];
  }
  if (qVal < 0.78) {
    // Bold signal crimson red sweeping mass
    return [230, 18, 30];
  }
  if (qVal < 0.91) {
    // Saturated cadmium yellow highlight
    return [255, 228, 0];
  }
  // White dithered stipple peaks inside yellow zones
  return [252, 253, 250];
}

function createContourTextures(size: number): {
  mono: HTMLCanvasElement;
  thermal: HTMLCanvasElement;
  gridColors: [number, number, number][];
} {
  const mono = document.createElement("canvas");
  const thermal = document.createElement("canvas");
  mono.width = size;
  mono.height = size;
  thermal.width = size;
  thermal.height = size;

  const mCtx = mono.getContext("2d");
  const tCtx = thermal.getContext("2d");
  const gridColors: [number, number, number][] = Array.from(
    { length: GRID_N * GRID_N },
    () => [212, 24, 34] as [number, number, number],
  );
  if (!mCtx || !tCtx) return { mono, thermal, gridColors };

  // Render at half-res (256x256) and scale crisp with imageSmoothingEnabled=false for chunky pixel dither look!
  const res = 192;
  const offMono = document.createElement("canvas");
  const offTherm = document.createElement("canvas");
  offMono.width = res;
  offMono.height = res;
  offTherm.width = res;
  offTherm.height = res;
  const omCtx = offMono.getContext("2d");
  const otCtx = offTherm.getContext("2d");
  if (!omCtx || !otCtx) return { mono, thermal, gridColors };

  const mImg = omCtx.createImageData(res, res);
  const tImg = otCtx.createImageData(res, res);
  const md = mImg.data;
  const td = tImg.data;

  // Ordered 4x4 Bayer matrix
  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ];

  const cellBucketsR = new Array(GRID_N * GRID_N).fill(0);
  const cellBucketsG = new Array(GRID_N * GRID_N).fill(0);
  const cellBucketsB = new Array(GRID_N * GRID_N).fill(0);
  const cellCounts = new Array(GRID_N * GRID_N).fill(0);

  for (let y = 0; y < res; y++) {
    const ny = (y / res) * 2 - 1;
    const gr = Math.min(GRID_N - 1, Math.floor((y / res) * GRID_N));
    for (let x = 0; x < res; x++) {
      const nx = (x / res) * 2 - 1;
      const gc = Math.min(GRID_N - 1, Math.floor((x / res) * GRID_N));
      const gIdx = gr * GRID_N + gc;

      // Swirling dual-vortex topographic field mirroring reference contour eddies
      const v1 = Math.sin(nx * 3.1 + Math.cos(ny * 2.8) * 1.6);
      const v2 = Math.cos(ny * 3.3 - Math.sin(nx * 2.6) * 1.5);
      const swirlDist = Math.hypot(nx - 0.18, ny + 0.12);
      const eddyDist = Math.hypot(nx + 0.28, ny - 0.24);
      const raw =
        v1 * 0.42 +
        v2 * 0.34 +
        Math.sin(swirlDist * 7.2) * 0.28 -
        eddyDist * 0.38;

      const val = Math.max(0, Math.min(1, raw * 0.52 + 0.54));
      const bThreshold = bayer[(y & 3) * 4 + (x & 3)] / 16;
      const contourEdge = Math.abs(((val * 9) % 1) - 0.5) < 0.085;

      const idx = (y * res + x) * 4;

      // Monochrome emerald dithered CAD raster
      const monoOn = val + (contourEdge ? 0.16 : 0) > bThreshold * 0.82 + 0.22;
      if (monoOn) {
        md[idx] = 178;
        md[idx + 1] = 228;
        md[idx + 2] = 196;
        md[idx + 3] = contourEdge ? 196 : Math.round(48 + val * 84);
      } else {
        md[idx] = 22;
        md[idx + 1] = 88;
        md[idx + 2] = 52;
        md[idx + 3] = 68;
      }

      // Stepped chunky false-color thermal shader map
      const [tr, tg, tb] = sampleThermalPalette(val, bThreshold);
      td[idx] = tr;
      td[idx + 1] = tg;
      td[idx + 2] = tb;
      td[idx + 3] = 255;

      cellBucketsR[gIdx] += tr;
      cellBucketsG[gIdx] += tg;
      cellBucketsB[gIdx] += tb;
      cellCounts[gIdx] += 1;
    }
  }

  for (let i = 0; i < GRID_N * GRID_N; i++) {
    const c = Math.max(1, cellCounts[i]);
    gridColors[i] = [
      Math.round(cellBucketsR[i] / c),
      Math.round(cellBucketsG[i] / c),
      Math.round(cellBucketsB[i] / c),
    ];
  }

  omCtx.putImageData(mImg, 0, 0);
  otCtx.putImageData(tImg, 0, 0);

  mCtx.imageSmoothingEnabled = false;
  mCtx.drawImage(offMono, 0, 0, size, size);

  tCtx.imageSmoothingEnabled = false;
  tCtx.drawImage(offTherm, 0, 0, size, size);

  return { mono, thermal, gridColors };
}

function CornerPixelIcon({
  variant,
  highlighted,
}: {
  variant: "ring" | "morph" | "plus" | "stacks";
  highlighted?: boolean;
}) {
  if (variant === "ring") {
    return (
      <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d="M3 0h3v1H3zM2 1h1v1H2zM6 1h1v1H6zM1 2h1v1H1zM0 3h1v3H0zM1 6h1v1H1zM2 7h1v1H2zM3 8h3v1H3zM6 7h1v1H6zM7 6h1v1H7zM8 4h1v2H8zM4 2h1v3H4zM5 4h2v1H5z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (variant === "morph") {
    return (
      <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
        {highlighted ? (
          <path
            d="M1 0h2v1H1zM6 0h2v1H6zM2 1h2v1H2zM5 1h2v1H5zM3 2h3v2H3zM4 4h1v5H4z"
            fill="#b8ff57"
          />
        ) : (
          <path
            d="M0 0h2v1H0zM7 0h2v1H7zM1 1h2v1H1zM6 1h2v1H6zM2 2h2v1H2zM5 2h2v1H5zM3 3h3v3H3zM2 6h2v1H2zM5 6h2v1H5zM1 7h2v1H1zM6 7h2v1H6zM0 8h2v1H0zM7 8h2v1H7z"
            fill="currentColor"
          />
        )}
      </svg>
    );
  }
  if (variant === "plus") {
    return (
      <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d="M4 0h1v3H4zM4 6h1v3H4zM0 4h3v1H0zM6 4h3v1H6zM3 2h1v1H3zM5 2h1v1H5zM2 3h1v1H2zM6 3h1v1H6zM2 5h1v1H2zM6 5h1v1H6zM3 6h1v1H3zM5 6h1v1H5z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
      <path
        d="M3 1h6v1H3zM8 2h1v5H8zM3 6h5v1H3zM3 2h1v4H3zM0 3h5v1H0zM0 4h1v5H0zM0 8h5v1H0zM4 5h1v3H4z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HomeHero({ isCompact, onScrollDown }: HomeHeroProps) {
  const isReduced = useReducedMotion();
  const blueprintRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texturesRef = useRef<{
    mono: HTMLCanvasElement;
    thermal: HTMLCanvasElement;
    gridColors: [number, number, number][];
  } | null>(null);

  const [cornerActive, setCornerActive] = useState(false);

  const voxelsRef = useRef<VoxelState[]>(
    Array.from({ length: GRID_N * GRID_N }, (_, idx) => ({
      lift: 0,
      targetLift: 0,
      seedCode: idx % 3 === 0 ? "F02" : idx % 3 === 1 ? "F05" : "F06",
    })),
  );

  const pointerNormRef = useRef<{ x: number; y: number } | null>(null);
  const lastUserMoveAtRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 640,
    h: 720,
    dpr: 1,
  });

  const syncSize = useCallback(() => {
    const wrap = blueprintRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    sizeRef.current = { w, h, dpr };
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
  }, []);

  useEffect(() => {
    texturesRef.current = createContourTextures(512);
    syncSize();
    const wrap = blueprintRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    let active = true;
    let prev = performance.now();

    const renderLoop = (now: number) => {
      if (!active) return;
      const dt = Math.min(48, Math.max(1, now - prev)) / 1000;
      prev = now;

      const canvas = canvasRef.current;
      const textures = texturesRef.current;
      if (!canvas || !textures) {
        rafRef.current = window.requestAnimationFrame(renderLoop);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w, h, dpr } = sizeRef.current;
      const boxSize = Math.min(w * 0.56, h * 0.56);
      const boxLeft = (w - boxSize) / 2;
      const boxTop = (h - boxSize) / 2;
      const cellSize = boxSize / GRID_N;

      // Resume gentle ambient tour smoothly if visitor cursor is idle/outside (> 2.2s)
      const isIdleFallback = now - lastUserMoveAtRef.current > 2200 || !pointerNormRef.current;
      let px = pointerNormRef.current ? pointerNormRef.current.x * w : null;
      let py = pointerNormRef.current ? pointerNormRef.current.y * h : null;
      if (isIdleFallback && !isReduced) {
        const t = now * 0.00078;
        px = boxLeft + boxSize * (0.5 + 0.34 * Math.sin(t));
        py = boxTop + boxSize * (0.5 + 0.28 * Math.sin(t * 1.55));
      }

      const voxels = voxelsRef.current;
      const radius = cellSize * 1.65;
      const springAlpha = 1 - Math.exp(-11 * dt);

      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          const i = r * GRID_N + c;
          const cx = boxLeft + (c + 0.5) * cellSize;
          const cy = boxTop + (r + 0.5) * cellSize;

          let target = 0;
          if (px !== null && py !== null && !isReduced) {
            const dist = Math.hypot(px - cx, py - cy);
            if (dist < radius) {
              target = Math.pow(1 - dist / radius, 1.15);
            }
          }
          voxels[i].targetLift = target;
          voxels[i].lift += (target - voxels[i].lift) * springAlpha;
        }
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const texCell = textures.mono.width / GRID_N;

      // 1) Calm monochrome emerald CAD base cells
      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          const i = r * GRID_N + c;
          const lift = voxels[i].lift;
          const x = boxLeft + c * cellSize;
          const y = boxTop + r * cellSize;

          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            textures.mono,
            c * texCell,
            r * texCell,
            texCell,
            texCell,
            x,
            y,
            cellSize + 0.5,
            cellSize + 0.5,
          );

          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 0.75;
          ctx.strokeRect(x, y, cellSize, cellSize);

          if (lift > 0.04) {
            ctx.fillStyle = `rgba(10, 32, 20, ${Math.min(0.42, lift * 0.45)})`;
            ctx.fillRect(x, y, cellSize, cellSize);
          }
        }
      }

      // 2) Render lifted 3D thermal voxel blocks back-to-front with colored extruded side walls
      const liftedIndices = voxels
        .map((v, idx) => ({ idx, lift: v.lift }))
        .filter((item) => item.lift > 0.035)
        .sort((a, b) => a.lift - b.lift);

      const centerStageX = w / 2;
      const centerStageY = h / 2;

      for (const item of liftedIndices) {
        const idx = item.idx;
        const lift = item.lift;
        const v = voxels[idx];
        const r = Math.floor(idx / GRID_N);
        const c = idx % GRID_N;

        const baseX = boxLeft + c * cellSize;
        const baseY = boxTop + r * cellSize;
        const baseCx = baseX + cellSize / 2;
        const baseCy = baseY + cellSize / 2;

        // Crisp 3D perspective extrusion scaling + directional lift offset
        const extrudeMax = isCompact ? 22 : 38;
        const dxCenter = (baseCx - centerStageX) / Math.max(1, boxSize * 0.5);
        const dyCenter = (baseCy - centerStageY) / Math.max(1, boxSize * 0.5);

        const frontScale = 1 + lift * 0.22;
        const fw = cellSize * frontScale;
        const fh = cellSize * frontScale;
        const fx = baseX - (fw - cellSize) / 2 + dxCenter * lift * extrudeMax * 0.65;
        const fy = baseY - (fh - cellSize) / 2 + dyCenter * lift * extrudeMax * 0.65 - lift * 16;

        // Match each cube's 3D side walls directly to its top face's dominant thermal color!
        const [sr, sg, sb] = textures.gridColors[idx] ?? [216, 24, 34];

        ctx.save();
        // Ground shadow cast beneath lifted block
        ctx.fillStyle = `rgba(6, 22, 14, ${lift * 0.36})`;
        ctx.fillRect(baseX + 7 * lift, baseY + 12 * lift, cellSize, cellSize);

        const drawSideWall = (
          p1x: number, p1y: number,
          p2x: number, p2y: number,
          p3x: number, p3y: number,
          p4x: number, p4y: number,
          shadeMul: number,
          labelLeft?: string,
        ) => {
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.lineTo(p3x, p3y);
          ctx.lineTo(p4x, p4y);
          ctx.closePath();
          const rr = Math.round(sr * shadeMul);
          const gg = Math.round(sg * shadeMul);
          const bb = Math.round(sb * shadeMul);
          ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${Math.min(0.98, 0.45 + lift * 0.8)})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(0, 0, 0, 0.22)";
          ctx.lineWidth = 0.7;
          ctx.stroke();

          if (labelLeft && lift > 0.45) {
            ctx.font = '500 8px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.75, (lift - 0.45) * 1.6)})`;
            ctx.fillText(labelLeft, (p1x + p4x) * 0.5 + 3, (p1y + p4y) * 0.5 + 3);
          }
        };

        // Top side wall
        if (fy > baseY) {
          drawSideWall(baseX, baseY, baseX + cellSize, baseY, fx + fw, fy, fx, fy, 0.72);
        }
        // Bottom side wall
        if (fy + fh < baseY + cellSize || lift > 0.1) {
          drawSideWall(fx, fy + fh, fx + fw, fy + fh, baseX + cellSize, baseY + cellSize, baseX, baseY + cellSize, 0.42);
        }
        // Left side wall (features architectural micro label like F02/F05)
        if (fx > baseX || lift > 0.1) {
          drawSideWall(baseX, baseY, fx, fy, fx, fy + fh, baseX, baseY + cellSize, 0.62, v.seedCode);
        }
        // Right side wall
        if (fx + fw < baseX + cellSize || lift > 0.1) {
          drawSideWall(fx + fw, fy, baseX + cellSize, baseY, baseX + cellSize, baseY + cellSize, fx + fw, fy + fh, 0.52);
        }

        // Front textured thermal face
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          textures.mono,
          c * texCell,
          r * texCell,
          texCell,
          texCell,
          fx,
          fy,
          fw,
          fh,
        );

        ctx.globalAlpha = Math.min(1, lift * 1.45);
        ctx.drawImage(
          textures.thermal,
          c * texCell,
          r * texCell,
          texCell,
          texCell,
          fx,
          fy,
          fw,
          fh,
        );

        if (lift > 0.42) {
          ctx.globalAlpha = Math.min(0.88, (lift - 0.42) * 1.8);
          ctx.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.fillText(v.seedCode, fx + 7, fy + 14);
        }

        ctx.globalAlpha = Math.min(0.55, lift * 0.65);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 0.85;
        ctx.strokeRect(fx, fy, fw, fh);
        ctx.restore();
      }

      ctx.restore();
      rafRef.current = window.requestAnimationFrame(renderLoop);
    };

    rafRef.current = window.requestAnimationFrame(renderLoop);
    return () => {
      active = false;
      ro.disconnect();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [isCompact, isReduced, syncSize]);

  const handleBlueprintPointer = (clientX: number, clientY: number) => {
    const wrap = blueprintRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    lastUserMoveAtRef.current = performance.now();
    pointerNormRef.current = {
      x: Math.max(0, Math.min(1, nx)),
      y: Math.max(0, Math.min(1, ny)),
    };
    setCornerActive(nx > 0.72 && ny < 0.3);
  };

  return (
    <section
      className={`bp-hero-stage${isCompact ? " is-compact" : ""}`}
      aria-label="wegrewup introduction"
    >
      <motion.div
        className="bp-card"
        initial={isReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Left Full-Height Charcoal Panel */}
        <div className="bp-left">
          <div className="bp-eyebrow-row">
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
              className="bp-sparkle"
            >
              <path
                d="M6 0.5L7.4 4.6L11.5 6L7.4 7.4L6 11.5L4.6 7.4L0.5 6L4.6 4.6L6 0.5Z"
                fill="#7C9BFF"
              />
            </svg>
            <span className="bp-eyebrow-text">WEGREWUP · ONE STUDIO.</span>
          </div>

          <h1 className="bp-headline">
            Software you
            <br />
            don’t <span className="font-serif-italic">outgrow</span>
            <br />
            over time.
          </h1>

          <p className="bp-body-copy">
            Calm, local-first software built by hand. Native Android
            utilities, hardware-inspired surfaces, and thoughtful tools
            engineered without ads, trackers, or unnecessary noise —
            beginning with DOTe.
          </p>
        </div>

        {/* Right Full-Height Emerald CAD Blueprint Panel */}
        <div
          ref={blueprintRef}
          className="bp-right"
          onPointerMove={(e) => handleBlueprintPointer(e.clientX, e.clientY)}
          onPointerDown={(e) => handleBlueprintPointer(e.clientX, e.clientY)}
          onPointerLeave={() => {
            pointerNormRef.current = null;
            setCornerActive(false);
          }}
        >
          <svg
            className="bp-cad-svg"
            viewBox="0 0 640 720"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <pattern id="bp-grid-pat" width="52" height="52" patternUnits="userSpaceOnUse">
                <path
                  d="M 52 0 L 0 0 0 52"
                  fill="none"
                  stroke="rgba(255,255,255,0.085)"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect width="640" height="720" fill="url(#bp-grid-pat)" />

            <line x1="0" y1="0" x2="640" y2="720" stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" />
            <line x1="640" y1="0" x2="0" y2="720" stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" />

            <circle cx="320" cy="360" r="168" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.75" />
            <circle cx="320" cy="360" r="114" fill="none" stroke="rgba(255,255,255,0.11)" strokeWidth="0.75" strokeDasharray="3 3" />
            <line x1="320" y1="50" x2="320" y2="670" stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />
            <line x1="50" y1="360" x2="590" y2="360" stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />

            <rect x="136" y="176" width="368" height="368" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="0.75" />

            <g stroke="rgba(255,255,255,0.38)" strokeWidth="1">
              <path d="M314 112h12M320 106v12" />
              <path d="M314 608h12M320 602v12" />
              <path d="M46 360h12M52 354v12" />
              <path d="M582 360h12M588 354v12" />
            </g>

            <g fill="rgba(255,255,255,0.42)" fontFamily="ui-monospace, monospace" fontSize="9.5">
              <text x="312" y="158">0320</text>
              <text x="108" y="364">0324</text>
              <text x="444" y="344">45°</text>
              <text x="516" y="364">R211</text>
              <text x="310" y="566">B816</text>
            </g>
          </svg>

          <canvas
            ref={canvasRef}
            className="bp-canvas"
            aria-hidden="true"
          />

          <span className="bp-corner bp-c-tl" aria-hidden="true">
            <CornerPixelIcon variant="ring" />
          </span>
          <span
            className={`bp-corner bp-c-tr${cornerActive ? " is-active" : ""}`}
            aria-hidden="true"
          >
            <CornerPixelIcon variant="morph" highlighted={cornerActive} />
          </span>
          <span className="bp-corner bp-c-bl" aria-hidden="true">
            <CornerPixelIcon variant="plus" />
          </span>
          <button
            type="button"
            className="bp-corner bp-c-br bp-corner-btn"
            onClick={onScrollDown}
            aria-label="Scroll to apps showcase"
          >
            <CornerPixelIcon variant="stacks" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
