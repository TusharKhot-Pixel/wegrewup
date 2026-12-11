import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CardDeck } from "./card-deck";
import { getProjectCrtConfig, RetroTv } from "./retro-tv";
import { EXPERIMENTS } from "../content/about";
import { NextPageBanner } from "./next-page-banner";

/* 1. Left Top: Editorial Craft Reel Tile */
function StudioReelTile() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="pg-gallery-item">
      <button
        type="button"
        className="pg-media-tile pg-media-reel"
        onClick={togglePlay}
        aria-label={playing ? "Pause studio reel" : "Play studio reel"}
        data-cursor={playing ? "Pause" : "Play"}
      >
        <video
          ref={videoRef}
          src="/team-studio.mp4"
          poster="/playground/studio-craft.jpg"
          loop
          muted
          playsInline
          preload="metadata"
          className="pg-media-cover"
        />
        <span className="pg-reel-pill pg-reel-left">{playing ? "PAUSE" : "PLAY"}</span>
        <span className="pg-reel-pill pg-reel-right">0:08</span>
      </button>
      <span className="pg-tile-label">Built different</span>
    </div>
  );
}

/* 2. Left Mid-Left: Crisp CRT Phosphor Unit Tile */
function PhosphorTile() {
  const slugs = ["dote", "nto", "gute", "wegrewup"] as const;
  const [idx, setIdx] = useState(0);
  const slug = slugs[idx];

  return (
    <div className="pg-gallery-item">
      <button
        type="button"
        className="pg-media-tile pg-media-square pg-media-crt"
        onClick={() => setIdx((i) => (i + 1) % slugs.length)}
        aria-label={`Cycle phosphor display (${slug})`}
        data-cursor="Cycle"
      >
        <RetroTv
          mode="scan"
          bezel="compact"
          revealKey={slug}
          config={getProjectCrtConfig(slug, { revealMs: 420 })}
          label={slug}
        />
      </button>
      <span className="pg-tile-label">Dot matrix</span>
    </div>
  );
}

/* 3. Left Mid-Right: Clean Daylight Architectural Frame */
function StudioPhotoTile() {
  return (
    <div className="pg-gallery-item">
      <div className="pg-media-tile pg-media-square pg-media-pure">
        <img
          src="/pills/wegrewup.jpg"
          alt="Minimalist architectural studio daylight geometry"
          className="pg-media-cover"
          decoding="async"
        />
      </div>
      <span className="pg-tile-label">Looks good</span>
    </div>
  );
}

/* 4. Left Bottom: Exploded Hardware Architecture Tile */
function ArchitectureTile() {
  return (
    <div className="pg-gallery-item">
      <div className="pg-media-tile pg-media-tall-sq pg-media-pure">
        <img
          src="/playground/exploded-hardware.jpg"
          alt="Exploded modular aluminum and translucent hardware study"
          className="pg-media-cover"
          decoding="async"
        />
      </div>
      <span className="pg-tile-label">Lasts for years</span>
    </div>
  );
}

/* 5. Right Top-Left: Clean Folder Silhouette Specs Trigger */
function SpecsFolderTile({ onOpen }: { onOpen: () => void }) {
  const dots: Array<[number, number]> = [
    [12, 4], [12, 7.5], [12, 11], [12, 14.5], [12, 18],
    [5, 11], [8.5, 11], [15.5, 11], [19, 11],
    [8.5, 7.5], [15.5, 14.5], [15.5, 7.5], [8.5, 14.5],
  ];

  return (
    <div className="pg-gallery-item pg-folder-item">
      <button
        type="button"
        className="pg-folder-btn"
        onClick={onOpen}
        aria-label="Open Playground specifications"
        data-cursor="Specs"
      >
        <span className="pg-folder-tab" aria-hidden="true" />
        <span className="pg-folder-body">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {dots.map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="1.25" />
            ))}
          </svg>
        </span>
      </button>
      <span className="pg-tile-label">Specs</span>
    </div>
  );
}

