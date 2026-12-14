import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface ScrollMorphLoaderProps {
  enabled?: boolean;
}

interface PillWaveSpec {
  freq: number;
  phase: number;
  minW: number;
  maxW: number;
  orbFreq: number;
  orbPhase: number;
  orbSpan: number;
}

const PILL_SPECS: readonly PillWaveSpec[] = [
  { freq: 1.0, phase: 0.45, minW: 8, maxW: 36, orbFreq: 0.9, orbPhase: 0.2, orbSpan: 8 },
  { freq: 1.18, phase: 1.9, minW: 8, maxW: 38, orbFreq: 1.05, orbPhase: 2.1, orbSpan: 9 },
  { freq: 1.0, phase: 3.55, minW: 7, maxW: 38, orbFreq: 1.25, orbPhase: 0.85, orbSpan: 8 },
  { freq: 1.12, phase: 5.05, minW: 9, maxW: 35, orbFreq: 0.95, orbPhase: 3.4, orbSpan: 7 },
  { freq: 0.92, phase: 1.15, minW: 11, maxW: 38, orbFreq: 1.1, orbPhase: 4.5, orbSpan: 8 },
];

const SCROLL_TO_PHASE = 0.0125;
const DAMPING_RATE = 7.2; // Smooth ~500ms inertia deceleration when scroll stops
const HIDE_AFTER_SETTLE_MS = 520;

export function ScrollMorphLoader({ enabled = true }: ScrollMorphLoaderProps) {
  const isReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [direction, setDirection] = useState<"down" | "up">("down");

  const pillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const orbRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const targetPhaseRef = useRef(0);
  const currentPhaseRef = useRef(0);
  const lastYRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const applyPhase = (phase: number) => {
      PILL_SPECS.forEach((spec, idx) => {
        const pill = pillRefs.current[idx];
        const orb = orbRefs.current[idx];
        if (!pill) return;

        const raw = 0.5 + 0.5 * Math.sin(phase * spec.freq + spec.phase);
        const eased = raw * raw * (3 - 2 * raw);
        const width = spec.minW + (spec.maxW - spec.minW) * eased;
        const gradX = 50 + 48 * Math.cos(phase * spec.orbFreq + spec.phase);

        pill.style.width = `${width.toFixed(2)}px`;
        pill.style.backgroundPosition = `${gradX.toFixed(1)}% 50%`;

        if (orb) {
          const orbX = spec.orbSpan * eased * Math.sin(phase * spec.orbFreq + spec.orbPhase);
          const orbScale = 0.92 + 0.24 * (1 - eased);
          orb.style.transform = `translate(calc(-50% + ${orbX.toFixed(2)}px), -50%) scale(${orbScale.toFixed(3)})`;
        }
      });
    };

    applyPhase(currentPhaseRef.current);

    if (!enabled || typeof window === "undefined") {
      setVisible(false);
      return;
    }

    lastYRef.current = window.scrollY;

    const scheduleHideAfterSettle = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        hideTimerRef.current = null;
      }, HIDE_AFTER_SETTLE_MS);
    };

    const stopLoop = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameTimeRef.current = null;
    };

    const tick = (now: number) => {
      const prevTime = lastFrameTimeRef.current ?? now;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      lastFrameTimeRef.current = now;

      const diff = targetPhaseRef.current - currentPhaseRef.current;
      if (Math.abs(diff) < 0.0008) {
        currentPhaseRef.current = targetPhaseRef.current;
        applyPhase(currentPhaseRef.current);
        stopLoop();
        scheduleHideAfterSettle();
        return;
      }

      const alpha = 1 - Math.exp(-DAMPING_RATE * dt);
      currentPhaseRef.current += diff * alpha;
      applyPhase(currentPhaseRef.current);

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (isReduced) {
        currentPhaseRef.current = targetPhaseRef.current;
        applyPhase(currentPhaseRef.current);
        scheduleHideAfterSettle();
        return;
      }
      if (rafRef.current === null) {
        lastFrameTimeRef.current = null;
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const handleScroll = () => {
      const nextY = window.scrollY;
      const deltaY = nextY - lastYRef.current;
      lastYRef.current = nextY;

      if (Math.abs(deltaY) < 0.5) return;

      setDirection(deltaY >= 0 ? "down" : "up");
      setVisible(true);
      targetPhaseRef.current += deltaY * SCROLL_TO_PHASE;
      startLoop();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      stopLoop();
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [enabled, isReduced]);

  return (
    <div
      className={`scroll-morph-loader${visible && enabled ? " is-active" : ""}${isReduced ? " is-reduced" : ""}`}
      data-direction={direction}
      aria-hidden="true"
    >
      <div className="scroll-morph-stack">
        {PILL_SPECS.map((_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              pillRefs.current[idx] = el;
            }}
            className={`scroll-morph-pill is-row-${idx}`}
          >
            <span
              ref={(el) => {
                orbRefs.current[idx] = el;
              }}
              className="scroll-morph-orb"
            />
          </span>
        ))}
      </div>
    </div>
  );
}
