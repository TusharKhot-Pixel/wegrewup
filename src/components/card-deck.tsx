import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
function playCardClick() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.03);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  } catch {
    // AudioContext blocked
  }
}

export interface PlaygroundCard {
  id: string;
  title: string;
  titleLines: number;
  description: string;
  background: string;
  foreground: string;
  bodyColor: string;
  graphicType: "waveformBars" | "gridBlocks" | "noiseLines" | "fluidGrid" | "interfaceBlueprint";
  seed: number;
}

export const PLAYGROUND_CARDS: PlaygroundCard[] = [
  {
    id: "1",
    title: "Dot\nMatrix",
    titleLines: 2,
    description:
      "Phosphor-emulating grid shaders calibrated for zero visual fatigue and clean optical contrast.",
    background: "#FFFFFF",
    foreground: "#161618",
    bodyColor: "rgba(22, 22, 24, 0.78)",
    graphicType: "waveformBars",
    seed: 12345,
  },
  {
    id: "2",
    title: "Acoustic\nGrid",
    titleLines: 2,
    description:
      "Harmonic waveforms and multi-band audio meters rendered at native 120Hz frame pacing.",
    background: "#ECECEF",
    foreground: "#161618",
    bodyColor: "rgba(22, 22, 24, 0.78)",
    graphicType: "gridBlocks",
    seed: 54321,
  },
  {
    id: "3",
    title: "Tactile\nYellow",
    titleLines: 2,
    description:
      "Signal-yellow industrial accents and physical roller mechanics mapped straight into interface springs.",
    background: "#FFD400",
    foreground: "#141416",
    bodyColor: "rgba(20, 20, 22, 0.84)",
    graphicType: "noiseLines",
    seed: 11111,
  },
  {
    id: "4",
    title: "Calm\nSurface",
    titleLines: 2,
    description:
      "Restrained spatial rules, optical alignments, and borderless plates designed to age quietly.",
    background: "#E2E4E8",
    foreground: "#161618",
    bodyColor: "rgba(22, 22, 24, 0.78)",
    graphicType: "fluidGrid",
    seed: 22222,
  },
  {
    id: "5",
    title: "CRT\nEngine",
    titleLines: 2,
    description:
      "WebGL2 hardware scanlines, barrel curvature, and crisp monochrome dot blueprints.",
    background: "#161618",
    foreground: "#F4F4F6",
    bodyColor: "rgba(244, 244, 246, 0.78)",
    graphicType: "interfaceBlueprint",
    seed: 33333,
  },
];

/* ------------------------------------------------------------------ helpers */

function makePrng(seed: number) {
  let t = seed;
  return function () {
    t |= 0;
    let e = Math.imul((t = (t + 0x6d2b79f5) | 0) ^ (t >>> 15), 1 | t);
    return (((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e) ^ (e >>> 14)) >>> 0) / 0x100000000;
  };
}

function wave(
  val: number,
  type: "sine" | "triangle" | "sawtooth" | "square" | "bounce" | "elastic" = "sine",
): number {
  const r = ((val % 1) + 1) % 1;
  switch (type) {
    case "triangle":
      if (r < 0.25) return 4 * r;
      if (r < 0.75) return 1 - (r - 0.25) * 4;
      return -1 + (r - 0.75) * 4;
    case "sawtooth":
      return 2 * r - 1;
    case "square":
      return r < 0.5 ? 1 : -1;
    case "bounce":
      return Math.abs(Math.sin(r * Math.PI * 2));
    case "elastic": {
      const n = Math.exp(-3 * r);
      return Math.sin(r * Math.PI * 8) * n;
    }
    case "sine":
    default:
      return Math.sin(r * Math.PI * 2);
  }
}

function initCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height, dpr };
}

function clearBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  fill: string,
) {
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, width, height);
}

function fillRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  alpha = 1,
) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  stroke: string,
  lineW = 1,
  alpha = 1,
) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  const half = lineW / 2;
  ctx.roundRect(x + half, y + half, w - lineW, h - lineW, Math.max(0, r - half));
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/* -------------------------------------------------------- Canvas Generators */

