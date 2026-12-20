import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface DotaReelItem {
  id: string;
  label: string;
  src: string;
}

const DOTE_REELS: DotaReelItem[] = [
  { id: "intro", label: "Overview", src: "/demos/dote/intro.mp4" },
  { id: "search", label: "Search", src: "/demos/dote/search-home.mp4" },
  { id: "insights", label: "Storage", src: "/demos/dote/insights.mp4" },
  { id: "vault", label: "Vault", src: "/demos/dote/secure-vault.mp4" },
];

const UPCOMING_SLOTS = [
  { num: "02", bg: "/pills/nto.jpg", tint: "rgba(96, 128, 178, 0.22)" },
  { num: "03", bg: "/playground/exploded-hardware.jpg", tint: "rgba(148, 134, 118, 0.2)" },
  { num: "04", bg: "/showcase/wegrewup-desk.jpg", tint: "rgba(116, 124, 136, 0.22)" },
];

interface HomeAppsShowcaseProps {
  variant: "desktop" | "compact";
  onOpenApp: (slug: string) => void;
  onOpenApps?: () => void;
}

export function HomeAppsShowcase({
  variant,
  onOpenApp,
  onOpenApps,
}: HomeAppsShowcaseProps) {
  const isReduced = useReducedMotion();
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const activeReel = DOTE_REELS[activeReelIdx] ?? DOTE_REELS[0];

  const sectionReveal = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.08 as const },
        transition: { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      id={variant === "desktop" ? "prodSection" : undefined}
      className={`mapps-section${variant === "compact" ? " is-compact" : ""}`}
      aria-label="Apps we build"
    >
      <div className="mapps-container">
        <motion.header className="mapps-header" {...sectionReveal}>
          <div className="mapps-header-copy">
            <span className="mapps-kicker">01 · SELECTED WORK</span>
            <h2 className="mapps-title">Apps we build</h2>
          </div>

          {onOpenApps ? (
            <button
              type="button"
              className="mapps-all-btn"
              onClick={onOpenApps}
            >
              <span>All apps</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </motion.header>

        {/* Flagship DOTe Spotlight Card */}
        <motion.article
          className="mapps-feature"
          {...sectionReveal}
        >
          <div className="mapps-feature-left">
            <div className="mapps-app-top">
              <img
                src="/icons/dote-icon.svg"
                alt="DOTe app icon"
                className="mapps-app-icon"
              />
              <span className="mapps-status-pill">
                <span className="mapps-status-dot" aria-hidden="true" />
                IN DEVELOPMENT
              </span>
            </div>

            <div className="mapps-app-copy">
              <h3 className="mapps-app-name">DOTe</h3>
              <p className="mapps-app-tagline">
                A file manager with the soul of a dot-matrix display. Local storage,
                network shares, and cloud drives inside one calm, monochrome interface.
              </p>
            </div>

            <div
              className="mapps-reel-tabs"
              role="tablist"
              aria-label="DOTe interface preview modes"
            >
              {DOTE_REELS.map((reel, idx) => (
                <button
                  key={reel.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeReelIdx}
                  className={`mapps-reel-tab${idx === activeReelIdx ? " is-active" : ""}`}
                  onClick={() => setActiveReelIdx(idx)}
                >
                  {reel.label}
                </button>
              ))}
            </div>

            <div className="mapps-feature-actions">
              <button
                type="button"
                className="mapps-primary-cta"
                onClick={() => onOpenApp("dote")}
              >
                <span>Explore DOTe</span>
                <span aria-hidden="true">↗</span>
              </button>
              <span className="mapps-platform-note">Android · Kotlin · Room</span>
            </div>
          </div>

          <div
            className="mapps-feature-stage"
            onClick={() => onOpenApp("dote")}
            role="button"
            tabIndex={0}
            aria-label="Open DOTe project details"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenApp("dote");
              }
            }}
          >
            <div className="mapps-device-shell">
              <div className="mapps-device-notch" aria-hidden="true" />
              <div className="mapps-device-screen">
                <video
                  key={activeReel.id}
                  src={activeReel.src}
                  poster="/pills/dote.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              </div>
            </div>
          </div>
        </motion.article>

        {/* Locked Upcoming Releases Strip */}
        <motion.div className="mapps-soon-grid" {...sectionReveal}>
          {UPCOMING_SLOTS.map((slot) => (
            <div
              key={slot.num}
              className="mapps-soon-card"
              aria-disabled="true"
            >
              <div
                className="mapps-soon-blur"
                aria-hidden="true"
                style={{ backgroundColor: slot.tint }}
              >
                <img src={slot.bg} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="mapps-soon-scrim" aria-hidden="true" />

              <div className="mapps-soon-top">
                <span className="mapps-soon-num">{slot.num}</span>
                <span className="mapps-soon-pill">Coming soon</span>
              </div>

              <div className="mapps-soon-bottom">
                <h4 className="mapps-soon-title">Coming soon</h4>
                <p className="mapps-soon-sub">Details locked until release.</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
