import { useCallback, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface CardSwatch {
  word: string;
  bg: string;
  fg: string;
}

const CARD_SWATCHES: CardSwatch[] = [
  { word: "DOTe", bg: "#FF3B30", fg: "#FFFFFF" },
  { word: "Objects", bg: "#FF9F0A", fg: "#0D0E11" },
  { word: "Systems", bg: "#34C759", fg: "#0D0E11" },
  { word: "wegrewup", bg: "#0A84FF", fg: "#FFFFFF" },
  { word: "Quiet", bg: "#BF5AF2", fg: "#FFFFFF" },
  { word: "Craft", bg: "#FFD60A", fg: "#0D0E11" },
  { word: "Tactile", bg: "#FF2D55", fg: "#FFFFFF" },
  { word: "Native", bg: "#32ADE6", fg: "#0D0E11" },
  { word: "Shaders", bg: "#5E5CE6", fg: "#FFFFFF" },
  { word: "Local", bg: "#30D158", fg: "#0D0E11" },
  { word: "Motion", bg: "#FF6B35", fg: "#FFFFFF" },
  { word: "Private", bg: "#64D2FF", fg: "#0D0E11" },
];

const CARD_WIDTH = 140;
const CARD_HEIGHT = 170;
const SPAWN_DISTANCE_PX = 52;
const FADE_IN_MS = 140;
const HOLD_FULL_MS = 280;
const CARD_LIFETIME_MS = 1650;
const MAX_CARDS = 26;

interface TrailCard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bornAt: number;
  swatch: CardSwatch;
}

interface HomeHeroProps {
  isCompact: boolean;
  onScrollDown: () => void;
}