function CardGraphicCanvas({
  type,
  seed,
  foreground,
  background,
  width,
  height,
}: {
  type: PlaygroundCard["graphicType"];
  seed: number;
  foreground: string;
  background: string;
  width: number;
  height: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const setup = initCanvas(canvas, width, height);
    if (!setup) return;
    const { ctx } = setup;

    let animId: number;
    let startTime = 0;
    let isRunning = true;

    const prng = makePrng(seed);

    const render = (time: number) => {
      switch (type) {
        case "waveformBars": {
          clearBackground(ctx, width, height, background);
          const columns = 64;
          const barWidth = 2;
          const gap = 4;
          const minHeight = 1;
          const maxHeight = 194;
          const waveAmplitude = 0.4;
          const waveFrequency = 0.9;
          const phaseOffset = 0.4;
          const anchorInterval = 2;
          const stagger = 0.1;
          const verticalShift = 5;
          const shiftCurve = 3;
          const shiftOrigin = 0.99;
          const speed = 0.1;

          const totalColW = barWidth + gap;
          const startX = (width - (columns * totalColW - gap)) / 2;
          const targetMaxH = maxHeight || 0.8 * height;

          for (let c = 0; c < columns; c++) {
            const x = startX + c * totalColW;
            const isAnchor = anchorInterval > 0 && c % anchorInterval === 0;
            let barH: number;

            if (isAnchor) {
              barH = targetMaxH;
            } else {
              const stag = (anchorInterval > 0 ? c % anchorInterval : c) * stagger;
              const phase = (c / columns) * waveFrequency + phaseOffset + stag + time * speed;
              const waveVal = (wave(phase, "sine") * waveAmplitude + 1) / 2;
              const calcH = minHeight + waveVal * (targetMaxH - minHeight);
              barH = Math.max(minHeight, calcH + (prng() - 0.5) * 2);
            }

            let y = 0;
            if (!isAnchor) {
              const grp = anchorInterval > 0 ? Math.floor(c / anchorInterval) : c;
              const totalGrp = anchorInterval > 0 ? Math.floor(columns / anchorInterval) : columns;
              const centerGrp = shiftOrigin * (totalGrp - 1);
              const dist = Math.abs(grp - centerGrp);
              const maxDist = Math.max(centerGrp, totalGrp - 1 - centerGrp);
              const norm = dist / Math.max(1, maxDist);
              const curve = Math.abs(shiftCurve) || 1;
              y +=
                maxDist *
                verticalShift *
                (shiftCurve >= 0 ? Math.pow(norm, curve) : 1 - Math.pow(1 - norm, curve));
            }

            fillRect(ctx, x, y, barWidth, barH, foreground);
          }
          break;
        }

        case "gridBlocks": {
          clearBackground(ctx, width, height, background);
          const itemWidth = 15;
          const itemHeight = 15;
          const gapX = 2;
          const gapY = 2;
          const opacityMin = 0;
          const opacityMax = 1;
          const waveAmplitude = 1;
          const waveFrequency = 1;
          const phaseOffset = 0.35;
          const speed = 0.05;

          const rows = Math.floor((height + gapY) / (itemHeight + gapY));
          const cols = Math.floor((width + gapX) / (itemWidth + gapX));
          const totalW = cols * itemWidth + (cols - 1) * gapX;
          const startX = (width - totalW) / 2;
          const startY = (height - (rows * (itemHeight + gapY) - gapY)) / 2;

          for (let r = 0; r < rows; r++) {
            const y = startY + r * (itemHeight + gapY);
            const rowPhase = phaseOffset * r;
            const rowWave = (r / rows) * waveFrequency + phaseOffset + time * speed;
            const dynamicCols = Math.max(
              5,
              cols + Math.floor(wave(rowWave, "elastic") * waveAmplitude * 3),
            );

            for (let c = 0; c < dynamicCols; c++) {
              const x = startX + c * (itemWidth + gapX);
              const colPhase = (c / dynamicCols) * waveFrequency + rowPhase + time * speed;
              const opacityRaw =
                opacityMin +
                ((wave(colPhase, "elastic") * waveAmplitude + 1) / 2 + 0.15 * prng()) *
                  (opacityMax - opacityMin);
              const alpha = Math.max(opacityMin, Math.min(opacityMax, opacityRaw));
              fillRect(ctx, x, y, itemWidth, itemHeight, foreground, alpha);
            }
          }
          break;
        }

        case "noiseLines": {
          clearBackground(ctx, width, height, background);
          const rows = 29;
          const baseThickness = 0.5;
          const maxThickness = 4.5;
          const gapY = 2;
          const waveAmplitude = 0.9;
          const waveFrequency = 0.9;
          const phaseOffset = 0.4;
          const noiseAmount = 0;
          const speed = 0.2;

          const startY = (height - rows * (maxThickness + gapY)) / 2;
          ctx.fillStyle = foreground;

          for (let r = 0; r < rows; r++) {
            const normR = r / (rows - 1);
            const y = startY + r * (maxThickness + gapY);
            const targetThickness = baseThickness + normR * (maxThickness - baseThickness);
            const threshold = 1 - 0.8 * normR;

            const segments = 100;
            const segW = width / segments;

            for (let s = 0; s < segments; s++) {
              const x = (s / segments) * width;
              const normX = s / segments;
              let thick = baseThickness;
              if (normX > threshold) {
                thick =
                  baseThickness +
                  ((normX - threshold) / (1 - threshold)) * (targetThickness - baseThickness);
              }
              const phase = (normX + normR) * waveFrequency + phaseOffset + time * speed;
              const waveShift = wave(phase, "sine") * waveAmplitude * 3;
              const noise = (prng() - 0.5) * noiseAmount * thick;
              ctx.fillRect(x, y + waveShift + noise - thick / 2, segW + 1, thick);
            }
          }
          break;
        }

        case "fluidGrid": {
          clearBackground(ctx, width, height, background);
          const rows = 8;
          const cols = 40;
          const minWidth = 0;
          const maxWidth = 11;
          const itemHeight = 20;
          const gapX = 2;
          const gapY = 2;
          const stagger = 0.12;
          const waveAmplitude = 1;
          const waveFrequency = 1;
          const phaseOffset = 1;
          const speed = 0.05;

          const avgW = (minWidth + maxWidth) / 2;
          const startX = (width - (cols * (avgW + gapX) - gapX)) / 2;
          const startY = (height - (rows * (itemHeight + gapY) - gapY)) / 2;

          for (let r = 0; r < rows; r++) {
            const y = startY + r * (itemHeight + gapY);
            const rowStagger = r * stagger;
            let currX = startX;

            for (let c = 0; c < cols; c++) {
              const phase = (c / cols) * waveFrequency + rowStagger + phaseOffset + time * speed;
              const waveVal = wave(phase, "elastic");
              const normalizedWave = 0.5 + ((waveVal + 1) / 2 - 0.5) * waveAmplitude;
              const calcW =
                minWidth + normalizedWave * (maxWidth - minWidth) + (prng() - 0.5) * 0.5;
              const itemW = Math.max(minWidth, Math.min(maxWidth, calcW));
              if (itemW > 0.5) {
                fillRect(ctx, currX, y, itemW, itemHeight, foreground);
              }
              currX += itemW + gapX;
            }
          }
          break;
        }

        case "interfaceBlueprint": {
          clearBackground(ctx, width, height, background);
          const gridSize = 12;
          const gridOpacity = 0.12;
          const strokeWidth = 1;
          const cornerRadius = 6;
          const speed = 0.4;

          ctx.strokeStyle = foreground;
          ctx.lineWidth = 0.5;
          ctx.globalAlpha = gridOpacity;

          for (let x = 0; x <= width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }
          for (let y = 0; y <= height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;

          const roundToGrid = (v: number) => Math.round(v / gridSize) * gridSize;
          const outerW = width - 2 * gridSize;
          const outerH = height - 2 * gridSize;
          drawRoundRect(
            ctx,
            gridSize,
            gridSize,
            outerW,
            outerH,
            2 * cornerRadius,
            foreground,
            strokeWidth,
            0.4,
          );

          const innerX = 2 * gridSize;
          const innerY = 2 * gridSize;
          const innerW = outerW - 2 * gridSize;
          const innerH = outerH - 2 * gridSize;
          const leftColW = roundToGrid(0.28 * innerW);
          drawRoundRect(
            ctx,
            innerX,
            innerY,
            leftColW,
            innerH,
            cornerRadius,
            foreground,
            strokeWidth,
            0.6,
          );

          const rightColX = innerX + leftColW + gridSize;
          const rightColW = innerW - leftColW - gridSize;
          drawRoundRect(
            ctx,
            rightColX,
            innerY,
            rightColW,
            innerH,
            cornerRadius,
            foreground,
            strokeWidth,
            0.6,
          );

          const cardW = roundToGrid((rightColW - 4 * gridSize) / 3);
          const pad = 2 * gridSize;
          const cardH = innerH - 2 * pad;
          const cardY = innerY + pad;
          const stride = cardW + gridSize;
          const offset = (time * speed * 25) % stride;

          ctx.save();
          ctx.beginPath();
          ctx.roundRect(
            rightColX + strokeWidth,
            innerY + strokeWidth,
            rightColW - 2 * strokeWidth,
            innerH - 2 * strokeWidth,
            cornerRadius - 1,
          );
          ctx.clip();

          const startCardX = rightColX + gridSize - offset;
          for (let i = 0; i < 5; i++) {
            drawRoundRect(
              ctx,
              startCardX + i * stride,
              cardY,
              cardW,
              cardH,
              cornerRadius - 1,
              foreground,
              strokeWidth,
              0.5,
            );
          }
          ctx.restore();
          break;
        }
      }
    };

    const loop = (now: number) => {
      if (!isRunning) return;
      if (!startTime) startTime = now;
      const elapsed = (now - startTime) / 1000;
      render(elapsed);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
    };
  }, [type, seed, foreground, background, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width,
        height,
        display: "block",
        borderRadius: 8,
      }}
    />
  );
}