/* 6. Right Top-Right: Sleek Minimalist Phone UI Frame */
function PhoneUiTile() {
  const [levels, setLevels] = useState([54, 42, 68, 52, 64, 48]);
  const [activeMode, setActiveMode] = useState(0);

  return (
    <div className="pg-gallery-item">
      <div className="pg-phone-frame" role="group" aria-label="Interactive Studio UI phone preview">
        <div className="pg-phone-screen">
          <div className="pg-phone-top">
            <span className="pg-phone-brand">Studio EQ</span>
            <span className="pg-phone-cam" aria-hidden="true" />
          </div>

          <div className="pg-phone-curve" aria-hidden="true">
            <svg viewBox="0 0 100 32" width="100%" height="26" fill="none">
              <path
                d="M 2 22 C 20 8, 36 26, 54 12 C 70 4, 84 18, 98 14"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="1.25"
                strokeDasharray="2 2"
              />
              <circle cx="54" cy="12" r="2.2" fill="#d71921" />
            </svg>
          </div>

          <div className="pg-phone-eq">
            {levels.map((val, idx) => (
              <button
                key={idx}
                type="button"
                className="pg-phone-slider-col"
                onClick={() =>
                  setLevels((prev) =>
                    prev.map((v, i) => (i === idx ? ((v + 16) > 86 ? 24 : v + 16) : v)),
                  )
                }
                aria-label={`Adjust studio UI channel ${idx + 1}`}
              >
                <span className="pg-phone-track">
                  <span
                    className={`pg-phone-knob${idx === 2 ? " is-accent" : ""}`}
                    style={{ bottom: `${val}%` }}
                  />
                </span>
              </button>
            ))}
          </div>

          <div className="pg-phone-pills">
            {["Quiet", "Raw"].map((m, idx) => (
              <button
                key={m}
                type="button"
                className={`pg-phone-chip${activeMode === idx ? " is-active" : ""}`}
                onClick={() => setActiveMode(idx)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>
      <span className="pg-tile-label">Studio UI</span>
    </div>
  );
}

/* 7. Right Bottom-Left: Signal Yellow Hardware Dial Tile */
function AudioDialTile() {
  return (
    <div className="pg-gallery-item">
      <div className="pg-media-tile pg-media-square pg-media-pure">
        <img
          src="/playground/tactile-dial.jpg"
          alt="Aluminum pocket controller with signal-yellow tactile dial"
          className="pg-media-cover"
          decoding="async"
        />
      </div>
      <span className="pg-tile-label">Control tactile</span>
    </div>
  );
}

/* 8. Right Bottom-Right: Translucent Gadget & Companion UI Tile */
function SystemKitTile() {
  return (
    <div className="pg-gallery-item">
      <div className="pg-media-tile pg-media-square pg-media-pure">
        <img
          src="/playground/studio-os.jpg"
          alt="Translucent pocket hardware next to monochrome dot-matrix UI phone"
          className="pg-media-cover"
          decoding="async"
        />
      </div>
      <span className="pg-tile-label">The power of OS</span>
    </div>
  );
}

export function PlaygroundView({ onOpenContact }: { onOpenContact: () => void }) {
  const isReduced = useReducedMotion();
  const [specsOpen, setSpecsOpen] = useState(false);

  useEffect(() => {
    if (!specsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSpecsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [specsOpen]);

  return (
    <div className="about-playground pg-fullscreen-root">
      <div className="pg-fullscreen-stage">
        {/* Left Freely-Placed Editorial Specimens */}
        <motion.div
          className="pg-edge-col pg-edge-left"
          aria-label="Studio visual specimens"
          initial={isReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="pg-free-reel">
            <StudioReelTile />
          </div>
          <div className="pg-free-pair-left">
            <PhosphorTile />
            <StudioPhotoTile />
          </div>
          <div className="pg-free-bottom-left">
            <ArchitectureTile />
          </div>
        </motion.div>

        {/* Center Stage: Header + Tactile CardDeck */}
        <div className="pg-fullscreen-center">
          <header className="pg-v2-head">
            <span className="about-v2-label">(PLAYGROUND)</span>
            <h1 className="pg-v2-h1">
              Things built to find out{" "}
              <span className="font-serif-italic">what happens</span>.
            </h1>
            <p className="pg-v2-lede">
              No briefs, no clients. Interactive models, physical systems, and free-floating
              experiments built from curiosity.
            </p>
          </header>

          <div className="pg-deck-stage">
            <CardDeck />
          </div>
        </div>

        {/* Right Freely-Placed Hardware & System Previews */}
        <motion.div
          className="pg-edge-col pg-edge-right"
          aria-label="Hardware and system previews"
          initial={isReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="pg-free-split-right">
            <SpecsFolderTile onOpen={() => setSpecsOpen(true)} />
            <PhoneUiTile />
          </div>
          <div className="pg-free-pair-right">
            <AudioDialTile />
            <SystemKitTile />
          </div>
        </motion.div>
      </div>

      <NextPageBanner
        href="#/contact"
        kicker="NEXT PAGE"
        title="Contact"
        onNavigate={onOpenContact}
      />

      {/* Specs folder modal */}
      <AnimatePresence>
        {specsOpen ? (
          <motion.div
            key="pg-specs-backdrop"
            className="pg-specs-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSpecsOpen(false)}
          >
            <motion.div
              className="pg-specs-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Playground experiment specifications"
              initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pg-specs-head">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="signal-sq" aria-hidden="true" />
                  <span className="pg-specs-title">PLAYGROUND SPECS</span>
                </div>
                <button
                  type="button"
                  className="pg-specs-close"
                  onClick={() => setSpecsOpen(false)}
                  aria-label="Close specs"
                >
                  ×
                </button>
              </div>
              <div className="pg-specs-list">
                {EXPERIMENTS.map((exp, i) => (
                  <div key={exp.title} className="pg-specs-row">
                    <span className="pg-specs-num">0{i + 1}</span>
                    <div>
                      <div className="pg-specs-name">{exp.title}</div>
                      <div className="pg-specs-desc">{exp.body}</div>
                    </div>
                    <span className="pg-specs-kind">{exp.kind}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
