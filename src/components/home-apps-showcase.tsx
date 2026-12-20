import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface HomeAppsShowcaseProps {
  variant: "desktop" | "compact";
  onOpenApp: (slug: string) => void;
  onOpenApps?: () => void;
}

interface GridSlot {
  id: string;
  locked: boolean;
  label: string;
  slug?: string;
  iconSrc?: string;
}

const APP_GRID_SLOTS: GridSlot[] = [
  {
    id: "dote",
    locked: false,
    label: "DOTe",
    slug: "dote",
    iconSrc: "/icons/dote-icon.svg",
  },
  { id: "soon-1", locked: true, label: "Coming soon" },
  { id: "soon-2", locked: true, label: "Coming soon" },
  { id: "soon-3", locked: true, label: "Coming soon" },
  { id: "soon-4", locked: true, label: "Coming soon" },
];

interface HLine {
  y: number;
  x1: number;
  x2: number;
}

interface VLine {
  x: number;
  y1: number;
  y2: number;
}

interface VertexDot {
  x: number;
  y: number;
  cellIndices: number[];
}

interface GridGeometry {
  width: number;
  height: number;
  hLines: HLine[];
  vLines: VLine[];
  dots: VertexDot[];
}

function mergeSegments(intervals: Array<[number, number]>): Array<[number, number]> {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [[sorted[0][0], sorted[0][1]]];
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr[0] <= prev[1] + 2) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push([curr[0], curr[1]]);
    }
  }
  return merged;
}

function snapCoord(value: number): number {
  return Math.round(value);
}

function measureGridGeometry(listEl: HTMLElement): GridGeometry | null {
  const rect = listEl.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return null;

  const hMap = new Map<number, Array<[number, number]>>();
  const vMap = new Map<number, Array<[number, number]>>();
  const dotMap = new Map<string, VertexDot>();

  const addHorizontal = (yRaw: number, x1Raw: number, x2Raw: number) => {
    const y = snapCoord(yRaw);
    let keyY = y;
    for (const existing of hMap.keys()) {
      if (Math.abs(existing - y) <= 1.5) {
        keyY = existing;
        break;
      }
    }
    const bucket = hMap.get(keyY) ?? [];
    bucket.push([snapCoord(x1Raw), snapCoord(x2Raw)]);
    hMap.set(keyY, bucket);
  };

  const addVertical = (xRaw: number, y1Raw: number, y2Raw: number) => {
    const x = snapCoord(xRaw);
    let keyX = x;
    for (const existing of vMap.keys()) {
      if (Math.abs(existing - x) <= 1.5) {
        keyX = existing;
        break;
      }
    }
    const bucket = vMap.get(keyX) ?? [];
    bucket.push([snapCoord(y1Raw), snapCoord(y2Raw)]);
    vMap.set(keyX, bucket);
  };

  const addDot = (xRaw: number, yRaw: number, cellIdx: number) => {
    const x = snapCoord(xRaw);
    const y = snapCoord(yRaw);
    for (const dot of dotMap.values()) {
      if (Math.abs(dot.x - x) <= 2 && Math.abs(dot.y - y) <= 2) {
        if (!dot.cellIndices.includes(cellIdx)) {
          dot.cellIndices.push(cellIdx);
        }
        return;
      }
    }
    const key = `${x}:${y}`;
    dotMap.set(key, { x, y, cellIndices: [cellIdx] });
  };

  const children = Array.from(listEl.children) as HTMLElement[];
  children.forEach((child, idx) => {
    const cr = child.getBoundingClientRect();
    if (cr.width < 1 || cr.height < 1) return;
    const left = cr.left - rect.left;
    const right = cr.right - rect.left;
    const top = cr.top - rect.top;
    const bottom = cr.bottom - rect.top;

    addHorizontal(top, left, right);
    addHorizontal(bottom, left, right);
    addVertical(left, top, bottom);
    addVertical(right, top, bottom);

    addDot(left, top, idx);
    addDot(right, top, idx);
    addDot(left, bottom, idx);
    addDot(right, bottom, idx);
  });

  const hLines: HLine[] = [];
  for (const [y, segments] of hMap.entries()) {
    for (const [x1, x2] of mergeSegments(segments)) {
      hLines.push({ y, x1, x2 });
    }
  }

  const vLines: VLine[] = [];
  for (const [x, segments] of vMap.entries()) {
    for (const [y1, y2] of mergeSegments(segments)) {
      vLines.push({ x, y1, y2 });
    }
  }

  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    hLines,
    vLines,
    dots: Array.from(dotMap.values()),
  };
}

