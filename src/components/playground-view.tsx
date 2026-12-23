import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CardDeck } from "./card-deck";
import { NextPageBanner } from "./next-page-banner";

/* ---------------------------------------- Cross-Stitch Cloud Hero Engine */

const STITCH = 7;

interface StitchPalette {
  skyBg: string;
  skyDot: string;
  cloudBack: string;
  cloudMid: string;
  cloudFront: string;
  cloudFrontDeep: string;
  rim: string;
  rimAlt: string;
  ink: string;
  letterFill: string;
  letterInner: string;
  wire: string;
  endpointFill: string;
  calloutColors: [string, string, string];
}

const LIGHT_PALETTE: StitchPalette = {
  skyBg: "#CFEC93",
  skyDot: "#A9CF6E",
  cloudBack: "#9CCB73",
  cloudMid: "#5FA65C",
  cloudFront: "#2F8A43",
  cloudFrontDeep: "#1A5E29",
  rim: "#78BD5E",
  rimAlt: "#86CC6B",
  ink: "#0A3C14",
  letterFill: "#F2F8E4",
  letterInner: "rgba(10, 60, 20, 0.04)",
  wire: "rgba(10, 60, 20, 0.62)",
  endpointFill: "#F4F9E6",
  calloutColors: ["#7A5A0E", "#5B49C8", "#A2397F"],
};

const DARK_PALETTE: StitchPalette = {
  skyBg: "#122116",
  skyDot: "#213B28",
  cloudBack: "#1A3321",
  cloudMid: "#244D2E",
  cloudFront: "#2E6D3B",
  cloudFrontDeep: "#173D20",
  rim: "#54AE60",
  rimAlt: "#68C473",
  ink: "#07140A",
  letterFill: "#E8F6D5",
  letterInner: "rgba(7, 20, 10, 0.06)",
  wire: "rgba(196, 232, 200, 0.55)",
  endpointFill: "#122116",
  calloutColors: ["#E6C86E", "#A79CF6", "#EA8EC6"],
};

