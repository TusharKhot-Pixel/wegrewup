import { useCallback, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface CardSwatch {
  word: string;
  bg: string;
  fg: string;
}

const CARD_SWATCHES: CardSwatch[] = [
  { word: "DOTe", bg: "#FF3B30", fg: "#FFFFFF" },
  { word: "NTO", bg: "#FF9F0A", fg: "#0D0E11" },
  { word: "GUTe", bg: "#34C759", fg: "#0D0E11" },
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

const CARD_WIDTH = 142;
const CARD_HEIGHT = 172;
const SPAWN_DISTANCE_PX = 104;
const CARD_LIFETIME_MS = 1600;
const HOLD_FULL_MS = 280;
const MAX_CARDS = 18;

interface TrailCard {
  x: number;
  y: number;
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

  const spawnCard = useCallback((x: number, y: number, now: number) => {
    const idx = swatchCursorRef.current % CARD_SWATCHES.length;
    swatchCursorRef.current += 1;
    const swatch = CARD_SWATCHES[idx];
    cardsRef.current.push({ x, y, bornAt: now, swatch });
    if (cardsRef.current.length > MAX_CARDS) {
      cardsRef.current.shift();
    }
    lastSpawnPosRef.current = { x, y };
  }, []);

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
    const { w, h, dpr } = sizeRef.current;

    // Interpolate pointer movement cleanly so fast sweeps still lay a smooth trail
    const target = targetPosRef.current;
    if (target) {
      if (!lerpPosRef.current) {
        lerpPosRef.current = { ...target };
      } else {
        lerpPosRef.current.x += (target.x - lerpPosRef.current.x) * 0.36;
        lerpPosRef.current.y += (target.y - lerpPosRef.current.y) * 0.36;
      }

      const lastSpawn = lastSpawnPosRef.current;
      if (!lastSpawn) {
        spawnCard(lerpPosRef.current.x, lerpPosRef.current.y, now);
      } else {
        const dx = lerpPosRef.current.x - lastSpawn.x;
        const dy = lerpPosRef.current.y - lastSpawn.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= SPAWN_DISTANCE_PX) {
          const steps = Math.min(3, Math.floor(dist / SPAWN_DISTANCE_PX));
          for (let s = 1; s <= steps; s++) {
            const frac = (s * SPAWN_DISTANCE_PX) / dist;
            spawnCard(lastSpawn.x + dx * frac, lastSpawn.y + dy * frac, now);
          }
        }
      }
    }

    // Expire old cards
    cardsRef.current = cardsRef.current.filter(
      (card) => now - card.bornAt < CARD_LIFETIME_MS,
    );

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '500 21px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';

    for (const card of cardsRef.current) {
      const age = now - card.bornAt;
      const alpha =
        age <= HOLD_FULL_MS
          ? 1
          : Math.max(
              0,
              1 - Math.pow((age - HOLD_FULL_MS) / (CARD_LIFETIME_MS - HOLD_FULL_MS), 1.35),
            );
      if (alpha <= 0.01) continue;

      const cardW = isCompact ? 112 : CARD_WIDTH;
      const cardH = isCompact ? 136 : CARD_HEIGHT;
      const left = Math.round(card.x - cardW / 2);
      const top = Math.round(card.y - cardH / 2);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = card.swatch.bg;
      ctx.fillRect(left, top, cardW, cardH);

      ctx.fillStyle = card.swatch.fg;
      ctx.fillText(card.swatch.word, Math.round(card.x), Math.round(card.y));
    }

    ctx.restore();

    const pointerIdle = now - lastMoveTimeRef.current > 240;
    if (cardsRef.current.length > 0 || !pointerIdle) {
      rafIdRef.current = window.requestAnimationFrame(drawFrame);
    } else {
      targetPosRef.current = null;
      lerpPosRef.current = null;
      lastSpawnPosRef.current = null;
      rafIdRef.current = 0;
    }
  }, [isCompact, spawnCard]);

  const ensureLoopRunning = useCallback(() => {
    if (!rafIdRef.current) {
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
      const isFreshTrail = now - lastMoveTimeRef.current > 700 || forceSpawn;
      lastMoveTimeRef.current = now;
      targetPosRef.current = { x, y };

      if (isFreshTrail) {
        lerpPosRef.current = { x, y };
        spawnCard(x, y, now);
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
