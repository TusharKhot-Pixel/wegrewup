import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CardDeck } from "./card-deck";
import { NextPageBanner } from "./next-page-banner";

const VERTICAL_RULER_MARKS = Array.from({ length: 14 }, (_, i) => i + 1);
const HORIZONTAL_RULER_MARKS = Array.from({ length: 19 }, (_, i) => i + 1);

function PlaygroundDraftingMat() {
  return (
    <div className="pg-drafting-mat" aria-hidden="true">
      <svg className="pg-mat-grid-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="pg-subgrid-20" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeOpacity="0.08"
            />
          </pattern>
          <pattern id="pg-grid-100" width="100" height="100" patternUnits="userSpaceOnUse">
            <rect width="100" height="100" fill="url(#pg-subgrid-20)" />
            <path
              d="M 100 0 L 0 0 0 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeOpacity="0.16"
            />
            <path
              d="M 96 0 L 104 0 M 100 -4 L 100 4 M -4 0 L 4 0 M 0 -4 L 0 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.24"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pg-grid-100)" />
      </svg>

      <div className="pg-mat-center-plate" />

      <div className="pg-mat-rail pg-mat-rail-left">
        <svg viewBox="0 0 180 640" className="pg-mat-rail-svg" fill="none">
          <line x1="88" y1="0" x2="88" y2="640" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          {VERTICAL_RULER_MARKS.map((num, idx) => {
            const y = 36 + idx * 42;
            return (
              <g key={num}>
                <line x1="74" y1={y} x2="88" y2={y} stroke="currentColor" strokeOpacity="0.34" strokeWidth="1" />
                <line x1="81" y1={y + 21} x2="88" y2={y + 21} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.8" />
                <text
                  x="67"
                  y={y + 3}
                  textAnchor="end"
                  fill="currentColor"
                  fillOpacity="0.34"
                  fontSize="9"
                  fontFamily="var(--ab-mono)"
                >
                  {num}
                </text>
              </g>
            );
          })}
          <circle cx="88" cy="552" r="96" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="88" cy="552" r="56" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.85" strokeDasharray="3 4" />
          <line x1="20" y1="620" x2="174" y2="466" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.85" />
        </svg>
      </div>

      <div className="pg-mat-rail pg-mat-rail-right">
        <svg viewBox="0 0 180 640" className="pg-mat-rail-svg" fill="none">
          <line x1="92" y1="0" x2="92" y2="640" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          {VERTICAL_RULER_MARKS.map((num, idx) => {
            const y = 36 + idx * 42;
            return (
              <g key={num}>
                <line x1="92" y1={y} x2="106" y2={y} stroke="currentColor" strokeOpacity="0.34" strokeWidth="1" />
                <line x1="92" y1={y + 21} x2="99" y2={y + 21} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.8" />
                <text
                  x="113"
                  y={y + 3}
                  textAnchor="start"
                  fill="currentColor"
                  fillOpacity="0.34"
                  fontSize="9"
                  fontFamily="var(--ab-mono)"
                >
                  {num}
                </text>
              </g>
            );
          })}
          <path d="M 14 552 A 78 78 0 0 1 92 474" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="12" y1="628" x2="160" y2="480" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.85" />
        </svg>
      </div>

      <div className="pg-mat-bottom-ruler">
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className="pg-mat-bottom-svg" fill="none">
          <line x1="0" y1="14" x2="1200" y2="14" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
          {HORIZONTAL_RULER_MARKS.map((num, idx) => {
            const x = 60 + idx * 60;
            return (
              <g key={num}>
                <line x1={x} y1="14" x2={x} y2="26" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1" />
                <line x1={x - 30} y1="14" x2={x - 30} y2="20" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.8" />
                <line x1={x - 15} y1="14" x2={x - 15} y2="18" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.7" />
                <line x1={x + 15} y1="14" x2={x + 15} y2="18" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.7" />
                <text
                  x={x}
                  y="38"
                  textAnchor="middle"
                  fill="currentColor"
                  fillOpacity="0.34"
                  fontSize="9.5"
                  fontFamily="var(--ab-mono)"
                >
                  {num}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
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
      {/* Signature Emerald Cutting-Mat Hero */}
      <div className="pg-fullscreen-stage pgx-hero-compact">
        <PlaygroundDraftingMat />

        <div className="pg-fullscreen-center">
          <header className="pg-v2-head">
            <span className="about-v2-label">(PLAYGROUND)</span>
            <h1 className="pg-v2-h1">
              Things built to find out{" "}
              <span className="font-serif-italic">what happens</span>.
            </h1>
            <p className="pg-v2-lede">
              Interactive sketches, tactile controls, and live motion studies built directly in code.
            </p>
            <div className="pgx-jump-row" role="navigation" aria-label="Jump to experiment">
              <button type="button" onClick={() => scrollTo("exp-deck")}>01 Card Deck</button>
              <button type="button" onClick={() => scrollTo("exp-scribble")}>02 Scribble Lab</button>
              <button type="button" onClick={() => scrollTo("exp-spring")}>03 Spring Tuner</button>
              <button type="button" onClick={() => scrollTo("exp-thermal")}>04 Thermal Pad</button>
            </div>
          </header>
        </div>
      </div>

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