function cellHash(c: number, r: number, salt = 0): number {
  let n = Math.imul(c, 374761393) + Math.imul(r, 668265263) + Math.imul(salt, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function drawX(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
  lw = 1.15,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x + 1.0, y + 1.0);
  ctx.lineTo(x + s - 1.0, y + s - 1.0);
  ctx.moveTo(x + s - 1.0, y + 1.0);
  ctx.lineTo(x + 1.0, y + s - 1.0);
  ctx.stroke();
}

interface CloudLobe {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

function buildCloudLayers(w: number, h: number): {
  back: CloudLobe[];
  mid: CloudLobe[];
  front: CloudLobe[];
  backBaseY: number;
  midBaseY: number;
  frontBaseY: number;
} {
  const scale = Math.max(0.7, Math.min(1.18, w / 1280));
  // Subtle organic horizontal bank spanning full width edge-to-edge
  const back: CloudLobe[] = [
    { cx: 0.04, cy: 0.25, rx: 145 * scale, ry: 72 * scale },
    { cx: 0.16, cy: 0.23, rx: 135 * scale, ry: 68 * scale },
    { cx: 0.30, cy: 0.24, rx: 165 * scale, ry: 78 * scale },
    { cx: 0.44, cy: 0.22, rx: 140 * scale, ry: 74 * scale },
    { cx: 0.56, cy: 0.24, rx: 170 * scale, ry: 82 * scale },
    { cx: 0.72, cy: 0.22, rx: 155 * scale, ry: 76 * scale },
    { cx: 0.87, cy: 0.25, rx: 165 * scale, ry: 74 * scale },
    { cx: 0.99, cy: 0.23, rx: 145 * scale, ry: 70 * scale },
  ];

  const mid: CloudLobe[] = [
    { cx: 0.01, cy: 0.35, rx: 120 * scale, ry: 78 * scale },
    { cx: 0.12, cy: 0.39, rx: 145 * scale, ry: 72 * scale },
    { cx: 0.25, cy: 0.34, rx: 130 * scale, ry: 82 * scale },
    { cx: 0.38, cy: 0.38, rx: 150 * scale, ry: 76 * scale },
    { cx: 0.52, cy: 0.33, rx: 155 * scale, ry: 88 * scale },
    { cx: 0.66, cy: 0.37, rx: 140 * scale, ry: 78 * scale },
    { cx: 0.79, cy: 0.34, rx: 150 * scale, ry: 80 * scale },
    { cx: 0.93, cy: 0.37, rx: 155 * scale, ry: 82 * scale },
    { cx: 1.03, cy: 0.35, rx: 125 * scale, ry: 76 * scale },
  ];

  // Asymmetric overlapping foreground puffs (varied sizes, organic heights)
  const front: CloudLobe[] = [
    { cx: 0.02, cy: 0.56, rx: 108 * scale, ry: 104 * scale },
    { cx: 0.11, cy: 0.61, rx: 68 * scale, ry: 72 * scale },
    { cx: 0.21, cy: 0.57, rx: 108 * scale, ry: 106 * scale },
    { cx: 0.29, cy: 0.49, rx: 86 * scale, ry: 96 * scale },
    { cx: 0.39, cy: 0.56, rx: 112 * scale, ry: 100 * scale },
    { cx: 0.50, cy: 0.50, rx: 104 * scale, ry: 110 * scale },
    { cx: 0.62, cy: 0.57, rx: 94 * scale, ry: 94 * scale },
    { cx: 0.72, cy: 0.53, rx: 96 * scale, ry: 96 * scale },
    { cx: 0.84, cy: 0.57, rx: 108 * scale, ry: 98 * scale },
    { cx: 0.95, cy: 0.58, rx: 102 * scale, ry: 94 * scale },
    { cx: 1.03, cy: 0.56, rx: 92 * scale, ry: 90 * scale },
  ];

  return {
    back,
    mid,
    front,
    backBaseY: h * 0.47,
    midBaseY: h * 0.60,
    frontBaseY: h * 0.70,
  };
}

function insideLobes(px: number, py: number, lobes: CloudLobe[], w: number, h: number): boolean {
  for (let i = 0; i < lobes.length; i++) {
    const l = lobes[i];
    const dx = (px - l.cx * w) / l.rx;
    const dy = (py - l.cy * h) / l.ry;
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}

interface StitchGridData {
  cols: number;
  rows: number;
  w: number;
  h: number;
  backMask: Uint8Array;
  midMask: Uint8Array;
  frontMask: Uint8Array;
  letterMask: Uint8Array;
  letterBorderMask: Uint8Array;
  backTop: number;
  backBot: number;
  midTop: number;
  midBot: number;
  frontTop: number;
  frontBot: number;
  anchors: {
    ax: number;
    ay: number;
    ex: number;
    ey: number;
    lx: number;
    ly: number;
    label: string;
    color: string;
    align: "left" | "right";
  }[];
}

function buildStitchGrid(
  w: number,
  h: number,
  titleEl: HTMLElement | null,
  canvasEl: HTMLElement,
): StitchGridData {
  const cols = Math.ceil(w / STITCH);
  const rows = Math.ceil(h / STITCH);
  const total = cols * rows;

  const backMask = new Uint8Array(total);
  const midMask = new Uint8Array(total);
  const frontMask = new Uint8Array(total);
  const letterMask = new Uint8Array(total);
  const letterBorderMask = new Uint8Array(total);

  const { back, mid, front, backBaseY, midBaseY, frontBaseY } = buildCloudLayers(w, h);

  let backTop = rows, backBot = 0;
  let midTop = rows, midBot = 0;
  let frontTop = rows, frontBot = 0;

  for (let r = 0; r < rows; r++) {
    const py = r * STITCH + STITCH * 0.5;
    for (let c = 0; c < cols; c++) {
      const px = c * STITCH + STITCH * 0.5;
      const idx = r * cols + c;

      const inBack = (py >= h * 0.24 && py <= backBaseY) || insideLobes(px, py, back, w, h);
      if (inBack && py <= backBaseY + 24) {
        backMask[idx] = 1;
        if (r < backTop) backTop = r;
        if (r > backBot) backBot = r;
      }

      const inMid = (py >= h * 0.36 && py <= midBaseY) || insideLobes(px, py, mid, w, h);
      if (inMid && py <= midBaseY + 24) {
        midMask[idx] = 1;
        if (r < midTop) midTop = r;
        if (r > midBot) midBot = r;
      }

      const inFront = insideLobes(px, py, front, w, h);
      if (inFront && py <= frontBaseY + 34) {
        frontMask[idx] = 1;
        if (r < frontTop) frontTop = r;
        if (r > frontBot) frontBot = r;
      }
    }
  }

  // Rasterize the real semantic <h1> "playground" typography directly onto an offscreen grid
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const oCtx = off.getContext("2d");
  if (oCtx && titleEl) {
    const tRect = titleEl.getBoundingClientRect();
    const cRect = canvasEl.getBoundingClientRect();
    const cs = window.getComputedStyle(titleEl);
    const fontSize = parseFloat(cs.fontSize) || 120;
    const fontFamily = cs.fontFamily || "Satoshi, sans-serif";
    const fontWeight = cs.fontWeight || "700";

    oCtx.fillStyle = "#000000";
    oCtx.textAlign = "center";
    oCtx.textBaseline = "middle";
    oCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

    const cx = tRect.left - cRect.left + tRect.width / 2;
    const cy = tRect.top - cRect.top + tRect.height / 2;
    oCtx.fillText("playground", cx, cy);

    const img = oCtx.getImageData(0, 0, w, h).data;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Sample center cluster of each 7×7 stitch cell
        const sx = Math.min(w - 1, Math.floor(c * STITCH + STITCH * 0.5));
        const sy = Math.min(h - 1, Math.floor(r * STITCH + STITCH * 0.5));
        if (img[(sy * w + sx) * 4 + 3] > 96) {
          letterMask[r * cols + c] = 1;
        }
      }
    }

    // Crisp 1-cell border ring (#0A3C14) around every punched letter stroke
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        const idx = r * cols + c;
        if (letterMask[idx]) continue;
        if (
          letterMask[idx - 1] ||
          letterMask[idx + 1] ||
          letterMask[idx - cols] ||
          letterMask[idx + cols]
        ) {
          letterBorderMask[idx] = 1;
        }
      }
    }
  }

  // Locate clean underside anchor points along foreground cloud bank for callout wires
  const findBottomAt = (nx: number) => {
    const col = Math.max(2, Math.min(cols - 3, Math.round(nx * cols)));
    for (let r = rows - 2; r >= 0; r--) {
      if (frontMask[r * cols + col]) return { ax: col * STITCH + STITCH / 2, ay: (r + 1) * STITCH };
    }
    return { ax: col * STITCH, ay: Math.round(h * 0.68) };
  };

  const p1 = findBottomAt(0.085);
  const p2 = findBottomAt(0.16);
  const p3 = findBottomAt(0.845);

  const anchors: StitchGridData["anchors"] = [
    {
      ax: p1.ax,
      ay: p1.ay,
      ex: p1.ax,
      ey: p1.ay + 54,
      lx: p1.ax + 26,
      ly: p1.ay + 54,
      label: "MOTION DESIGN",
      color: "#7A5A0E",
      align: "left",
    },
    {
      ax: p2.ax,
      ay: p2.ay,
      ex: p2.ax,
      ey: p2.ay + 42,
      lx: p2.ax + 32,
      ly: p2.ay + 42,
      label: "PROTOTYPES",
      color: "#5B49C8",
      align: "left",
    },
    {
      ax: p3.ax,
      ay: p3.ay,
      ex: p3.ax,
      ey: p3.ay + 42,
      lx: p3.ax - 28,
      ly: p3.ay + 42,
      label: "INTERACTIVE",
      color: "#A2397F",
      align: "right",
    },
  ];

  return {
    cols,
    rows,
    w,
    h,
    backMask,
    midMask,
    frontMask,
    letterMask,
    letterBorderMask,
    backTop,
    backBot,
    midTop,
    midBot,
    frontTop,
    frontBot,
    anchors,
  };
}