function DoteMark({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="31 36 46 36"
      fill="none"
      aria-hidden="true"
      className="dgrid-dote-mark"
    >
      <path
        className="dgrid-dote-body"
        d="M 33.55,40.91 A 3.17,2.87 0 0 1 36.71,38.04 L 46.45,38.04 C 49.22,38.04 48.42,41.84 50.80,41.84 L 52.38,41.84 A 2.29,2.08 0 0 1 54.68,43.92 L 54.68,67.09 A 3.17,2.87 0 0 1 51.51,69.96 L 36.71,69.96 A 3.17,2.87 0 0 1 33.55,67.09 Z"
      />
      <path
        className="dgrid-dote-tile"
        d="M 55.62,43.57 A 3.17,2.87 0 0 1 58.79,40.70 L 71.27,40.70 A 3.17,2.87 0 0 1 74.44,43.57 L 74.44,51.99 A 3.17,2.87 0 0 1 71.27,54.86 L 58.79,54.86 A 3.17,2.87 0 0 1 55.62,51.99 Z"
      />
      <path
        className="dgrid-dote-tile"
        d="M 55.62,58.67 A 3.17,2.87 0 0 1 58.79,55.80 L 71.27,55.80 A 3.17,2.87 0 0 1 74.44,58.67 L 74.44,67.09 A 3.17,2.87 0 0 1 71.27,69.96 L 58.79,69.96 A 3.17,2.87 0 0 1 55.62,67.09 Z"
      />
      <path
        className="dgrid-dote-dot-top"
        d="M 44.19,48.64 A 4.0,4.0 0 1,0 44.19,56.64 A 4.0,4.0 0 1,0 44.19,48.64 Z"
      />
      <path
        className="dgrid-dote-dot-bottom"
        d="M 44.19,53.94 A 4.0,4.0 0 1,0 44.19,61.94 A 4.0,4.0 0 1,0 44.19,53.94 Z"
      />
      <path
        className="dgrid-dote-dot-mix"
        d="M 41.19,55.29 A 4.0,4.0 0 0,1 47.19,55.29 A 4.0,4.0 0 0,1 41.19,55.29 Z"
      />
    </svg>
  );
}

