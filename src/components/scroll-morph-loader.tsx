import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface ScrollMorphLoaderProps {
  enabled?: boolean;
}

const ROW_COUNT = 5;

export function ScrollMorphLoader({ enabled = true }: ScrollMorphLoaderProps) {
  const isReduced = useReducedMotion();
  const [scrolling, setScrolling] = useState(false);
  const [direction, setDirection] = useState<"down" | "up">("down");
  const lastYRef = useRef<number>(0);
  const hideTimerRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      setScrolling(false);
      return;
    }

    lastYRef.current = window.scrollY;
    initializedRef.current = true;

    const triggerScrollPulse = (nextY: number) => {
      const delta = nextY - lastYRef.current;
      if (Math.abs(delta) < 1.5) return;

      setDirection(delta >= 0 ? "down" : "up");
      lastYRef.current = nextY;
      setScrolling(true);

      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setScrolling(false);
        hideTimerRef.current = null;
      }, 880);
    };

    const handleScroll = () => {
      if (!initializedRef.current) return;
      triggerScrollPulse(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [enabled]);

  return (
    <div
      className={`scroll-morph-loader${scrolling && enabled ? " is-active" : ""}${isReduced ? " is-reduced" : ""}`}
      data-direction={direction}
      aria-hidden="true"
    >
      <div className="scroll-morph-stack">
        {Array.from({ length: ROW_COUNT }, (_, idx) => (
          <span key={idx} className={`scroll-morph-pill is-row-${idx}`}>
            <span className="scroll-morph-orb" />
          </span>
        ))}
      </div>
    </div>
  );
}