function paintStitchFrame(
  ctx: CanvasRenderingContext2D,
  grid: StitchGridData,
  dpr: number,
  elapsedMs: number,
  beat: number,
  pal: StitchPalette,
) {
  const { cols, rows, w, h, backMask, midMask, frontMask, letterMask, letterBorderMask } = grid;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Clean pastel lime sky backdrop
  ctx.fillStyle = pal.skyBg;
  ctx.fillRect(0, 0, w, h);

  // Subtle 1.4×1.4px square stipple dots across sky
  ctx.fillStyle = pal.skyDot;
  for (let r = 1; r < rows - 1; r += 2) {
    const off = (r & 2) ? 1 : 0;
    for (let c = off; c < cols; c += 2) {
      if (cellHash(c, r, 11) > 0.62) {
        ctx.fillRect(c * STITCH + 2.8, r * STITCH + 2.8, 1.4, 1.4);
      }
    }
  }

  // Bottom-to-top staggered rise progress per cloud layer (0→1000, 380→1380, 760→1760ms)
  const pBack = smoothstep(elapsedMs / 1000);
  const pMid = smoothstep((elapsedMs - 380) / 1000);
  const pFront = smoothstep((elapsedMs - 760) / 1000);

  const isVisible = (r: number, c: number, top: number, bot: number, prog: number) => {
    if (prog >= 1) return true;
    if (prog <= 0) return false;
    const jitter = (cellHash(c, 7, 3) - 0.5) * 4.5;
    const threshold = bot - prog * (bot - top + 6) + jitter;
    return r >= threshold;
  };

  ctx.lineCap = "round";

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x = c * STITCH;
      const y = r * STITCH;

      const fVis = frontMask[idx] === 1 && isVisible(r, c, grid.frontTop, grid.frontBot, pFront);
      const mVis = midMask[idx] === 1 && isVisible(r, c, grid.midTop, grid.midBot, pMid);
      const bVis = backMask[idx] === 1 && isVisible(r, c, grid.backTop, grid.backBot, pBack);

      // Subtle living idle twinkle on ~4% of cells per beat
      const twinkleHash = cellHash(c, r, 23 + (cellHash(c, r, 5) > 0.96 ? beat : 0));

      // Punched wordmark fills solid cream-white #F2F8E4 once front cloud rolls over it
      if (letterMask[idx] === 1 && pFront > 0.08 && isVisible(r, c, grid.frontTop, grid.frontBot, pFront)) {
        ctx.fillStyle = pal.letterFill;
        ctx.fillRect(x, y, STITCH, STITCH);
        drawX(ctx, x, y, STITCH, pal.letterInner, 0.6);
        continue;
      }

      // Crisp #0A3C14 1-cell border ring hugging punched letterform inside front cloud
      if (
        letterBorderMask[idx] === 1 &&
        (fVis || mVis) &&
        isVisible(r, c, grid.frontTop, grid.frontBot, pFront)
      ) {
        drawX(ctx, x, y, STITCH, pal.ink, 1.42);
        continue;
      }

      if (fVis) {
        const upEmpty = r > 0 && frontMask[idx - cols] === 0;
        const downEmpty = r < rows - 1 && frontMask[idx + cols] === 0;
        const leftEmpty = c > 0 && frontMask[idx - 1] === 0;
        const rightEmpty = c < cols - 1 && frontMask[idx + 1] === 0;
        const isEdge = upEmpty || downEmpty || leftEmpty || rightEmpty;

        const baseT = Math.max(0, Math.min(1, (r - grid.frontTop) / Math.max(1, grid.frontBot - grid.frontTop)));
        if (upEmpty && ((c + r) & 1) === 0) {
          drawX(ctx, x, y, STITCH, twinkleHash > 0.5 ? pal.rim : pal.rimAlt, 1.2);
        } else if (isEdge && (downEmpty || (mVis && upEmpty))) {
          drawX(ctx, x, y, STITCH, pal.ink, 1.25);
        } else if (baseT > 0.74 && twinkleHash > 0.42) {
          drawX(ctx, x, y, STITCH, pal.cloudFrontDeep, 1.15);
        } else {
          drawX(ctx, x, y, STITCH, pal.cloudFront, 1.12);
        }
        continue;
      }

      if (mVis) {
        const upEmpty = r > 0 && midMask[idx - cols] === 0;
        if (upEmpty && bVis) {
          drawX(ctx, x, y, STITCH, pal.ink, 1.18);
        } else if (upEmpty && ((c + r) & 1) === 0) {
          drawX(ctx, x, y, STITCH, pal.rim, 1.1);
        } else {
          drawX(ctx, x, y, STITCH, pal.cloudMid, 1.05);
        }
        continue;
      }

      if (bVis) {
        const upEmpty = r > 0 && backMask[idx - cols] === 0;
        drawX(ctx, x, y, STITCH, upEmpty ? pal.rim : pal.cloudBack, 0.98);
      }
    }
  }

  // Animated elbow callout wires + monospace labels (hide on very narrow phones)
  if (w >= 720) {
    ctx.font = '500 11px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
    ctx.textBaseline = "middle";

    grid.anchors.forEach((a, i) => {
      const wireProg = smoothstep((elapsedMs - (1680 + i * 220)) / 800);
      const labelProg = smoothstep((elapsedMs - (2520 + i * 220)) / 300);
      if (wireProg <= 0) return;

      const totalV = Math.abs(a.ey - a.ay);
      const totalH = Math.abs(a.lx - a.ex);
      const dist = wireProg * (totalV + totalH);

      // Anchor pin (#0A3C14 filled square) on cloud underside
      ctx.fillStyle = pal.ink;
      ctx.fillRect(a.ax - 3.5, a.ay - 3.5, 7, 7);

      ctx.strokeStyle = pal.wire;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(a.ax, a.ay);

      if (dist <= totalV) {
        ctx.lineTo(a.ax, a.ay + dist);
      } else {
        ctx.lineTo(a.ex, a.ey);
        const hx = a.ex + Math.sign(a.lx - a.ex) * (dist - totalV);
        ctx.lineTo(hx, a.ly);
      }
      ctx.stroke();

      if (wireProg >= 0.98) {
        // Open square endpoint (#F4F9E6 fill with #0A3C14 stroke)
        ctx.fillStyle = pal.endpointFill;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1;
        ctx.fillRect(a.lx - 3.5, a.ly - 3.5, 7, 7);
        ctx.strokeRect(a.lx - 3.5, a.ly - 3.5, 7, 7);
      }

      if (labelProg > 0) {
        ctx.save();
        ctx.globalAlpha = labelProg;
        ctx.fillStyle = pal.calloutColors[i] ?? a.color;
        ctx.textAlign = a.align;
        const tx = a.align === "left" ? a.lx + 10 : a.lx - 10;
        ctx.fillText(a.label, tx, a.ly + 0.5);
        ctx.restore();
      }
    });
  }

  ctx.restore();
}