export function HomeHero({ isCompact, onScrollDown }: HomeHeroProps) {
  const isReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cardsRef = useRef<TrailCard[]>([]);
  const swatchCursorRef = useRef<number>(0);
  const targetPosRef = useRef<{ x: number; y: number } | null>(null);
  const lerpPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSpawnPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastMoveTimeRef = useRef<number>(0);
  const prevFrameTimeRef = useRef<number>(0);
  const rafIdRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 1280,
    h: 800,
    dpr: 1,
  });

  const syncCanvasSize = useCallback(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const rect = section.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    sizeRef.current = { w, h, dpr };
    const targetPxW = Math.round(w * dpr);
    const targetPxH = Math.round(h * dpr);
    if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
      canvas.width = targetPxW;
      canvas.height = targetPxH;
    }
  }, []);

  const spawnCard = useCallback(
    (x: number, y: number, vx: number, vy: number, now: number) => {
      const idx = swatchCursorRef.current % CARD_SWATCHES.length;
      swatchCursorRef.current += 1;
      const swatch = CARD_SWATCHES[idx];
      cardsRef.current.push({ x, y, vx, vy, bornAt: now, swatch });
      if (cardsRef.current.length > MAX_CARDS) {
        cardsRef.current.shift();
      }
      lastSpawnPosRef.current = { x, y };
    },
    [],
  );

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafIdRef.current = 0;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafIdRef.current = 0;
      return;
    }

    const now = performance.now();
    const dt = prevFrameTimeRef.current
      ? Math.min(48, Math.max(1, now - prevFrameTimeRef.current))
      : 16.67;
    prevFrameTimeRef.current = now;
    const dtSec = dt / 1000;
    const { w, h, dpr } = sizeRef.current;

    // Frame-rate-independent exponential pointer smoothing
    const target = targetPosRef.current;
    if (target) {
      const prevLerp = lerpPosRef.current ?? { ...target };
      const followRate = 1 - Math.exp(-16 * dtSec);
      const nextX = prevLerp.x + (target.x - prevLerp.x) * followRate;
      const nextY = prevLerp.y + (target.y - prevLerp.y) * followRate;
      const stepVx = (nextX - prevLerp.x) / Math.max(0.008, dtSec);
      const stepVy = (nextY - prevLerp.y) / Math.max(0.008, dtSec);
      lerpPosRef.current = { x: nextX, y: nextY };

      // Clamp inherited velocity so cards glide gently with the cursor path
      const glideScale = 0.085;
      const clampedVx = Math.max(-220, Math.min(220, stepVx * glideScale));
      const clampedVy = Math.max(-220, Math.min(220, stepVy * glideScale));

      const lastSpawn = lastSpawnPosRef.current;
      if (!lastSpawn) {
        spawnCard(nextX, nextY, clampedVx, clampedVy, now);
      } else {
        const dx = nextX - lastSpawn.x;
        const dy = nextY - lastSpawn.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= SPAWN_DISTANCE_PX) {
          const steps = Math.min(4, Math.floor(dist / SPAWN_DISTANCE_PX));
          for (let s = 1; s <= steps; s++) {
            const frac = (s * SPAWN_DISTANCE_PX) / dist;
            spawnCard(
              lastSpawn.x + dx * frac,
              lastSpawn.y + dy * frac,
              clampedVx,
              clampedVy,
              now,
            );
          }
        }
      }
    }

    // Advect cards gently along damped momentum and prune expired ones
    const glideDecay = Math.exp(-7.5 * dtSec);
    const alive: TrailCard[] = [];
    for (const card of cardsRef.current) {
      const age = now - card.bornAt;
      if (age >= CARD_LIFETIME_MS) continue;
      card.x += card.vx * dtSec;
      card.y += card.vy * dtSec;
      card.vx *= glideDecay;
      card.vy *= glideDecay;
      alive.push(card);
    }
    cardsRef.current = alive;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '500 20px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';

    const baseW = isCompact ? 112 : CARD_WIDTH;
    const baseH = isCompact ? 136 : CARD_HEIGHT;

    for (const card of cardsRef.current) {
      const age = now - card.bornAt;

      let alpha = 1;
      if (age < FADE_IN_MS) {
        alpha = age / FADE_IN_MS;
      } else if (age > HOLD_FULL_MS) {
        const fadeT = (age - HOLD_FULL_MS) / (CARD_LIFETIME_MS - HOLD_FULL_MS);
        alpha = Math.max(0, 1 - Math.pow(fadeT, 1.45));
      }
      if (alpha <= 0.008) continue;

      const enterT = Math.min(1, age / FADE_IN_MS);
      const settleScale = 0.94 + 0.06 * (1 - Math.pow(1 - enterT, 3));
      const drawW = baseW * settleScale;
      const drawH = baseH * settleScale;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(card.x, card.y);

      ctx.fillStyle = card.swatch.bg;
      ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);

      ctx.fillStyle = card.swatch.fg;
      ctx.fillText(card.swatch.word, 0, 0);
      ctx.restore();
    }

    ctx.restore();

    const targetSettled =
      !target ||
      !lerpPosRef.current ||
      Math.hypot(target.x - lerpPosRef.current.x, target.y - lerpPosRef.current.y) < 0.4;
    const pointerIdle = now - lastMoveTimeRef.current > 350;

    if (cardsRef.current.length > 0 || !targetSettled || !pointerIdle) {
      rafIdRef.current = window.requestAnimationFrame(drawFrame);
    } else {
      prevFrameTimeRef.current = 0;
      rafIdRef.current = 0;
    }
  }, [isCompact, spawnCard]);

  const ensureLoopRunning = useCallback(() => {
    if (!rafIdRef.current) {
      prevFrameTimeRef.current = performance.now();
      rafIdRef.current = window.requestAnimationFrame(drawFrame);
    }
  }, [drawFrame]);

  useEffect(() => {
    syncCanvasSize();
    const section = sectionRef.current;
    if (!section) return;

    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(section);

    return () => {
      ro.disconnect();
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
  }, [syncCanvasSize]);

  const handlePointerInput = useCallback(
    (clientX: number, clientY: number, forceSpawn = false) => {
      if (isReduced) return;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const now = performance.now();
      const wasLongIdle = now - lastMoveTimeRef.current > 900;
      lastMoveTimeRef.current = now;
      targetPosRef.current = { x, y };

      if (!lerpPosRef.current || wasLongIdle || forceSpawn) {
        lerpPosRef.current = { x, y };
        if (forceSpawn || !lastSpawnPosRef.current || wasLongIdle) {
          spawnCard(x, y, 0, 0, now);
        }
      }

      ensureLoopRunning();
    },
    [ensureLoopRunning, isReduced, spawnCard],
  );

  return (
    <section
      ref={sectionRef}
      className={`vw-hero${isCompact ? " is-compact" : ""}`}
      aria-label="wegrewup introduction"
      onPointerMove={(e) => handlePointerInput(e.clientX, e.clientY)}
      onPointerDown={(e) => handlePointerInput(e.clientX, e.clientY, true)}
      onPointerLeave={() => {
        targetPosRef.current = null;
        lerpPosRef.current = null;
        lastSpawnPosRef.current = null;
      }}
    >
      <canvas
        ref={canvasRef}
        className="zy-hero-canvas"
        aria-hidden="true"
      />

      <div className="vw-hero-inner">
        <motion.h1
          className="vw-hero-title"
          initial={isReduced ? false : { opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.72, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          Software you don’t <span className="font-serif-italic">outgrow</span>.
        </motion.h1>
      </div>

      {!isCompact ? (
        <button
          type="button"
          className="vw-hero-scroll-text"
          onClick={onScrollDown}
        >
          Scroll to explore
        </button>
      ) : null}
    </section>
  );
}