function HourglassIcon() {
  return (
    <svg
      className="dgrid-hourglass"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6.75 3.75H17.25M6.75 20.25H17.25M8.25 3.75V6.65C8.25 8.1 8.95 9.45 10.12 10.3L12 11.66L13.88 10.3C15.05 9.45 15.75 8.1 15.75 6.65V3.75M8.25 20.25V17.35C8.25 15.9 8.95 14.55 10.12 13.7L12 12.34L13.88 13.7C15.05 14.55 15.75 15.9 15.75 17.35V20.25"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.25 7.25H13.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

export function HomeAppsShowcase({
  variant,
  onOpenApp,
  onOpenApps,
}: HomeAppsShowcaseProps) {
  const isReduced = useReducedMotion();
  const listRef = useRef<HTMLUListElement | null>(null);
  const [geometry, setGeometry] = useState<GridGeometry | null>(null);
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;

    let rafId = 0;
    const syncGeometry = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const next = measureGridGeometry(listEl);
        if (next) setGeometry(next);
      });
    };

    syncGeometry();

    const ro = new ResizeObserver(syncGeometry);
    ro.observe(listEl);
    window.addEventListener("resize", syncGeometry);
    document.fonts?.ready.then(syncGeometry).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", syncGeometry);
    };
  }, []);

  const revealProps = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 as const },
        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      id={variant === "desktop" ? "prodSection" : undefined}
      className={`dgrid-section${variant === "compact" ? " is-compact" : ""}`}
      aria-label="Apps we build"
    >
      <motion.div className="dgrid-container" {...revealProps}>
        <header className="dgrid-header">
          <h2 className="dgrid-title">Apps &amp; tools we’re building</h2>
          {onOpenApps ? (
            <button
              type="button"
              className="dgrid-header-link"
              onClick={onOpenApps}
            >
              <span>All apps</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </header>

        <div className="dgrid-frame">
          <ul
            ref={listRef}
            className="dgrid-list"
            onMouseLeave={() => setHoveredCell(null)}
          >
            {APP_GRID_SLOTS.map((slot, idx) => (
              <li
                key={slot.id}
                className={`dgrid-cell${slot.locked ? " is-locked" : " is-live"}${
                  hoveredCell === idx ? " is-hovered" : ""
                }`}
                onMouseEnter={() => setHoveredCell(idx)}
                onMouseLeave={() =>
                  setHoveredCell((prev) => (prev === idx ? null : prev))
                }
              >
                {slot.locked ? (
                  <div
                    className="dgrid-slot-inner"
                    tabIndex={0}
                    role="note"
                    aria-label="Upcoming app — coming soon"
                    onFocus={() => setHoveredCell(idx)}
                    onBlur={() =>
                      setHoveredCell((prev) => (prev === idx ? null : prev))
                    }
                  >
                    <span className="dgrid-icon-stage" aria-hidden="true">
                      <HourglassIcon />
                    </span>
                    <span className="dgrid-hover-caption">Coming soon</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="dgrid-slot-inner dgrid-slot-btn"
                    onClick={() => slot.slug && onOpenApp(slot.slug)}
                    onFocus={() => setHoveredCell(idx)}
                    onBlur={() =>
                      setHoveredCell((prev) => (prev === idx ? null : prev))
                    }
                    aria-label={`Open ${slot.label} case study`}
                  >
                    <span className="dgrid-icon-stage" aria-hidden="true">
                      <DoteMark size={58} />
                    </span>
                  </button>
                )}
              </li>
            ))}

            {/* Bottom-right spanning cell */}
            <li
              className={`dgrid-cell dgrid-cta${
                hoveredCell === APP_GRID_SLOTS.length ? " is-hovered" : ""
              }`}
              onMouseEnter={() => setHoveredCell(APP_GRID_SLOTS.length)}
              onMouseLeave={() =>
                setHoveredCell((prev) =>
                  prev === APP_GRID_SLOTS.length ? null : prev,
                )
              }
            >
              <button
                type="button"
                className="dgrid-cta-btn"
                onClick={onOpenApps ?? (() => onOpenApp("dote"))}
                onFocus={() => setHoveredCell(APP_GRID_SLOTS.length)}
                onBlur={() =>
                  setHoveredCell((prev) =>
                    prev === APP_GRID_SLOTS.length ? null : prev,
                  )
                }
              >
                <span className="dgrid-cta-title">More apps in the works.</span>
                <span className="dgrid-cta-sub">
                  <span>Explore the index</span>
                  <span className="dgrid-cta-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </button>
            </li>
          </ul>

          {geometry ? (
            <svg
              className="dgrid-lines"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              width={geometry.width}
              height={geometry.height}
              aria-hidden="true"
            >
              {geometry.hLines.map((line, i) => (
                <line
                  key={`h-${i}`}
                  x1={line.x1}
                  y1={line.y + 0.5}
                  x2={line.x2}
                  y2={line.y + 0.5}
                  shapeRendering="crispEdges"
                />
              ))}
              {geometry.vLines.map((line, i) => (
                <line
                  key={`v-${i}`}
                  x1={line.x + 0.5}
                  y1={line.y1}
                  x2={line.x + 0.5}
                  y2={line.y2}
                  shapeRendering="crispEdges"
                />
              ))}
              {geometry.dots.map((dot, i) => {
                const isActive =
                  hoveredCell !== null && dot.cellIndices.includes(hoveredCell);
                return (
                  <circle
                    key={`d-${i}`}
                    cx={dot.x}
                    cy={dot.y}
                    r={isActive ? 2.5 : 2}
                    className={isActive ? "is-active" : undefined}
                  />
                );
              })}
            </svg>
          ) : null}
        </div>
      </motion.div>
    </section>
  );
}