function CrossStitchHero({ onScrollTo }: { onScrollTo: (id: string) => void }) {
  const groundRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const ground = groundRef.current;
    const canvas = canvasRef.current;
    if (!ground || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let grid: StitchGridData | null = null;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let beatTimer = 0;
    let startTime = performance.now();
    let beat = 0;
    let introDone = reduced;

    const getPalette = (): StitchPalette =>
      document.documentElement.getAttribute("data-theme") === "dark"
        ? DARK_PALETTE
        : LIGHT_PALETTE;

    const rebuild = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      grid = buildStitchGrid(w, h, titleRef.current, canvas);
      paintStitchFrame(
        ctx,
        grid,
        dpr,
        introDone ? 4000 : performance.now() - startTime,
        beat,
        getPalette(),
      );
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (grid) paintStitchFrame(ctx, grid, dpr, elapsed, beat, getPalette());
      if (elapsed < 2900) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        introDone = true;
      }
    };

    const initTimer = window.setTimeout(() => {
      rebuild();
      if (!reduced) {
        startTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
        beatTimer = window.setInterval(() => {
          beat = (beat + 1) % 1000;
          if (introDone && grid) {
            paintStitchFrame(ctx, grid, dpr, 4000, beat, getPalette());
          }
        }, 1250);
      }
    }, 30);

    const ro = new ResizeObserver(rebuild);
    ro.observe(ground);

    const mo = new MutationObserver(() => {
      if (grid) {
        paintStitchFrame(
          ctx,
          grid,
          dpr,
          introDone ? 4000 : performance.now() - startTime,
          beat,
          getPalette(),
        );
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(beatTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <section className="pgx-stitch-hero" aria-label="Playground">
      <div ref={groundRef} className="pgx-stitch-ground" aria-hidden="true">
        <canvas ref={canvasRef} className="pgx-stitch-canvas" />
      </div>

      <div className="pgx-stitch-inner">
        <h1 ref={titleRef} className="pgx-stitch-title">
          playground
        </h1>
        <p className="pgx-stitch-sub">
          Interactive sketches, tactile controls, and live motion studies
          running directly in code on the page.
        </p>

        <div className="pgx-stitch-jumps" role="navigation" aria-label="Jump to experiment">
          <button type="button" onClick={() => onScrollTo("exp-deck")}>01 Card Deck</button>
          <button type="button" onClick={() => onScrollTo("exp-scribble")}>02 Scribble Lab</button>
          <button type="button" onClick={() => onScrollTo("exp-spring")}>03 Spring Tuner</button>
          <button type="button" onClick={() => onScrollTo("exp-thermal")}>04 Thermal Pad</button>
        </div>
      </div>
    </section>
  );
}
/* ----------------------------------------------------- Experiment Wrapper */

function PlaygroundRow({
  id,
  num,
  title,
  tag,
  summary,
  moreText,
  tintClass,
  children,
}: {
  id: string;
  num: string;
  title: string;
  tag: string;
  summary: string;
  moreText: string;
  tintClass: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="pgx-row" aria-label={title}>
      <aside className="pgx-rail">
        <div className="pgx-rail-card">
          <div className="pgx-rail-meta">
            <span className="pgx-num">{num}</span>
            <span className="pgx-tag">{tag}</span>
          </div>
          <h2 className="pgx-title">{title}</h2>
          <p className="pgx-summary">{summary}</p>
          <details className="pgx-more">
            <summary>
              <span className="pgx-more-open">Read more</span>
              <span className="pgx-more-close">Show less</span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <p className="pgx-more-body">{moreText}</p>
          </details>
        </div>
      </aside>

      <div className={`pgx-board ${tintClass}`}>{children}</div>
    </section>
  );
}

/* ----------------------------------------------- Experiment 02: Scribble Lab */

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function wobblePath(points: [number, number][], seed: number, wobble: number, close = true): string {
  const rand = seededRand(seed);
  const jitter = () => (rand() - 0.5) * wobble * 2;
  const pts = points.map(([x, y]): [number, number] => [x + jitter(), y + jitter()]);
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const len = close ? pts.length : pts.length - 1;
  for (let i = 0; i < len; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const mx = (a[0] + b[0]) / 2 + jitter() * 0.9;
    const my = (a[1] + b[1]) / 2 + jitter() * 0.9;
    d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  if (close) d += " Z";
  return d;
}

const SCRIBBLE_ICONS: { name: string; shapes: [number, number][][] }[] = [
  { name: "Window", shapes: [[[10, 14], [54, 14], [54, 50], [10, 50]], [[10, 24], [54, 24]]] },
  { name: "Star", shapes: [[[32, 8], [39, 24], [56, 26], [43, 38], [47, 54], [32, 46], [17, 54], [21, 38], [8, 26], [25, 24]]] },
  { name: "Folder", shapes: [[[8, 18], [24, 18], [29, 24], [56, 24], [56, 50], [8, 50]]] },
  { name: "Sparkle", shapes: [[[32, 8], [37, 27], [56, 32], [37, 37], [32, 56], [27, 37], [8, 32], [27, 27]]] },
  { name: "Cursor", shapes: [[[18, 10], [48, 34], [33, 37], [40, 52], [32, 55], [25, 40], [14, 49]]] },
  { name: "Checklist", shapes: [[[12, 12], [52, 12], [52, 52], [12, 52]], [[20, 24], [44, 24]], [[20, 34], [44, 34]], [[20, 44], [36, 44]]] },
  { name: "Tag", shapes: [[[12, 32], [28, 14], [54, 14], [54, 50], [28, 50]]] },
  { name: "Clock", shapes: [[[32, 10], [48, 16], [54, 32], [48, 48], [32, 54], [16, 48], [10, 32], [16, 16]], [[32, 19], [32, 32], [42, 37]]] },
  { name: "Cube", shapes: [[[32, 10], [52, 22], [52, 44], [32, 54], [12, 44], [12, 22]], [[12, 22], [32, 33], [52, 22]], [[32, 33], [32, 54]]] },
  { name: "Pin", shapes: [[[32, 8], [46, 22], [42, 36], [32, 55], [22, 36], [18, 22]]] },
  { name: "Play", shapes: [[[18, 12], [52, 32], [18, 52]]] },
  { name: "Bolt", shapes: [[[36, 8], [14, 35], [30, 35], [26, 56], [50, 28], [34, 28]]] },
];

const SCRIBBLE_CHAPTERS = ["Icons", "Stroke Draw", "Wobble Seed"] as const;

function ScribbleLabBoard() {
  const [chapter, setChapter] = useState(0);
  const [seedOffset, setSeedOffset] = useState(1);
  const [wobble, setWobble] = useState(2.2);
  const [activeIconIdx, setActiveIconIdx] = useState(0);
  const [drawKey, setDrawKey] = useState(0);

  const selectedIcon = SCRIBBLE_ICONS[activeIconIdx];

  return (
    <div className="pgx-scribble-wrap">
      <div className="pgx-scribble-stage">
        {chapter === 0 ? (
          <div className="pgx-scribble-grid">
            {SCRIBBLE_ICONS.map((icon, i) => (
              <button
                key={icon.name}
                type="button"
                className="pgx-scribble-cell"
                onClick={() => setSeedOffset((s) => s + i + 3)}
                title={`Redraw ${icon.name}`}
              >
                <svg viewBox="0 0 64 64" width="48" height="48" fill="none" aria-hidden="true">
                  {icon.shapes.map((pts, sIdx) => (
                    <path
                      key={sIdx}
                      d={wobblePath(pts, seedOffset * 31 + i * 17 + sIdx * 7, wobble, pts.length > 2)}
                      stroke={i % 3 === 0 ? "#c8ff5a" : "#f3f7f2"}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
                <span className="pgx-scribble-name">{icon.name}</span>
              </button>
            ))}
          </div>
        ) : null}

        {chapter === 1 ? (
          <div className="pgx-draw-stage">
            <button
              type="button"
              className="pgx-draw-canvas"
              onClick={() => {
                setActiveIconIdx((idx) => (idx + 1) % SCRIBBLE_ICONS.length);
                setDrawKey((k) => k + 1);
              }}
              aria-label={`Cycle drawn icon, currently ${selectedIcon.name}`}
            >
              <svg key={`${activeIconIdx}-${drawKey}`} viewBox="0 0 64 64" width="168" height="168" fill="none">
                {selectedIcon.shapes.map((pts, sIdx) => (
                  <motion.path
                    key={sIdx}
                    d={wobblePath(pts, seedOffset * 41 + activeIconIdx * 19 + sIdx * 11, wobble, pts.length > 2)}
                    stroke={sIdx === 0 ? "#c8ff5a" : "#f3f7f2"}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.85, delay: sIdx * 0.16, ease: [0.22, 1, 0.36, 1] }}
                  />
                ))}
              </svg>
              <span className="pgx-draw-hint">{selectedIcon.name} — tap to draw next</span>
            </button>
          </div>
        ) : null}

        {chapter === 2 ? (
          <div className="pgx-wobble-stage">
            <svg viewBox="0 0 64 64" width="144" height="144" fill="none" aria-hidden="true">
              {selectedIcon.shapes.map((pts, sIdx) => (
                <path
                  key={sIdx}
                  d={wobblePath(pts, seedOffset * 13 + sIdx * 7, wobble, pts.length > 2)}
                  stroke={sIdx === 0 ? "#c8ff5a" : "#f3f7f2"}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
            <div className="pgx-controls-row">
              <label className="pgx-slider-label">
                <span>Wobble {wobble.toFixed(1)}</span>
                <input
                  type="range"
                  min="0"
                  max="5.5"
                  step="0.1"
                  value={wobble}
                  onChange={(e) => setWobble(Number(e.target.value))}
                />
              </label>
              <button
                type="button"
                className="pgx-chip-btn"
                onClick={() => setSeedOffset((s) => s + 7)}
              >
                New seed ↻
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* 3-chapter clickable selector */}
      <div className="pgx-chapters" role="tablist" aria-label="Scribble Lab modes">
        {SCRIBBLE_CHAPTERS.map((label, idx) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={chapter === idx}
            className={`pgx-chapter-btn${chapter === idx ? " is-active" : ""}`}
            onClick={() => {
              setChapter(idx);
              if (idx === 1) setDrawKey((k) => k + 1);
            }}
          >
            <span className="pgx-chapter-bar" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------- Experiment 03: Spring Tuner */

const SPRING_PRESETS = [
  { name: "Snappy", stiffness: 320, damping: 24, mass: 0.9 },
  { name: "Bouncy", stiffness: 260, damping: 11, mass: 1.0 },
  { name: "Calm", stiffness: 120, damping: 22, mass: 1.4 },
] as const;

function SpringTunerBoard() {
  const [stiffness, setStiffness] = useState(260);
  const [damping, setDamping] = useState(14);
  const [mass, setMass] = useState(1.0);
  const [targetPos, setTargetPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const handleArenaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(16, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
    setTargetPos({ x, y });
  };

  return (
    <div className="pgx-spring-wrap">
      <div className="pgx-spring-arena" onClick={handleArenaClick} role="button" tabIndex={0} aria-label="Tap to move spring puck">
        <span className="pgx-spring-hint">Tap anywhere inside the arena</span>
        <motion.div
          className="pgx-spring-puck"
          animate={{
            left: `${targetPos.x}%`,
            top: `${targetPos.y}%`,
          }}
          transition={{
            type: "spring",
            stiffness,
            damping,
            mass,
          }}
        >
          <span>{Math.round(stiffness)}</span>
        </motion.div>
      </div>

      <div className="pgx-spring-controls">
        <div className="pgx-preset-row">
          {SPRING_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              className="pgx-chip-btn is-light"
              onClick={() => {
                setStiffness(p.stiffness);
                setDamping(p.damping);
                setMass(p.mass);
                setTargetPos((pos) => ({ x: pos.x > 50 ? 22 : 78, y: pos.y > 50 ? 32 : 68 }));
              }}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="pgx-slider-grid">
          <label className="pgx-slider-label is-dark">
            <span>Stiffness {stiffness}</span>
            <input type="range" min="80" max="420" value={stiffness} onChange={(e) => setStiffness(Number(e.target.value))} />
          </label>
          <label className="pgx-slider-label is-dark">
            <span>Damping {damping}</span>
            <input type="range" min="6" max="38" value={damping} onChange={(e) => setDamping(Number(e.target.value))} />
          </label>
          <label className="pgx-slider-label is-dark">
            <span>Mass {mass.toFixed(1)}</span>
            <input type="range" min="0.5" max="2.5" step="0.1" value={mass} onChange={(e) => setMass(Number(e.target.value))} />
          </label>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------- Experiment 04: Thermal Pixel Pad */

function thermalColor(v: number): string {
  if (v < 0.06) return "#0e1522";
  if (v < 0.22) return "#1b2b6b";
  if (v < 0.36) return "#e21fb0";
  if (v < 0.5) return "#00d9f5";
  if (v < 0.64) return "#27d95b";
  if (v < 0.78) return "#ea1d28";
  if (v < 0.91) return "#ffea04";
  return "#fcfdf8";
}

const HEAT_COLS = 18;
const HEAT_ROWS = 11;

function ThermalPixelPad() {
  const [freeze, setFreeze] = useState(false);
  const heatRef = useRef<Float32Array>(new Float32Array(HEAT_COLS * HEAT_ROWS));
  const [tick, setTick] = useState(0);

  const paintAt = useCallback((idx: number) => {
    const r0 = Math.floor(idx / HEAT_COLS);
    const c0 = idx % HEAT_COLS;
    const grid = heatRef.current;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= HEAT_ROWS || c < 0 || c >= HEAT_COLS) continue;
        const dist = Math.hypot(dr, dc);
        const boost = dist === 0 ? 1.0 : dist === 1 ? 0.56 : 0.28;
        const targetIdx = r * HEAT_COLS + c;
        grid[targetIdx] = Math.min(1, Math.max(grid[targetIdx], boost));
      }
    }
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (freeze) return;
    const id = window.setInterval(() => {
      const grid = heatRef.current;
      let changed = false;
      for (let i = 0; i < grid.length; i++) {
        if (grid[i] > 0.01) {
          grid[i] = Math.max(0, grid[i] - 0.025);
          changed = true;
        }
      }
      if (changed) setTick((t) => t + 1);
    }, 65);
    return () => window.clearInterval(id);
  }, [freeze]);

  const cells = useMemo(() => {
    void tick;
    return Array.from(heatRef.current);
  }, [tick]);

  return (
    <div className="pgx-thermal-wrap">
      <div className="pgx-thermal-grid" role="group" aria-label="Interactive thermal pixel grid">
        {cells.map((val, idx) => (
          <div
            key={idx}
            className="pgx-thermal-cell"
            style={{ backgroundColor: thermalColor(val) }}
            onPointerEnter={() => paintAt(idx)}
            onPointerDown={() => paintAt(idx)}
          />
        ))}
      </div>

      <div className="pgx-thermal-bar">
        <span className="pgx-thermal-hint">Hover or drag to paint heat</span>
        <div className="pgx-thermal-actions">
          <button
            type="button"
            className={`pgx-chip-btn${freeze ? " is-active" : ""}`}
            onClick={() => setFreeze((f) => !f)}
          >
            {freeze ? "Frozen" : "Decay on"}
          </button>
          <button
            type="button"
            className="pgx-chip-btn"
            onClick={() => {
              heatRef.current.fill(0);
              setTick((t) => t + 1);
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- Main Playground View */

export function PlaygroundView({ onOpenContact }: { onOpenContact: () => void }) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="about-playground pg-fullscreen-root">
      {/* Pastel Lime Cross-Stitch Cloud Hero */}
      <CrossStitchHero onScrollTo={scrollTo} />

      {/* Two-Column Sticky Rail + Dotted Board Experiments */}
      <div className="pgx-feed">
        <PlaygroundRow
          id="exp-deck"
          num="01"
          tag="PHYSICS"
          title="Tactile Card Deck"
          summary="Swipe, drag, and toss stacked cards directly on the board to feel spring release and tilt resistance."
          moreText="Built with pointer velocity tracking and damped spring physics so every flick settles naturally back into the deck without snapping."
          tintClass="is-sand"
        >
          <div className="pgx-deck-wrap">
            <CardDeck />
          </div>
        </PlaygroundRow>

        <PlaygroundRow
          id="exp-scribble"
          num="02"
          tag="GENERATIVE SVG"
          title="Scribble Lab"
          summary="Hand-wobbly vector icons drawn procedurally on a green cutting mat. Switch chapters to redraw strokes or tune wobble."
          moreText="Every path uses a deterministic seeded PRNG to offset quadratic control points slightly, giving crisp vector icons an organic ink-pen feel without external assets."
          tintClass="is-mat"
        >
          <ScribbleLabBoard />
        </PlaygroundRow>

        <PlaygroundRow
          id="exp-spring"
          num="03"
          tag="MOTION"
          title="Spring Physics Tuner"
          summary="Tap anywhere inside the arena and adjust stiffness, damping, and mass live to feel how each curve behaves."
          moreText="Presets show the same three families we reach for across apps: Snappy for buttons, Bouncy for playful moments, and Calm for editorial sheets."
          tintClass="is-sky"
        >
          <SpringTunerBoard />
        </PlaygroundRow>

        <PlaygroundRow
          id="exp-thermal"
          num="04"
          tag="COLOR FIELD"
          title="Thermal Pixel Pad"
          summary="Move or drag across the grid to paint live contour heat. Toggle Freeze to hold your pattern or let it cool naturally."
          moreText="Mapped through the same midnight-navy to cyan, lime, crimson, yellow, and white thermal ramp used on the Home hero canvas."
          tintClass="is-charcoal"
        >
          <ThermalPixelPad />
        </PlaygroundRow>
      </div>

      <NextPageBanner
        href="#/contact"
        kicker="NEXT PAGE"
        title="Contact"
        onNavigate={onOpenContact}
      />
    </div>
  );
}
