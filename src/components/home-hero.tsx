import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface HomeHeroProps {
  isCompact: boolean;
  prismNode: ReactNode;
  onScrollDown: () => void;
}

export function HomeHero({
  isCompact,
  prismNode,
  onScrollDown,
}: HomeHeroProps) {
  const isReduced = useReducedMotion();

  return (
    <section
      className={`vw-hero${isCompact ? " is-compact" : ""}`}
      aria-label="wegrewup introduction"
    >
      <div className="vw-hero-bg" aria-hidden="true">
        <img
          src={isCompact ? "/mobile-hero-bg.jpg" : "/home-wallpaper-desktop.jpg"}
          alt=""
          className="vw-hero-bg-img"
          decoding="sync"
          fetchPriority="high"
        />
        {prismNode}
        <span className="vw-hero-scrim" />
      </div>

      <div className="vw-hero-inner">
        <motion.h1
          className="vw-hero-title"
          initial={isReduced ? false : { opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.72, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          Software you don’t <span className="font-serif-italic">outgrow</span>.
        </motion.h1>
      </div>

      <button
        type="button"
        className="vw-hero-scroll"
        onClick={onScrollDown}
        aria-label="Scroll to apps"
      >
        <svg
          className="vw-hero-dots"
          width="28"
          height="50"
          viewBox="0 0 28 50"
          fill="currentColor"
          aria-hidden="true"
        >
          {/* Animated pixel-drop matrix arrow trail above the scroll tile */}
          <circle className="dm-dot dm-r0" cx="14" cy="4" r="1.4" />
          <circle className="dm-dot dm-r1" cx="14" cy="11" r="1.4" />
          <circle className="dm-dot dm-r2" cx="8" cy="18" r="1.4" />
          <circle className="dm-dot dm-r2" cx="14" cy="18" r="1.4" />
          <circle className="dm-dot dm-r2" cx="20" cy="18" r="1.4" />
          <circle className="dm-dot dm-r3" cx="4" cy="25" r="1.4" />
          <circle className="dm-dot dm-r3" cx="14" cy="25" r="1.4" />
          <circle className="dm-dot dm-r3" cx="24" cy="25" r="1.4" />
          <circle className="dm-dot dm-r4" cx="14" cy="32" r="1.4" />
          <circle className="dm-dot dm-r5" cx="14" cy="39" r="1.4" />
        </svg>

        <span className="vw-hero-tile" aria-hidden="true">
          <svg
            className="vw-hero-arrow"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
        </span>
      </button>
    </section>
  );
}
