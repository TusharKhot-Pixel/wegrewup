import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface HomeHeroProps {
  isCompact: boolean;
  onScrollDown: () => void;
}

const CENTER_N = 4; // 4x4 center contour square anchored in the radar

interface CellAnim {
  lift: number;
  seedCode: string;
}

function sampleThermalPalette(val: number, bThreshold: number): [number, number, number] {
  // Exact @kaolti thermal contour bands:
  // Deep midnight navy silhouette -> thin iridescent cyan/magenta/acid-green contour -> bold signal crimson red -> cadmium yellow -> white core
  const d = (bThreshold - 0.5) * 0.055;
  const q = Math.max(0, Math.min(1, val + d));

  if (q < 0.25) {
    return bThreshold > 0.56 ? [11, 22, 58] : [7, 15, 42];
  }
  if (q < 0.285) {
    return [242, 24, 186]; // neon magenta inner contour
  }
  if (q < 0.32) {
    return [0, 238, 255]; // electric cyan contour
  }
  if (q < 0.355) {
    return [26, 224, 78]; // crisp emerald-lime edge
  }
  if (q < 0.72) {
    return [234, 14, 24]; // pure saturated crimson red field
  }
  if (q < 0.915) {
    return [255, 234, 4]; // saturated cadmium yellow lobe
  }
  return [253, 254, 251]; // crisp white highlight core
}

function createContourTextures(size: number): {
  mono: HTMLCanvasElement;
  thermal: HTMLCanvasElement;
  cellRgb: [number, number, number][];
} {
  const mono = document.createElement("canvas");
  const thermal = document.createElement("canvas");
  mono.width = size;
  mono.height = size;
  thermal.width = size;
  thermal.height = size;

  const cellRgb: [number, number, number][] = Array.from(
    { length: CENTER_N * CENTER_N },
    () => [200, 18, 26] as [number, number, number],
  );

  const mCtx = mono.getContext("2d");
  const tCtx = thermal.getContext("2d");
  if (!mCtx || !tCtx) return { mono, thermal, cellRgb };

  const res = 176;
  const offMono = document.createElement("canvas");
  const offTherm = document.createElement("canvas");
  offMono.width = res;
  offMono.height = res;
  offTherm.width = res;
  offTherm.height = res;
  const omCtx = offMono.getContext("2d");
  const otCtx = offTherm.getContext("2d");
  if (!omCtx || !otCtx) return { mono, thermal, cellRgb };

  const mImg = omCtx.createImageData(res, res);
  const tImg = otCtx.createImageData(res, res);
  const md = mImg.data;
  const td = tImg.data;

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ];

  const sumR = new Array(CENTER_N * CENTER_N).fill(0);
  const sumG = new Array(CENTER_N * CENTER_N).fill(0);
  const sumB = new Array(CENTER_N * CENTER_N).fill(0);
  const cnt = new Array(CENTER_N * CENTER_N).fill(0);

  for (let y = 0; y < res; y++) {
    const ny = (y / res) * 2 - 1;
    const gr = Math.min(CENTER_N - 1, Math.floor((y / res) * CENTER_N));
    for (let x = 0; x < res; x++) {
      const nx = (x / res) * 2 - 1;
      const gc = Math.min(CENTER_N - 1, Math.floor((x / res) * CENTER_N));
      const gIdx = gr * CENTER_N + gc;

      // Dual-lobe sculpted thermal contour matching @kaolti's dark left lobe + yellow/red right mass
      const leftDip = Math.exp(-((nx + 0.36 + Math.sin(ny * 2.6) * 0.12) ** 2 * 4.0 + (ny + 0.08) ** 2 * 1.35));
      const rightPeak = Math.exp(-((nx - 0.46 + Math.cos(ny * 2.2) * 0.08) ** 2 * 4.2 + (ny + 0.04) ** 2 * 3.4));
      const wave =
        Math.sin(nx * 2.4 + Math.cos(ny * 2.2) * 1.05) * 0.11 +
        Math.cos(ny * 2.7 - nx * 1.2) * 0.08;

      const raw = 0.55 - leftDip * 0.52 + rightPeak * 0.48 + wave;
      const val = Math.max(0, Math.min(1, raw));

      const bThreshold = bayer[(y & 3) * 4 + (x & 3)] / 16;
      const contourEdge = Math.abs(((val * 8) % 1) - 0.5) < 0.085;
      const idx = (y * res + x) * 4;

      // Calm translucent monochrome emerald dithered CAD raster
      const monoOn = val + (contourEdge ? 0.18 : 0) > bThreshold * 0.78 + 0.24;
      if (monoOn) {
        md[idx] = 178;
        md[idx + 1] = 228;
        md[idx + 2] = 196;
        md[idx + 3] = contourEdge ? 148 : Math.round(32 + val * 64);
      } else {
        md[idx] = 20;
        md[idx + 1] = 84;
        md[idx + 2] = 48;
        md[idx + 3] = 46;
      }

      const [tr, tg, tb] = sampleThermalPalette(val, bThreshold);
      td[idx] = tr;
      td[idx + 1] = tg;
      td[idx + 2] = tb;
      td[idx + 3] = 255;

      sumR[gIdx] += tr;
      sumG[gIdx] += tg;
      sumB[gIdx] += tb;
      cnt[gIdx] += 1;
    }
  }

  for (let i = 0; i < CENTER_N * CENTER_N; i++) {
    const c = Math.max(1, cnt[i]);
    cellRgb[i] = [
      Math.round(sumR[i] / c),
      Math.round(sumG[i] / c),
      Math.round(sumB[i] / c),
    ];
  }

  omCtx.putImageData(mImg, 0, 0);
  otCtx.putImageData(tImg, 0, 0);

  mCtx.imageSmoothingEnabled = false;
  mCtx.drawImage(offMono, 0, 0, size, size);

  tCtx.imageSmoothingEnabled = false;
  tCtx.drawImage(offTherm, 0, 0, size, size);

  return { mono, thermal, cellRgb };
}

