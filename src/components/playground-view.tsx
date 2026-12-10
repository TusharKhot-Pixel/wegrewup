import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CardDeck } from "./card-deck";
import { EXPERIMENTS } from "../content/about";
import { NextPageBanner } from "./next-page-banner";

const MONO = '"IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace';

/* 1. Interactive Dot-Matrix Ring Widget */
function DotRingWidget() {
  const steps = [
    { pct: 64, lit: 13, tag: "64% · 82 GB" },
    { pct: 82, lit: 16, tag: "82% · 105 GB" },
    { pct: 100, lit: 20, tag: "100% · FULL" },
    { pct: 38, lit: 8, tag: "38% · 49 GB" },
  ];
  const [idx, setIdx] = useState(0);
  const curr = steps[idx];
  const dots = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    return { x: 28 + Math.cos(a) * 20, y: 28 + Math.sin(a) * 20, lit: i < curr.lit };
  });

  return (
    <button
      type="button"
      className="pg-widget-card pg-widget-wide"
      onClick={() => setIdx((i) => (i + 1) % steps.length)}
      data-cursor="Scrub"
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
          {dots.map((d, i) => (
            <circle
              key={i}
              cx={d.x}
              cy={d.y}
              r={d.lit ? 2 : 1.35}
              fill={d.lit ? (i === curr.lit - 1 ? "#ffc700" : "currentColor") : "currentColor"}
              fillOpacity={d.lit ? 1 : 0.18}
            />
          ))}
          <text
            x="28"
            y="31"
            textAnchor="middle"
            fill="currentColor"
            fontFamily={MONO}
            fontSize="10"
            fontWeight="500"
          >
            {curr.pct}%
          </text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
          <span className="pg-widget-mono">{curr.tag}</span>
          <span className="pg-widget-sub">TAP TO SCRUB</span>
        </div>
      </div>
    </button>
  );
}

/* 2. Interactive Blooming Play Flower Widget */
function PlayFlowerWidget() {
  const [spinning, setSpinning] = useState(true);
  const isReduced = useReducedMotion();

  return (
    <button
      type="button"
      className="pg-widget-card pg-widget-sq"
      onClick={() => setSpinning((s) => !s)}
      aria-label="Toggle blooming play flower"
      data-cursor={spinning ? "Pause" : "Play"}
    >
      <motion.svg
        width="44"
        height="44"
        viewBox="-14 -14 28 28"
        animate={spinning && !isReduced ? { rotate: 360 } : { rotate: 0 }}
        transition={
          spinning && !isReduced
            ? { duration: 7, ease: "linear", repeat: Infinity }
            : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <g fill="currentColor">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse key={deg} rx="3.4" ry="5.6" cy="-5.6" transform={`rotate(${deg})`} />
          ))}
        </g>
        <circle r="2.5" fill={spinning ? "#c6102e" : "var(--ab-plate)"} />
      </motion.svg>
    </button>
  );
}

/* 3. Interactive CRT Chroma Widget */
function CrtChromaWidget() {
  const modes = ["single", "rgbSplit", "spectrum"] as const;
  const [idx, setIdx] = useState(1);
  const mode = modes[idx];
  const shadow =
    mode === "rgbSplit"
      ? "-1.5px 0 rgba(255,68,88,0.85), 1.5px 0 rgba(64,165,255,0.85)"
      : mode === "spectrum"
        ? "-1.5px 0 rgba(52,211,153,0.85), 1.5px 0 rgba(168,85,247,0.85)"
        : "0 0 10px rgba(52,211,153,0.6)";

  return (
    <button
      type="button"
      className="pg-widget-card pg-widget-dark"
      onClick={() => setIdx((i) => (i + 1) % modes.length)}
      data-cursor="Cycle"
    >
      <span className="pg-widget-crt-text" style={{ textShadow: shadow }}>
        CRT
      </span>
      <span className="pg-widget-sub" style={{ color: "rgba(255,255,255,0.55)" }}>
        {mode.toUpperCase()}
      </span>
    </button>
  );
}

