import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CardDeck } from "./card-deck";
import { NextPageBanner } from "./next-page-banner";

const PIXEL_FONT: Record<string, string[]> = {
  p: [
    "111110",
    "110011",
    "110011",
    "111110",
    "110000",
    "110000",
    "110000",
  ],
  l: [
    "110",
    "110",
    "110",
    "110",
    "110",
    "110",
    "011",
  ],
  a: [
    "011110",
    "000011",
    "011111",
    "110011",
    "110111",
    "011011",
  ],
  y: [
    "110011",
    "110011",
    "110011",
    "011111",
    "000011",
    "110011",
    "011110",
  ],
  g: [
    "011111",
    "110011",
    "110011",
    "011111",
    "000011",
    "110011",
    "011110",
  ],
  r: [
    "110111",
    "111100",
    "110000",
    "110000",
    "110000",
    "110000",
  ],
  o: [
    "011110",
    "110011",
    "110011",
    "110011",
    "110011",
    "011110",
  ],
  u: [
    "110011",
    "110011",
    "110011",
    "110011",
    "110111",
    "011011",
  ],
  n: [
    "110110",
    "111011",
    "110011",
    "110011",
    "110011",
    "110011",
  ],
  d: [
    "000011",
    "000011",
    "011111",
    "110011",
    "110011",
    "110011",
    "011111",
  ],
};

function drawStitchX(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
  lineWidth = 1.05,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(x + 0.6, y + 0.6);
  ctx.lineTo(x + s - 0.6, y + s - 0.6);
  ctx.moveTo(x + s - 0.6, y + 0.6);
  ctx.lineTo(x + 0.6, y + s - 0.6);
  ctx.stroke();
}