/* ------------------------------------------------------------- Deck Layout */

const RESTING_POSITIONS: Record<
  string,
  { rotation: number; offsetX: number; offsetY: number }
> = {
  "1": { rotation: -8, offsetX: -306, offsetY: -10 },
  "2": { rotation: 4, offsetX: -151, offsetY: 20 },
  "3": { rotation: -2, offsetX: 0, offsetY: -41 },
  "4": { rotation: 1, offsetX: 147, offsetY: 16 },
  "5": { rotation: 5, offsetX: 310, offsetY: -19 },
};

const BOTTOM_HAND_POSITIONS: Record<
  string,
  { offsetX: number; offsetY: number; rotation: number; scale: number }
> = {
  "1": { offsetX: 49, offsetY: 48, rotation: -4, scale: 1 },
  "2": { offsetX: 31, offsetY: 49, rotation: -2, scale: 1 },
  "3": { offsetX: 0, offsetY: 51, rotation: 0, scale: 1 },
  "4": { offsetX: -10, offsetY: 53, rotation: 2, scale: 1 },
  "5": { offsetX: -33, offsetY: 57, rotation: 3, scale: 1 },
};

const COLLAPSED_CARD = {
  cardW: 228,
  cardH: 288,
  padding: 16,
  graphicW: 196,
  graphicH: 120,
  titleSize: 28,
  titleLineH: 30,
  titleMaxW: 180,
  titleH: 60,
};