/* 4. Pixel Specs Folder Widget (Nothing-inspired folder silhouette) */
function SpecsFolderWidget({ onOpen }: { onOpen: () => void }) {
  const dots: Array<[number, number]> = [
    [12, 4], [12, 7], [12, 10], [12, 14], [12, 17], [12, 20],
    [4, 12], [7, 12], [10, 12], [14, 12], [17, 12], [20, 12],
    [7, 7], [17, 17], [17, 7], [7, 17],
  ];

  return (
    <button
      type="button"
      className="pg-folder-btn"
      onClick={onOpen}
      aria-label="Open Playground specs"
      data-cursor="Specs"
    >
      <span className="pg-folder-tab" aria-hidden="true" />
      <span className="pg-folder-body">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {dots.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.35" />
          ))}
        </svg>
      </span>
    </button>
  );
}

/* 5. Interactive 5-Band Dot EQ Widget */
function DotEqWidget() {
  const [levels, setLevels] = useState([3, 4, 2, 5, 3]);
  const labels = ["60", "230", "910", "3.6", "14k"];

  return (
    <div className="pg-widget-card pg-widget-eq" role="group" aria-label="Interactive 5-band dot equalizer">
      {labels.map((label, bandIdx) => {
        const lvl = levels[bandIdx];
        return (
          <button
            key={label}
            type="button"
            className="pg-eq-col"
            onClick={() =>
              setLevels((prev) =>
                prev.map((v, i) => (i === bandIdx ? (v >= 5 ? 1 : v + 1) : v)),
              )
            }
            aria-label={`Adjust ${label} Hz band`}
          >
            <span className="pg-eq-dots">
              {[1, 2, 3, 4, 5].map((d) => (
                <span
                  key={d}
                  className="pg-eq-dot"
                  style={{
                    backgroundColor:
                      d <= lvl
                        ? d === 5
                          ? "#c6102e"
                          : "currentColor"
                        : "color-mix(in srgb, currentColor 18%, transparent)",
                  }}
                />
              ))}
            </span>
            <span className="pg-eq-lbl">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* 6. Draggable Spring Physics Widget */
function SpringLabWidget() {
  const isReduced = useReducedMotion();
  return (
    <motion.div
      drag={!isReduced}
      dragSnapToOrigin
      dragElastic={0.45}
      whileDrag={{ scale: 1.06, cursor: "grabbing" }}
      className="pg-widget-card pg-widget-spring"
      data-cursor="Pull"
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
        <span className="pg-widget-mono">K:260</span>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            backgroundColor: "#ffc700",
          }}
        />
      </div>
      <span className="pg-widget-sub" style={{ marginTop: 10 }}>
        DRAG &amp; RELEASE
      </span>
    </motion.div>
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
        {/* Far-left full-viewport floating widgets */}
        <div className="pg-edge-col pg-edge-left" aria-label="Left lab widgets">
          <motion.div
            className="pg-float-item pg-edge-l1"
            initial={isReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            <DotRingWidget />
            <span className="pg-float-caption">Dot-matrix ring</span>
          </motion.div>

          <motion.div
            className="pg-float-item pg-edge-l2"
            initial={isReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <PlayFlowerWidget />
            <span className="pg-float-caption">Play flower</span>
          </motion.div>

          <motion.div
            className="pg-float-item pg-edge-l3"
            initial={isReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <CrtChromaWidget />
            <span className="pg-float-caption">CRT chroma</span>
          </motion.div>
        </div>

        {/* Center stage: Unified editorial opener + interactive CardDeck */}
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

        {/* Far-right full-viewport floating widgets */}
        <div className="pg-edge-col pg-edge-right" aria-label="Right lab widgets">
          <motion.div
            className="pg-float-item pg-edge-r1"
            initial={isReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <SpecsFolderWidget onOpen={() => setSpecsOpen(true)} />
            <span className="pg-float-caption">Specs</span>
          </motion.div>

          <motion.div
            className="pg-float-item pg-edge-r2"
            initial={isReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <DotEqWidget />
            <span className="pg-float-caption">Dot EQ</span>
          </motion.div>

          <motion.div
            className="pg-float-item pg-edge-r3"
            initial={isReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <SpringLabWidget />
            <span className="pg-float-caption">Spring lab</span>
          </motion.div>
        </div>
      </div>

      <div className="about-v2-shell pg-next-wrap next-portal-wrap">
        <NextPageBanner
          href="#/contact"
          kicker="NEXT PAGE"
          indexLabel="04 → 05"
          routeHint="#/contact"
          title="Contact"
          description="Start a project, share a brief, or book a 15-minute call."
          ctaLabel="Get in touch"
          onNavigate={onOpenContact}
        />
      </div>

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