function CornerPixelIcon({
  variant,
  highlightCorner,
}: {
  variant: "ring" | "morph" | "plus" | "stacks";
  highlightCorner?: "tl" | "tr" | "bl" | "br" | null;
}) {
  if (variant === "ring") {
    const isLit = highlightCorner === "tl";
    return (
      <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d="M3 0h3v1H3zM2 1h1v1H2zM6 1h1v1H6zM1 2h1v1H1zM0 3h1v3H0zM1 6h1v1H1zM2 7h1v1H2zM3 8h3v1H3zM6 7h1v1H6zM7 6h1v1H7zM8 4h1v2H8zM4 2h1v3H4zM5 4h2v1H5z"
          fill={isLit ? "#b8ff57" : "currentColor"}
        />
      </svg>
    );
  }
  if (variant === "morph") {
    const isLit = highlightCorner === "tr";
    return (
      <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d={
            isLit
              ? "M1 0h2v1H1zM6 0h2v1H6zM2 1h2v1H2zM5 1h2v1H5zM3 2h3v2H3zM4 4h1v5H4z"
              : "M0 0h2v1H0zM7 0h2v1H7zM1 1h2v1H1zM6 1h2v1H6zM2 2h2v1H2zM5 2h2v1H5zM3 3h3v3H3zM2 6h2v1H2zM5 6h2v1H5zM1 7h2v1H1zM6 7h2v1H6zM0 8h2v1H0zM7 8h2v1H7z"
          }
          fill={isLit ? "#b8ff57" : "currentColor"}
        />
      </svg>
    );
  }
  if (variant === "plus") {
    const isLit = highlightCorner === "bl";
    return (
      <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
        <path
          d="M4 0h1v3H4zM4 6h1v3H4zM0 4h3v1H0zM6 4h3v1H6zM3 2h1v1H3zM5 2h1v1H5zM2 3h1v1H2zM6 3h1v1H6zM2 5h1v1H2zM6 5h1v1H6zM3 6h1v1H3zM5 6h1v1H5z"
          fill={isLit ? "#b8ff57" : "currentColor"}
        />
      </svg>
    );
  }
  const isLit = highlightCorner === "br";
  return (
    <svg viewBox="0 0 9 9" width="40" height="40" shapeRendering="crispEdges" aria-hidden="true">
      <path
        d="M3 1h6v1H3zM8 2h1v5H8zM3 6h5v1H3zM3 2h1v4H3zM0 3h5v1H0zM0 4h1v5H0zM0 8h5v1H0zM4 5h1v3H4z"
        fill={isLit ? "#b8ff57" : "currentColor"}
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
    cellRgb: [number, number, number][];
  } | null>(null);

  const [hoveredCorner, setHoveredCorner] = useState<"tl" | "tr" | "bl" | "br" | null>(null);

  // Maintain spring states keyed by integer grid coordinates `"r,c"`
  const cellStatesRef = useRef<Map<string, CellAnim>>(new Map());
  const pointerPxRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number>(0);
  const prevTimeRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 640,
    h: 720,
    dpr: 1,
  });

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const textures = texturesRef.current;
    if (!canvas || !textures) {
      rafRef.current = 0;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafRef.current = 0;
      return;
    }

    const now = performance.now();
    const dt = prevTimeRef.current
      ? Math.min(48, Math.max(1, now - prevTimeRef.current)) / 1000
      : 1 / 60;
    prevTimeRef.current = now;

    const { w, h, dpr } = sizeRef.current;
    const targetCenterSize = Math.min(w, h) * 0.52;
    const targetCell = targetCenterSize / CENTER_N;
    // Choose an exact integer number of extra rows above and below the 4x4 center
    // so every row top-to-bottom is a complete uncropped cube inside [0, h].
    const extraRows = Math.max(1, Math.round((h / targetCell - CENTER_N) / 2));
    const totalRows = CENTER_N + extraRows * 2;
    const cellSize = h / totalRows;
    const centerSize = cellSize * CENTER_N;
    const centerTop = extraRows * cellSize;
    const centerLeft = (w - centerSize) / 2;

    const rowStart = -extraRows;
    const rowEnd = CENTER_N + extraRows - 1;
    // Restrict interactive outer cubes to full uncropped columns inside [0, w]
    const extraColsLeft = Math.max(0, Math.floor(centerLeft / cellSize));
    const extraColsRight = Math.max(0, Math.floor((w - (centerLeft + centerSize)) / cellSize));
    const colStart = -extraColsLeft;
    const colEnd = CENTER_N + extraColsRight - 1;
    const gridColStart = -Math.ceil(centerLeft / cellSize);
    const gridColEnd = CENTER_N + Math.ceil((w - (centerLeft + centerSize)) / cellSize);

    const p = pointerPxRef.current;
    const radius = cellSize * 1.72;
    const springAlpha = 1 - Math.exp(-13 * dt);
    const states = cellStatesRef.current;

    let anyMoving = Boolean(p);
    for (let r = rowStart; r <= rowEnd; r++) {
      for (let c = colStart; c <= colEnd; c++) {
        const key = `${r},${c}`;
        const cx = centerLeft + (c + 0.5) * cellSize;
        const cy = centerTop + (r + 0.5) * cellSize;

        let target = 0;
        if (p && !isReduced) {
          const dist = Math.hypot(p.x - cx, p.y - cy);
          if (dist < radius) {
            target = Math.pow(1 - dist / radius, 1.05);
          }
        }

        let st = states.get(key);
        if (!st) {
          if (target <= 0.005) continue;
          const idx = Math.abs(r * 7 + c * 13) % 4;
          st = {
            lift: 0,
            seedCode: idx === 0 ? "G05" : idx === 1 ? "F02" : idx === 2 ? "F05" : "A01",
          };
          states.set(key, st);
        }

        st.lift += (target - st.lift) * springAlpha;
        if (st.lift < 0.004 && target === 0) {
          states.delete(key);
        } else if (Math.abs(st.lift - target) > 0.004) {
          anyMoving = true;
        }
      }
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 1) Draw calm monochrome green CAD base texture strictly inside center 4x4 square
    const texCell = textures.mono.width / CENTER_N;
    ctx.imageSmoothingEnabled = false;
    for (let r = 0; r < CENTER_N; r++) {
      for (let c = 0; c < CENTER_N; c++) {
        const x = centerLeft + c * cellSize;
        const y = centerTop + r * cellSize;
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
      }
    }

    // Fine square blueprint grid matching the exact cellSize across entire right panel
    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 0.75;
    for (let c = gridColStart; c <= gridColEnd; c++) {
      const gx = centerLeft + c * cellSize;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let r = rowStart; r <= rowEnd + 1; r++) {
      const gy = centerTop + r * cellSize;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Outer registration bounds for center square + micro callout labels
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.strokeRect(centerLeft, centerTop, centerSize, centerSize);

    // 2) Draw ONLY hovered/animating lifted 3D tiles (zero idle/ghost blocks!)
    const activeTiles: { r: number; c: number; st: CellAnim }[] = [];
    for (const [key, st] of states.entries()) {
      if (st.lift > 0.015) {
        const [rStr, cStr] = key.split(",");
        activeTiles.push({ r: Number(rStr), c: Number(cStr), st });
      }
    }
    activeTiles.sort((a, b) => a.st.lift - b.st.lift);

    for (const { r, c, st } of activeTiles) {
      const lift = st.lift;
      const easedLift = 1 - Math.pow(1 - lift, 1.35);
      const baseX = centerLeft + c * cellSize;
      const baseY = centerTop + r * cellSize;

      const isCenter = r >= 0 && r < CENTER_N && c >= 0 && c < CENTER_N;
      const scale = 1 + easedLift * 0.16;
      const fw = cellSize * scale;
      const fh = cellSize * scale;
      // Distinct 3D upward-right lift clamped inside canvas bounds so no cube is cropped
      const rawFx = baseX - (fw - cellSize) * 0.5 + easedLift * 9;
      const rawFy = baseY - (fh - cellSize) * 0.5 - easedLift * 16;
      const edgePad = 3;
      const fx = Math.max(edgePad, Math.min(w - fw - edgePad, rawFx));
      const fy = Math.max(edgePad, Math.min(h - fh - edgePad, rawFy));

      const idx = isCenter ? r * CENTER_N + c : 0;
      const [baseR, baseG, baseB] = isCenter
        ? textures.cellRgb[idx]
        : [58, 198, 122];

      // Subtle lifted glow color (soft gaussian-like aura tinted to each tile's color)
      const glowR = isCenter ? Math.min(255, Math.round(baseR * 1.12)) : 68;
      const glowG = isCenter ? Math.min(255, Math.round(baseG * 1.12)) : 212;
      const glowB = isCenter ? Math.min(255, Math.round(baseB * 1.12)) : 132;

      ctx.save();

      // A) Soft gaussian-blur-style radial color bloom behind the lifted cube
      const bloomCx = fx + fw * 0.5;
      const bloomCy = fy + fh * 0.5;
      const bloomRadius = Math.max(fw, fh) * (0.85 + easedLift * 0.45);
      const bloomAlpha = isCenter ? easedLift * 0.42 : easedLift * 0.24;
      const bloom = ctx.createRadialGradient(
        bloomCx,
        bloomCy,
        fw * 0.12,
        bloomCx,
        bloomCy,
        bloomRadius,
      );
      bloom.addColorStop(0, `rgba(${glowR}, ${glowG}, ${glowB}, ${bloomAlpha.toFixed(3)})`);
      bloom.addColorStop(0.52, `rgba(${glowR}, ${glowG}, ${glowB}, ${(bloomAlpha * 0.42).toFixed(3)})`);
      bloom.addColorStop(1, `rgba(${glowR}, ${glowG}, ${glowB}, 0)`);
      ctx.fillStyle = bloom;
      ctx.fillRect(
        bloomCx - bloomRadius,
        bloomCy - bloomRadius,
        bloomRadius * 2,
        bloomRadius * 2,
      );

      // B) Ambient drop shadow anchored in the socket beneath the lifted cube
      ctx.fillStyle = `rgba(4, 16, 10, ${(easedLift * 0.48).toFixed(3)})`;
      ctx.fillRect(
        baseX - 2 * easedLift,
        baseY + 4 * easedLift,
        cellSize + 2 * easedLift,
        cellSize + 4 * easedLift,
      );

      // C) Sculpted 3D extruded bevel walls connecting socket corners to raised face
      const bevelMix = isCenter ? Math.max(0, (easedLift - 0.2) / 0.8) : 0;
      const leftR = Math.round(38 * (1 - bevelMix) + baseR * 0.72 * bevelMix);
      const leftG = Math.round(118 * (1 - bevelMix) + baseG * 0.72 * bevelMix);
      const leftB = Math.round(74 * (1 - bevelMix) + baseB * 0.72 * bevelMix);
      const botR = Math.round(20 * (1 - bevelMix) + baseR * 0.44 * bevelMix);
      const botG = Math.round(72 * (1 - bevelMix) + baseG * 0.44 * bevelMix);
      const botB = Math.round(44 * (1 - bevelMix) + baseB * 0.44 * bevelMix);

      // Left extruded face (catches subtle side light)
      if (fx > baseX) {
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.lineTo(fx, fy);
        ctx.lineTo(fx, fy + fh);
        ctx.lineTo(baseX, baseY + cellSize);
        ctx.closePath();
        ctx.fillStyle = `rgba(${leftR}, ${leftG}, ${leftB}, ${Math.min(0.96, easedLift * 1.15).toFixed(3)})`;
        ctx.fill();
      } else {
        // Right extruded face when clamped at left edge
        ctx.beginPath();
        ctx.moveTo(baseX + cellSize, baseY);
        ctx.lineTo(fx + fw, fy);
        ctx.lineTo(fx + fw, fy + fh);
        ctx.lineTo(baseX + cellSize, baseY + cellSize);
        ctx.closePath();
        ctx.fillStyle = `rgba(${leftR}, ${leftG}, ${leftB}, ${Math.min(0.96, easedLift * 1.15).toFixed(3)})`;
        ctx.fill();
      }

      // Bottom extruded face (deeper shadow)
      if (fy + fh <= baseY + cellSize + 2) {
        ctx.beginPath();
        ctx.moveTo(fx, fy + fh);
        ctx.lineTo(fx + fw, fy + fh);
        ctx.lineTo(baseX + cellSize, baseY + cellSize);
        ctx.lineTo(baseX, baseY + cellSize);
        ctx.closePath();
        ctx.fillStyle = `rgba(${botR}, ${botG}, ${botB}, ${Math.min(0.98, easedLift * 1.2).toFixed(3)})`;
        ctx.fill();
      } else {
        // Top extruded face when lifted in the very bottom row
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.lineTo(baseX + cellSize, baseY);
        ctx.lineTo(fx + fw, fy);
        ctx.lineTo(fx, fy);
        ctx.closePath();
        ctx.fillStyle = `rgba(${Math.min(255, leftR + 18)}, ${Math.min(255, leftG + 18)}, ${Math.min(255, leftB + 18)}, ${Math.min(0.96, easedLift * 1.15).toFixed(3)})`;
        ctx.fill();
      }

      // Soft colored drop-glow directly around the raised top face
      ctx.shadowColor = `rgba(${glowR}, ${glowG}, ${glowB}, ${(isCenter ? easedLift * 0.65 : easedLift * 0.36).toFixed(3)})`;
      ctx.shadowBlur = (isCenter ? 22 : 14) * easedLift;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 2 * easedLift;

      if (isCenter) {
        // Draw base forest cutting-mat dither face first, then crossfade vibrant thermal palette cleanly
        ctx.fillStyle = "#152e20";
        ctx.fillRect(fx, fy, fw, fh);
        ctx.shadowBlur = 0;
        ctx.shadowColor = "transparent";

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

        const thermalAlpha = Math.max(0, Math.min(1, (lift - 0.14) / 0.28));
        if (thermalAlpha > 0.01) {
          ctx.globalAlpha = thermalAlpha;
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
        }

        // Micro CAD tag on tall vibrant tiles
        if (lift > 0.56) {
          ctx.globalAlpha = Math.min(0.88, (lift - 0.56) * 2.2);
          ctx.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.fillText(st.seedCode, fx + 7, fy + 14);
        }
      } else {
        // Outer grid cubes keep forest-green CAD surface with soft emerald lift glow
        ctx.fillStyle = "#1f4230";
        ctx.fillRect(fx, fy, fw, fh);
        ctx.shadowBlur = 0;
        ctx.shadowColor = "transparent";

        // Subtle inner sheen on lifted outer cube
        const sheen = ctx.createLinearGradient(fx, fy, fx, fy + fh);
        sheen.addColorStop(0, `rgba(142, 240, 178, ${(easedLift * 0.14).toFixed(3)})`);
        sheen.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = sheen;
        ctx.fillRect(fx, fy, fw, fh);
      }

      // Crisp bevel specular rim around lifted cube face
      ctx.globalAlpha = Math.min(0.75, easedLift * 0.8);
      ctx.strokeStyle = isCenter
        ? "rgba(255, 255, 255, 0.82)"
        : "rgba(182, 246, 206, 0.55)";
      ctx.lineWidth = 0.9;
      ctx.strokeRect(fx, fy, fw, fh);

      // Extra bright top-edge highlight line for sharper 3D depth perception
      ctx.beginPath();
      ctx.moveTo(fx + 0.5, fy + 0.5);
      ctx.lineTo(fx + fw - 0.5, fy + 0.5);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();

    if (anyMoving) {
      rafRef.current = window.requestAnimationFrame(renderFrame);
    } else {
      prevTimeRef.current = 0;
      rafRef.current = 0;
    }
  }, [isReduced]);

  const ensureLoopRunning = useCallback(() => {
    if (!rafRef.current) {
      prevTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(renderFrame);
    }
  }, [renderFrame]);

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
    ensureLoopRunning();
  }, [ensureLoopRunning]);

  useEffect(() => {
    texturesRef.current = createContourTextures(512);
    syncSize();
    const wrap = blueprintRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    return () => {
      ro.disconnect();
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [syncSize]);

  const handleBlueprintPointer = (clientX: number, clientY: number) => {
    const wrap = blueprintRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    pointerPxRef.current = {
      x: Math.max(0, Math.min(rect.width, x)),
      y: Math.max(0, Math.min(rect.height, y)),
    };

    const nx = x / Math.max(1, rect.width);
    const ny = y / Math.max(1, rect.height);
    if (nx < 0.25 && ny < 0.25) setHoveredCorner("tl");
    else if (nx > 0.75 && ny < 0.25) setHoveredCorner("tr");
    else if (nx < 0.25 && ny > 0.75) setHoveredCorner("bl");
    else if (nx > 0.75 && ny > 0.75) setHoveredCorner("br");
    else setHoveredCorner(null);

    ensureLoopRunning();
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
            pointerPxRef.current = null;
            setHoveredCorner(null);
            ensureLoopRunning();
          }}
        >
          <svg
            className="bp-cad-svg"
            viewBox="0 0 640 720"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <line x1="0" y1="0" x2="640" y2="720" stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" />
            <line x1="640" y1="0" x2="0" y2="720" stroke="rgba(255,255,255,0.07)" strokeWidth="0.75" />

            <circle cx="320" cy="360" r="168" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.75" />
            <circle cx="320" cy="360" r="114" fill="none" stroke="rgba(255,255,255,0.11)" strokeWidth="0.75" strokeDasharray="3 3" />
            <line x1="320" y1="50" x2="320" y2="670" stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />
            <line x1="50" y1="360" x2="590" y2="360" stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />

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

          <span
            className={`bp-corner bp-c-tl${hoveredCorner === "tl" ? " is-active" : ""}`}
            aria-hidden="true"
          >
            <CornerPixelIcon variant="ring" highlightCorner={hoveredCorner} />
          </span>
          <span
            className={`bp-corner bp-c-tr${hoveredCorner === "tr" ? " is-active" : ""}`}
            aria-hidden="true"
          >
            <CornerPixelIcon variant="morph" highlightCorner={hoveredCorner} />
          </span>
          <span
            className={`bp-corner bp-c-bl${hoveredCorner === "bl" ? " is-active" : ""}`}
            aria-hidden="true"
          >
            <CornerPixelIcon variant="plus" highlightCorner={hoveredCorner} />
          </span>
          <button
            type="button"
            className={`bp-corner bp-c-br bp-corner-btn${hoveredCorner === "br" ? " is-active" : ""}`}
            onClick={onScrollDown}
            aria-label="Scroll to apps showcase"
          >
            <CornerPixelIcon variant="stacks" highlightCorner={hoveredCorner} />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