const EXPANDED_CARD = {
  cardW: 360,
  cardH: 464,
  padding: 24,
  graphicW: 312,
  graphicH: 192,
  titleSize: 36,
  titleLineH: 36,
  titleMaxW: 280,
  titleH: 72,
};

const SPRING_TRANSITION = {
  type: "spring" as const,
  visualDuration: 0.45,
  bounce: 0.15,
};

const FADE_TRANSITION = {
  type: "spring" as const,
  visualDuration: 0.25,
  bounce: 0.1,
};

export function CardDeck() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [windowWidth, setWindowWidth] = useState(1080);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setHasEntered(true), 1100);
    return () => clearTimeout(timer);
  }, []);

  const { offsetMultiplier, clusterScale } = useMemo(() => {
    const clamped = Math.max(400, Math.min(1080, windowWidth));
    const factor = (clamped - 400) / 680;
    return {
      offsetMultiplier: 0.4 + 0.6 * factor,
      clusterScale: 0.8 + 0.2 * factor,
    };
  }, [windowWidth]);

  const bodyFontSize = useMemo(() => (windowWidth <= 768 ? 15 : 16), [windowWidth]);

  const handConfig = useMemo(
    () => ({
      offsetX: 0,
      offsetY: 184,
      spacing: 70,
    }),
    [],
  );

  const handleCardClick = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    playCardClick();
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-card-item="true"]')) {
        return;
      }
      if (target?.closest?.(".about-header a, .about-header button")) {
        return;
      }
      playCardClick();
      setSelectedId(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        playCardClick();
        setSelectedId(null);
      }
    };

    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedId]);

  return (
    <div
      className="relative w-full flex items-center justify-center select-none"
      style={{
        minHeight: 640,
        paddingTop: "1rem",
        paddingBottom: "4rem",
      }}
    >
      <motion.div
        className="relative"
        style={{
          width: 900,
          height: 560,
        }}
        initial={false}
        animate={{
          scale: clusterScale,
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.35,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {PLAYGROUND_CARDS.map((card, idx) => {
          const isSelected = selectedId === card.id;
          const isAnySelected = selectedId !== null;
          const dim = isSelected ? EXPANDED_CARD : COLLAPSED_CARD;

          const restPos = RESTING_POSITIONS[card.id] || { rotation: 0, offsetX: 0, offsetY: 0 };
          const handPos = BOTTOM_HAND_POSITIONS[card.id] || {
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
            scale: 1,
          };

          let targetX = 0;
          let targetY = 0;
          let targetRotate = 0;
          let targetScale = 1;
          let zIndex = idx + 1;

          if (isSelected) {
            targetX = 0;
            targetY = -40;
            targetRotate = 0;
            targetScale = 1;
            zIndex = 50;
          } else if (!isAnySelected) {
            targetX = restPos.offsetX * offsetMultiplier;
            targetY = restPos.offsetY;
            targetRotate = restPos.rotation;
            targetScale = 1;
            zIndex = idx + 1;
          } else {
            const totalHandWidth = (PLAYGROUND_CARDS.length - 1) * handConfig.spacing;
            targetX =
              handConfig.offsetX + idx * handConfig.spacing - totalHandWidth / 2 + handPos.offsetX;
            targetY = handConfig.offsetY + handPos.offsetY;
            targetRotate = handPos.rotation;
            targetScale = 0.7 * handPos.scale;
            zIndex = idx + 1;
          }

          const titleH = dim.titleLineH * card.titleLines;
          const titleTop = isSelected
            ? dim.padding + dim.graphicH + 16
            : dim.cardH - dim.padding - titleH;

          const staggerDelay = hasEntered ? 0 : 0.025 * idx;

          return (
            <motion.div
              key={card.id}
              data-card-item="true"
              onClick={(e) => handleCardClick(card.id, e)}
              className="absolute cursor-pointer origin-center"
              style={{
                left: "50%",
                top: "50%",
                zIndex,
              }}
              initial={{
                x: targetX - dim.cardW / 2 + (2 - idx) * 14,
                y: targetY - dim.cardH / 2 + 16,
                scale: targetScale,
                rotate: targetRotate * 0.7,
              }}
              animate={{
                x: targetX - dim.cardW / 2,
                y: targetY - dim.cardH / 2,
                scale: targetScale,
                rotate: targetRotate,
              }}
              whileHover={
                isAnySelected
                  ? undefined
                  : {
                      scale: 1.03 * targetScale,
                      y: targetY - dim.cardH / 2 - 8,
                    }
              }
              transition={{
                ...SPRING_TRANSITION,
                delay: staggerDelay,
                x: { ...SPRING_TRANSITION, delay: staggerDelay },
                y: { ...SPRING_TRANSITION, delay: staggerDelay },
              }}
            >
              <motion.div
                className="relative overflow-hidden"
                style={{
                  backgroundColor: card.background,
                  borderRadius: 16,
                  border:
                    card.id === "5"
                      ? "1px solid rgba(255, 255, 255, 0.12)"
                      : "1px solid rgba(0, 0, 0, 0.08)",
                  boxShadow: isSelected
                    ? "0 28px 60px -15px rgba(0,0,0,0.32), 0 8px 20px -6px rgba(0,0,0,0.16)"
                    : "0 12px 28px -8px rgba(0,0,0,0.16), 0 2px 8px -2px rgba(0,0,0,0.06)",
                }}
                initial={false}
                animate={{
                  width: dim.cardW,
                  height: dim.cardH,
                }}
                transition={SPRING_TRANSITION}
              >
                {/* Top Graphic Canvas */}
                <motion.div
                  className="absolute overflow-hidden"
                  initial={false}
                  animate={{
                    left: dim.padding,
                    top: dim.padding,
                    width: dim.graphicW,
                    height: dim.graphicH,
                  }}
                  transition={SPRING_TRANSITION}
                >
                  <motion.div
                    style={{
                      width: 312,
                      height: 192,
                      transformOrigin: "top left",
                    }}
                    initial={false}
                    animate={{
                      scale: dim.graphicW / 312,
                    }}
                    transition={SPRING_TRANSITION}
                  >
                    <CardGraphicCanvas
                      type={card.graphicType}
                      seed={card.seed}
                      foreground={card.foreground}
                      background={card.background}
                      width={312}
                      height={192}
                    />
                  </motion.div>
                </motion.div>

                {/* Card Title */}
                <motion.h2
                  className="absolute"
                  style={{
                    color: card.foreground,
                    whiteSpace: "pre-line",
                    fontFamily: '"IBM Plex Sans", "Inter", system-ui, sans-serif',
                    fontWeight: 500,
                    letterSpacing: "-0.03em",
                    fontSize: dim.titleSize,
                    lineHeight: `${dim.titleLineH}px`,
                    transition:
                      "font-size 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), line-height 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                  initial={false}
                  animate={{
                    top: titleTop,
                    left: dim.padding,
                  }}
                  transition={SPRING_TRANSITION}
                >
                  {card.title}
                </motion.h2>

                {/* Description (visible in expanded focus view) */}
                <motion.div
                  className="absolute"
                  style={{
                    left: EXPANDED_CARD.padding,
                    top:
                      EXPANDED_CARD.padding +
                      EXPANDED_CARD.graphicH +
                      16 +
                      EXPANDED_CARD.titleLineH * card.titleLines +
                      12,
                    width: EXPANDED_CARD.cardW - 2 * EXPANDED_CARD.padding,
                  }}
                  initial={false}
                  animate={{
                    opacity: isSelected ? 1 : 0,
                    filter: isSelected ? "blur(0px)" : "blur(4px)",
                    pointerEvents: isSelected ? "auto" : "none",
                  }}
                  transition={FADE_TRANSITION}
                >
                  <p
                    style={{
                      margin: 0,
                      color: card.bodyColor,
                      fontSize: bodyFontSize,
                      lineHeight: "24px",
                      fontFamily:
                        '"New York", "Iowan Old Style", "Palatino Linotype", Palatino, serif',
                    }}
                  >
                    {card.description}
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
