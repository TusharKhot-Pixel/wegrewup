import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface HomeHeroProps {
  isCompact: boolean;
  onScrollDown: () => void;
}

const GRID_N = 6; // 6x6 interactive voxel matrix over the center reticle

interface VoxelState {
  lift: number;
  targetLift: number;
  seedCode: string;
}

function createContourTextures(size: number): {
  mono: HTMLCanvasElement;
  thermal: HTMLCanvasElement;
} {
  const mono = document.createElement("canvas");
  const thermal = document.createElement("canvas");
  mono.width = size;
  mono.height = size;
  thermal.width = size;
  thermal.height = size;

  const mCtx = mono.getContext("2d");
  const tCtx = thermal.getContext("2d");
  if (!mCtx || !tCtx) return { mono, thermal };

  const mImg = mCtx.createImageData(size, size);
  const tImg = tCtx.createImageData(size, size);
  const md = mImg.data;
  const td = tImg.data;

  // Ordered 4x4 Bayer matrix normalized [0..1]
  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ];

  // Smooth multi-lobe swirling topographic field matching false-color CAD contour raster
  for (let y = 0; y < size; y++) {
    const ny = (y / size) * 2 - 1;
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * 2 - 1;

      const r = Math.hypot(nx * 0.95, ny * 0.95);
      const swirl =
        Math.sin(nx * 3.8 + Math.cos(ny * 3.2) * 1.45) * 0.44 +
        Math.cos(ny * 4.1 - Math.sin(nx * 2.9) * 1.35) * 0.36 +
        Math.sin((nx + ny) * 2.7 + r * 3.4) * 0.25 -
        r * 0.55;

      // Normalized elevation 0..1 with crisp contour bands
      const val = Math.max(0, Math.min(1, swirl * 0.48 + 0.52));
      const bThreshold = bayer[(y & 3) * 4 + (x & 3)] / 16;
      const contourEdge = Math.abs(((val * 12) % 1) - 0.5) < 0.09;

      const idx = (y * size + x) * 4;

      // 1) Monochrome blueprint emerald texture (dithered subtle relief + contour linework)
      const isLitMono = val + (contourEdge ? 0.14 : 0) > bThreshold * 0.85 + 0.18;
      if (isLitMono) {
        md[idx] = 176;
        md[idx + 1] = 228;
        md[idx + 2] = 196;
        md[idx + 3] = contourEdge ? 190 : Math.round(52 + val * 86);
      } else {
        md[idx] = 26;
        md[idx + 1] = 92;
        md[idx + 2] = 56;
        md[idx + 3] = 72;
      }

      // 2) Vibrant false-color iridescent thermal contour map
      let tr = 0;
      let tg = 0;
      let tb = 0;
      if (val < 0.18) {
        const k = val / 0.18;
        tr = Math.round(12 + k * 8);
        tg = Math.round(36 + k * 74);
        tb = Math.round(195 + k * 55);
      } else if (val < 0.36) {
        const k = (val - 0.18) / 0.18;
        tr = Math.round(20 * (1 - k));
        tg = Math.round(110 + k * 135);
        tb = Math.round(250 - k * 20);
      } else if (val < 0.52) {
        const k = (val - 0.36) / 0.16;
        tr = Math.round(k * 45);
        tg = Math.round(245 - k * 18);
        tb = Math.round(230 * (1 - k) + 64 * k);
      } else if (val < 0.7) {
        const k = (val - 0.52) / 0.18;
        tr = Math.round(45 + k * 208);
        tg = Math.round(227 - k * 195);
        tb = Math.round(64 * (1 - k) + 28 * k);
      } else if (val < 0.87) {
        const k = (val - 0.7) / 0.17;
        tr = 250;
        tg = Math.round(32 + k * 198);
        tb = Math.round(28 * (1 - k) + 12 * k);
      } else {
        const k = (val - 0.87) / 0.13;
        tr = 255;
        tg = Math.round(230 + k * 25);
        tb = Math.round(12 + k * 240);
      }

      // Crisp stippled white/dark halftone dots inside thermal bands
      const dotMod = (x % 6 === 0 && y % 6 === 0) && bThreshold < 0.35;
      if (dotMod) {
        tr = Math.min(255, tr + 55);
        tg = Math.min(255, tg + 55);
        tb = Math.min(255, tb + 55);
      }

      td[idx] = tr;
      td[idx + 1] = tg;
      td[idx + 2] = tb;
      td[idx + 3] = 255;
    }
  }

  mCtx.putImageData(mImg, 0, 0);
  tCtx.putImageData(tImg, 0, 0);
  return { mono, thermal };
}