function drawCrossStitchHero(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  progress = 1,
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.max(1, Math.round(w * dpr)) || canvas.height !== Math.max(1, Math.round(h * dpr))) {
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Smooth eased progress phases for the landing stitch-in reveal
  const pBack = Math.max(0, Math.min(1, progress / 0.52));
  const pMid = Math.max(0, Math.min(1, (progress - 0.12) / 0.55));
  const pFront = Math.max(0, Math.min(1, (progress - 0.24) / 0.58));
  const pText = Math.max(0, Math.min(1, (progress - 0.42) / 0.52));
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

  // Soft pastel lime sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#d2ef9a");
  sky.addColorStop(0.58, "#cce992");
  sky.addColorStop(0.84, "#ddf2b8");
  sky.addColorStop(1, "rgba(244, 244, 244, 0)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const cell = w < 640 ? 5.2 : 6;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);

  // Background faint stipple cross-stitch across sky
  ctx.lineCap = "round";
  for (let r = 2; r < rows - 2; r += 2) {
    const offset = r % 4 === 0 ? 1 : 0;
    for (let c = offset; c < cols; c += 2) {
      const n = Math.sin(c * 0.71 + r * 1.13) * Math.cos(c * 0.29 - r * 0.47);
      if (n > 0.28) {
        const px = c * cell;
        const py = r * cell;
        const alpha = (r > rows * 0.78 ? 0.08 : 0.22) * easeOut(Math.min(1, progress * 1.6));
        drawStitchX(ctx, px, py, cell * 0.85, `rgba(98, 156, 52, ${alpha.toFixed(3)})`, 0.9);
      }
    }
  }

  // Layer height functions (normalized 0..1 across width)
  const backY = (nx: number) =>
    h * (0.26 - 0.032 * Math.sin(nx * Math.PI * 5.2) - 0.025 * Math.cos(nx * Math.PI * 11.4));

  const midY = (nx: number) =>
    h * (0.35 - 0.042 * Math.sin(nx * Math.PI * 4.4 + 0.8) - 0.028 * Math.abs(Math.sin(nx * Math.PI * 9.5)));

  // Foreground billowing cloud circles spanning edge-to-edge
  const clouds: [number, number, number][] = [
    [-0.01, 0.5, Math.min(w * 0.09, h * 0.165)],
    [0.08, 0.5, Math.min(w * 0.088, h * 0.16)],
    [0.18, 0.54, Math.min(w * 0.056, h * 0.11)],
    [0.29, 0.49, Math.min(w * 0.098, h * 0.16)],
    [0.425, 0.47, Math.min(w * 0.112, h * 0.172)],
    [0.57, 0.46, Math.min(w * 0.118, h * 0.178)],
    [0.715, 0.49, Math.min(w * 0.098, h * 0.156)],
    [0.85, 0.485, Math.min(w * 0.1, h * 0.16)],
    [0.95, 0.515, Math.min(w * 0.082, h * 0.145)],
    [1.02, 0.52, Math.min(w * 0.078, h * 0.14)],
  ];

  const isInCloud = (px: number, py: number) => {
    for (let i = 0; i < clouds.length; i++) {
      const [cx, cy, rad] = clouds[i];
      if (Math.hypot(px - cx * w, py - cy * h) <= rad) return true;
    }
    return false;
  };

  // Precompute pixel mask for "playground" lettering anchored neatly near lower edge of foreground clouds
  const word = "playground";
  const textScale = w < 640 ? 1 : 2;
  const letterCols = word
    .split("")
    .reduce((acc, ch) => acc + (PIXEL_FONT[ch]?.[0].length ?? 4) + 1, -1);
  const glyphW = letterCols * textScale;
  const glyphStartC = Math.round((cols - glyphW) / 2);
  const glyphStartR = Math.round((h * 0.5) / cell) - (w < 640 ? 5 : 9);

  const textMask = new Set<string>();
  let cursorC = glyphStartC;
  for (const ch of word) {
    const bmp = PIXEL_FONT[ch];
    if (!bmp) continue;
    const isDescender = ch === "p" || ch === "y" || ch === "g";
    const rowOff = bmp.length === 6 ? 1 : isDescender ? 1 : 0;
    for (let br = 0; br < bmp.length; br++) {
      for (let bc = 0; bc < bmp[br].length; bc++) {
        if (bmp[br][bc] === "1") {
          for (let sy = 0; sy < textScale; sy++) {
            for (let sx = 0; sx < textScale; sx++) {
              const tc = cursorC + bc * textScale + sx;
              const tr = glyphStartR + (br + rowOff) * textScale + sy;
              textMask.add(`${tr},${tc}`);
            }
          }
        }
      }
    }
    cursorC += (bmp[0].length + 1) * textScale;
  }

  // Horizontal wave reveal threshold per layer
  const backCut = easeOut(pBack) * (cols + 18);
  const midCut = easeOut(pMid) * (cols + 18);
  const frontCut = easeOut(pFront) * (cols + 18);
  const textCut = easeOut(pText) * (glyphW + 10);

  // Render all 3 stitched layers + crisp continuous dark outlines + opaque cream-white stitched word
  for (let r = 0; r < rows; r++) {
    const py = r * cell + cell * 0.5;
    for (let c = 0; c < cols; c++) {
      const px = c * cell + cell * 0.5;
      const nx = px / w;

      if (textMask.has(`${r},${c}`)) {
        if (c - glyphStartC <= textCut) {
          ctx.fillStyle = "#f9fcf6";
          ctx.fillRect(c * cell + 0.35, r * cell + 0.35, cell - 0.7, cell - 0.7);
          drawStitchX(ctx, c * cell, r * cell, cell, "rgba(72, 132, 58, 0.16)", 0.7);
        }
        continue;
      }

      const inFront = isInCloud(px, py);
      if (inFront && c <= frontCut) {
        const edge =
          !isInCloud(px - cell, py) ||
          !isInCloud(px + cell, py) ||
          !isInCloud(px, py - cell) ||
          !isInCloud(px, py + cell);
        if (edge) {
          ctx.fillStyle = "rgba(19, 56, 22, 0.35)";
          ctx.fillRect(c * cell, r * cell, cell, cell);
          drawStitchX(ctx, c * cell, r * cell, cell, "#113314", 1.45);
        } else {
          const shade = (r + c) % 2 === 0 ? "#3c8a36" : "#4f9f47";
          drawStitchX(ctx, c * cell, r * cell, cell, shade, 1.15);
        }
        continue;
      }

      const my = midY(nx);
      if (py >= my && py < h * 0.58 && c <= midCut) {
        const edge = py - cell < my;
        if (edge) {
          drawStitchX(ctx, c * cell, r * cell, cell, "#17421b", 1.35);
        } else {
          const shade = (r + c) % 2 === 0 ? "#77be60" : "#89cb6f";
          drawStitchX(ctx, c * cell, r * cell, cell, shade, 1.0);
        }
        continue;
      }

      const by = backY(nx);
      if (py >= by && py < h * 0.52 && c <= backCut) {
        const edge = py - cell < by;
        const shade = edge ? "#8bc871" : (r + c) % 2 === 0 ? "#a4d988" : "#b0e094";
        drawStitchX(ctx, c * cell, r * cell, cell, shade, 0.9);
      }
    }
  }

  ctx.restore();
}

function CrossStitchHero({ onScrollTo }: { onScrollTo: (id: string) => void }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let startTime = performance.now();
    const duration = 1150;
    let done = reduced;

    const paint = (progress: number) => {
      const rect = wrap.getBoundingClientRect();
      drawCrossStitchHero(canvas, Math.max(1, rect.width), Math.max(1, rect.height), progress);
    };

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      paint(p);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        done = true;
      }
    };

    if (reduced) {
      paint(1);
    } else {
      startTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    const ro = new ResizeObserver(() => {
      if (done) paint(1);
    });
    ro.observe(wrap);

    return () => {
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={wrapRef} className="pgx-stitch-hero">
      <canvas ref={canvasRef} className="pgx-stitch-canvas" aria-hidden="true" />

      {/* Technical L-shaped leader callouts */}
      <button
        type="button"
        className="pgx-callout is-left-a"
        onClick={() => onScrollTo("exp-deck")}
      >
        <span className="pgx-callout-pin" aria-hidden="true" />
        <span className="pgx-callout-line-v" aria-hidden="true" />
        <span className="pgx-callout-line-h" aria-hidden="true" />
        <span className="pgx-callout-sq" aria-hidden="true" />
        <span className="pgx-callout-text">MOTION DESIGN</span>
      </button>

      <button
        type="button"
        className="pgx-callout is-left-b"
        onClick={() => onScrollTo("exp-scribble")}
      >
        <span className="pgx-callout-pin" aria-hidden="true" />
        <span className="pgx-callout-line-v" aria-hidden="true" />
        <span className="pgx-callout-line-h" aria-hidden="true" />
        <span className="pgx-callout-sq" aria-hidden="true" />
        <span className="pgx-callout-text">PROTOTYPES</span>
      </button>

      <button
        type="button"
        className="pgx-callout is-right-a"
        onClick={() => onScrollTo("exp-thermal")}
      >
        <span className="pgx-callout-pin" aria-hidden="true" />
        <span className="pgx-callout-line-v" aria-hidden="true" />
        <span className="pgx-callout-line-h" aria-hidden="true" />
        <span className="pgx-callout-sq" aria-hidden="true" />
        <span className="pgx-callout-text">INTERACTIVE</span>
      </button>

      <div className="pgx-stitch-copy">
        <p className="pgx-stitch-sub">
          Interactive sketches, tactile controls, and live motion studies I&apos;m building right
          now — running live in code directly on the page.
        </p>
      </div>

      <div className="pgx-stitch-fade" aria-hidden="true" />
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
      {/* Pastel Lime Cross-Stitch Cloud Hero */}
      <CrossStitchHero onScrollTo={scrollTo} />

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