// 9x9 pixel glyphs rendered onto the 4 blueprint corners matching @kaolti
function CornerPixelIcon({
  variant,
  highlighted,
}: {
  variant: "ring" | "morph" | "plus" | "stacks";
  highlighted?: boolean;
}) {
  if (variant === "ring") {
    return (
      <svg viewBox="0 0 9 9" width="38" height="38" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d="M3 0h3v1H3zM2 1h1v1H2zM6 1h1v1H6zM1 2h1v1H1zM0 3h1v3H0zM1 6h1v1H1zM2 7h1v1H2zM3 8h3v1H3zM6 7h1v1H6zM7 6h1v1H7zM8 4h1v2H8zM4 2h1v3H4zM5 4h2v1H5z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (variant === "morph") {
    // Alternates between X cross and Y fork based on highlighted/hover state
    return (
      <svg viewBox="0 0 9 9" width="38" height="38" shapeRendering="crispEdges" aria-hidden="true">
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
      <svg viewBox="0 0 9 9" width="38" height="38" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d="M4 0h1v3H4zM4 6h1v3H4zM0 4h3v1H0zM6 4h3v1H6zM3 2h1v1H3zM5 2h1v1H5zM2 3h1v1H2zM6 3h1v1H6zM2 5h1v1H2zM6 5h1v1H6zM3 6h1v1H3zM5 6h1v1H5z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 9 9" width="38" height="38" shapeRendering="crispEdges" aria-hidden="true">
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
  const texturesRef = useRef<{ mono: HTMLCanvasElement; thermal: HTMLCanvasElement } | null>(null);

  const [cornerActive, setCornerActive] = useState(false);

  const voxelsRef = useRef<VoxelState[]>(
    Array.from({ length: GRID_N * GRID_N }, (_, idx) => ({
      lift: 0,
      targetLift: 0,
      seedCode: idx % 3 === 0 ? "F02" : idx % 3 === 1 ? "F05" : "A/01",
    })),
  );

  // Store normalized pointer position in [0..1] inside blueprint panel; null when idle
  const pointerNormRef = useRef<{ x: number; y: number } | null>(null);
  const userEngagedRef = useRef<boolean>(false);
  const rafRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 600,
    h: 580,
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

      // Ambient slow Figure-8 showcase cursor until the visitor interacts directly
      let px = pointerNormRef.current ? pointerNormRef.current.x * w : null;
      let py = pointerNormRef.current ? pointerNormRef.current.y * h : null;
      if (!userEngagedRef.current && !isReduced) {
        const t = now * 0.00085;
        px = boxLeft + boxSize * (0.5 + 0.28 * Math.sin(t));
        py = boxTop + boxSize * (0.5 + 0.24 * Math.sin(t * 1.65));
      }

      const voxels = voxelsRef.current;
      const radius = cellSize * 1.75;
      const springAlpha = 1 - Math.exp(-12 * dt);

      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          const i = r * GRID_N + c;
          const cx = boxLeft + (c + 0.5) * cellSize;
          const cy = boxTop + (r + 0.5) * cellSize;

          let target = 0;
          if (px !== null && py !== null && !isReduced) {
            const dist = Math.hypot(px - cx, py - cy);
            if (dist < radius) {
              target = Math.pow(1 - dist / radius, 1.3);
            }
          }
          voxels[i].targetLift = target;
          voxels[i].lift += (target - voxels[i].lift) * springAlpha;
        }
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Clip base mono grid cleanly inside square center, but let lifted tiles extrude freely!
      const texCell = textures.mono.width / GRID_N;

      // 1) Draw calm monochrome dithered CAD cells at rest (lift <= 0.04)
      for (let r = 0; r < GRID_N; r++) {
        for (let c = 0; c < GRID_N; c++) {
          const i = r * GRID_N + c;
          const lift = voxels[i].lift;
          const x = boxLeft + c * cellSize;
          const y = boxTop + r * cellSize;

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

          // Crisp hairline grid cell dividers matching CAD reticle
          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 0.75;
          ctx.strokeRect(x, y, cellSize, cellSize);

          if (lift > 0.02) {
            // Leave dark recessed socket beneath extruded voxel
            ctx.fillStyle = `rgba(10, 32, 20, ${Math.min(0.45, lift * 0.48)})`;
            ctx.fillRect(x, y, cellSize, cellSize);
          }
        }
      }

      // 2) Sort lifted voxels back-to-front by lift height so taller cubes overlap cleanly
      const liftedIndices = voxels
        .map((v, idx) => ({ idx, lift: v.lift }))
        .filter((item) => item.lift > 0.025)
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

        // Subtle perspective extrusion pushing outward from blueprint center + up toward viewer
        const extrudeMax = isCompact ? 18 : 28;
        const dxCenter = (baseCx - centerStageX) / Math.max(1, w * 0.5);
        const dyCenter = (baseCy - centerStageY) / Math.max(1, h * 0.5);

        const frontScale = 1 + lift * 0.18;
        const fw = cellSize * frontScale;
        const fh = cellSize * frontScale;
        const fx = baseX - (fw - cellSize) / 2 + dxCenter * lift * extrudeMax * 0.72;
        const fy = baseY - (fh - cellSize) / 2 + dyCenter * lift * extrudeMax * 0.72 - lift * 12;

        // Cast soft ambient shadow onto blueprint
        ctx.save();
        ctx.fillStyle = `rgba(6, 20, 12, ${lift * 0.34})`;
        ctx.fillRect(baseX + 5 * lift, baseY + 10 * lift, cellSize, cellSize);

        // Draw 3D extruded side walls connecting base socket -> lifted front face
        const drawSideQuad = (
          p1x: number, p1y: number,
          p2x: number, p2y: number,
          p3x: number, p3y: number,
          p4x: number, p4y: number,
          shade: string,
        ) => {
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.lineTo(p3x, p3y);
          ctx.lineTo(p4x, p4y);
          ctx.closePath();
          ctx.fillStyle = shade;
          ctx.fill();
        };

        // Top side face
        if (fy > baseY) {
          drawSideQuad(
            baseX, baseY, baseX + cellSize, baseY,
            fx + fw, fy, fx, fy,
            `rgba(16, 48, 30, ${0.86 * Math.min(1, lift * 1.4)})`,
          );
        }
        // Bottom side face
        if (fy + fh < baseY + cellSize || lift > 0.15) {
          drawSideQuad(
            fx, fy + fh, fx + fw, fy + fh,
            baseX + cellSize, baseY + cellSize, baseX, baseY + cellSize,
            `rgba(9, 28, 18, ${0.92 * Math.min(1, lift * 1.4)})`,
          );
        }
        // Left side face
        if (fx > baseX) {
          drawSideQuad(
            baseX, baseY, fx, fy,
            fx, fy + fh, baseX, baseY + cellSize,
            `rgba(18, 58, 36, ${0.88 * Math.min(1, lift * 1.4)})`,
          );
        }
        // Right side face
        if (fx + fw < baseX + cellSize || lift > 0.15) {
          drawSideQuad(
            fx + fw, fy, baseX + cellSize, baseY,
            baseX + cellSize, baseY + cellSize, fx + fw, fy + fh,
            `rgba(12, 38, 24, ${0.9 * Math.min(1, lift * 1.4)})`,
          );
        }

        // Front vibrant false-color thermal face blended smoothly with lift height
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

        ctx.globalAlpha = Math.min(1, lift * 1.35);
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

        // Micro CAD tag badge on top-left corner of tall lifted voxels (F02, F05)
        if (lift > 0.45) {
          ctx.globalAlpha = Math.min(0.85, (lift - 0.45) * 2);
          ctx.font = '500 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.fillText(v.seedCode, fx + 5, fy + 11);
        }

        // Crisp bright edge highlight on front cube rim
        ctx.globalAlpha = Math.min(0.5, lift * 0.55);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.8;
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
    userEngagedRef.current = true;
    pointerNormRef.current = {
      x: Math.max(0, Math.min(1, nx)),
      y: Math.max(0, Math.min(1, ny)),
    };
    setCornerActive(nx > 0.72 && ny < 0.28);
  };

  return (
    <section
      className={`bp-hero-stage${isCompact ? " is-compact" : ""}`}
      aria-label="wegrewup introduction"
    >
      <motion.div
        className="bp-card"
        initial={isReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Left Editorial Panel (Matte Charcoal) */}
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

        {/* Right Architectural CAD Blueprint Panel */}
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
          {/* Technical CAD SVG Linework + Registration Crosshairs */}
          <svg
            className="bp-cad-svg"
            viewBox="0 0 600 580"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Square subdivision grid */}
            <defs>
              <pattern id="bp-grid-pat" width="48" height="48" patternUnits="userSpaceOnUse">
                <path
                  d="M 48 0 L 0 0 0 48"
                  fill="none"
                  stroke="rgba(255,255,255,0.085)"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect width="600" height="580" fill="url(#bp-grid-pat)" />

            {/* Diagonal 45-degree schematic rays */}
            <line x1="0" y1="0" x2="600" y2="580" stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" />
            <line x1="600" y1="0" x2="0" y2="580" stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" />

            {/* Center concentric calibration radar */}
            <circle cx="300" cy="290" r="142" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.75" />
            <circle cx="300" cy="290" r="96" fill="none" stroke="rgba(255,255,255,0.11)" strokeWidth="0.75" strokeDasharray="3 3" />
            <line x1="300" y1="40" x2="300" y2="540" stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />
            <line x1="40" y1="290" x2="560" y2="290" stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />

            {/* Dimension bounds framing center raster */}
            <rect x="132" y="122" width="336" height="336" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="0.75" />

            {/* Registration crosshairs (+) */}
            <g stroke="rgba(255,255,255,0.38)" strokeWidth="1">
              <path d="M294 24h12M300 18v12" />
              <path d="M294 556h12M300 550v12" />
              <path d="M18 290h12M24 284v12" />
              <path d="M570 290h12M576 284v12" />
            </g>

            {/* Monospace technical callouts */}
            <g fill="rgba(255,255,255,0.42)" fontFamily="ui-monospace, monospace" fontSize="9">
              <text x="292" y="106">0320</text>
              <text x="108" y="294">0324</text>
              <text x="418" y="274">45°</text>
              <text x="480" y="294">R211</text>
              <text x="290" y="476">B816</text>
            </g>
          </svg>

          {/* Interactive 3D Thermal/Contour Canvas */}
          <canvas
            ref={canvasRef}
            className="bp-canvas"
            aria-hidden="true"
          />

          {/* 4 Corner Pixel Glyphs */}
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
