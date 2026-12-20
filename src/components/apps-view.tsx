import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "@fontsource/cabin-sketch/400.css";
import "@fontsource/cabin-sketch/700.css";
import "@fontsource/architects-daughter/400.css";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface HubAppCard {
  id: string;
  slug?: string;
  locked: boolean;
  title: string;
  sideCopy: string;
  detailCopy: string;
  iconSrc?: string;
  areaClass: string;
}

const HUB_APPS: HubAppCard[] = [
  {
    id: "dote",
    slug: "dote",
    locked: false,
    title: "DOTe",
    sideCopy: "Dot-matrix file manager for Android.",
    detailCopy:
      "Local storage, network shares, and cloud drives inside one calm, monochrome interface.",
    iconSrc: "/icons/dote-icon.svg",
    areaClass: "is-tl",
  },
  {
    id: "locked-b",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details stay private until release.",
    detailCopy: "Currently in progress. Details stay private until release.",
    areaClass: "is-bl",
  },
  {
    id: "locked-c",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details stay private until release.",
    detailCopy: "Currently in progress. Details stay private until release.",
    areaClass: "is-tr",
  },
  {
    id: "locked-d",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details stay private until release.",
    detailCopy: "Currently in progress. Details stay private until release.",
    areaClass: "is-br",
  },
];

function DoteMark({ size = 54, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="31 36 46 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        className="hub-dote-body"
        d="M 33.55,40.91 A 3.17,2.87 0 0 1 36.71,38.04 L 46.45,38.04 C 49.22,38.04 48.42,41.84 50.80,41.84 L 52.38,41.84 A 2.29,2.08 0 0 1 54.68,43.92 L 54.68,67.09 A 3.17,2.87 0 0 1 51.51,69.96 L 36.71,69.96 A 3.17,2.87 0 0 1 33.55,67.09 Z"
      />
      <path
        className="hub-dote-tile"
        d="M 55.62,43.57 A 3.17,2.87 0 0 1 58.79,40.70 L 71.27,40.70 A 3.17,2.87 0 0 1 74.44,43.57 L 74.44,51.99 A 3.17,2.87 0 0 1 71.27,54.86 L 58.79,54.86 A 3.17,2.87 0 0 1 55.62,51.99 Z"
      />
      <path
        className="hub-dote-tile"
        d="M 55.62,58.67 A 3.17,2.87 0 0 1 58.79,55.80 L 71.27,55.80 A 3.17,2.87 0 0 1 74.44,58.67 L 74.44,67.09 A 3.17,2.87 0 0 1 71.27,69.96 L 58.79,69.96 A 3.17,2.87 0 0 1 55.62,67.09 Z"
      />
      <path
        fill="#f91c23"
        d="M 44.19,48.64 A 4.0,4.0 0 1,0 44.19,56.64 A 4.0,4.0 0 1,0 44.19,48.64 Z"
      />
      <path
        className="hub-dote-dot-bottom"
        d="M 44.19,53.94 A 4.0,4.0 0 1,0 44.19,61.94 A 4.0,4.0 0 1,0 44.19,53.94 Z"
      />
      <path
        fill="#fd919e"
        d="M 41.19,55.29 A 4.0,4.0 0 0,1 47.19,55.29 A 4.0,4.0 0 0,1 41.19,55.29 Z"
      />
    </svg>
  );
}

function HourglassGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="hub-hourglass"
    >
      <path
        d="M6.75 3.75H17.25M6.75 20.25H17.25M8.25 3.75V6.65C8.25 8.1 8.95 9.45 10.12 10.3L12 11.66L13.88 10.3C15.05 9.45 15.75 8.1 15.75 6.65V3.75M8.25 20.25V17.35C8.25 15.9 8.95 14.55 10.12 13.7L12 12.34L13.88 13.7C15.05 14.55 15.75 15.9 15.75 17.35V20.25"
        stroke="currentColor"
        strokeWidth="1.5"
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
  cellIds: string[];
}

interface HubGridGeometry {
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

function measureHubGrid(gridEl: HTMLElement): HubGridGeometry | null {
  const rect = gridEl.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return null;

  const hMap = new Map<number, Array<[number, number]>>();
  const vMap = new Map<number, Array<[number, number]>>();
  const dotMap = new Map<string, VertexDot>();

  const addH = (yRaw: number, x1Raw: number, x2Raw: number) => {
    const y = Math.round(yRaw);
    let keyY = y;
    for (const existing of hMap.keys()) {
      if (Math.abs(existing - y) <= 1.5) {
        keyY = existing;
        break;
      }
    }
    const bucket = hMap.get(keyY) ?? [];
    bucket.push([Math.round(x1Raw), Math.round(x2Raw)]);
    hMap.set(keyY, bucket);
  };

  const addV = (xRaw: number, y1Raw: number, y2Raw: number) => {
    const x = Math.round(xRaw);
    let keyX = x;
    for (const existing of vMap.keys()) {
      if (Math.abs(existing - x) <= 1.5) {
        keyX = existing;
        break;
      }
    }
    const bucket = vMap.get(keyX) ?? [];
    bucket.push([Math.round(y1Raw), Math.round(y2Raw)]);
    vMap.set(keyX, bucket);
  };

  const addDot = (xRaw: number, yRaw: number, cellId: string) => {
    const x = Math.round(xRaw);
    const y = Math.round(yRaw);
    for (const dot of dotMap.values()) {
      if (Math.abs(dot.x - x) <= 2 && Math.abs(dot.y - y) <= 2) {
        if (!dot.cellIds.includes(cellId)) dot.cellIds.push(cellId);
        return;
      }
    }
    dotMap.set(`${x}:${y}`, { x, y, cellIds: [cellId] });
  };

  const items = Array.from(gridEl.querySelectorAll<HTMLElement>("[data-hub-cell]"));
  items.forEach((el) => {
    const cellId = el.getAttribute("data-hub-cell") ?? "";
    const cr = el.getBoundingClientRect();
    if (cr.width < 1 || cr.height < 1) return;
    const left = cr.left - rect.left;
    const right = cr.right - rect.left;
    const top = cr.top - rect.top;
    const bottom = cr.bottom - rect.top;

    addH(top, left, right);
    addH(bottom, left, right);
    addV(left, top, bottom);
    addV(right, top, bottom);

    addDot(left, top, cellId);
    addDot(right, top, cellId);
    addDot(left, bottom, cellId);
    addDot(right, bottom, cellId);
  });

  const hLines: HLine[] = [];
  for (const [y, segs] of hMap.entries()) {
    for (const [x1, x2] of mergeSegments(segs)) {
      hLines.push({ y, x1, x2 });
    }
  }

  const vLines: VLine[] = [];
  for (const [x, segs] of vMap.entries()) {
    for (const [y1, y2] of mergeSegments(segs)) {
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

export function AppsView({
  onOpenApp,
  onOpenAbout,
  initialSlug,
}: AppsViewProps) {
  const isReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(
    initialSlug === "dote" ? "dote" : "dote",
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [geometry, setGeometry] = useState<HubGridGeometry | null>(null);

  useEffect(() => {
    if (initialSlug === "dote") {
      setSelectedId("dote");
    }
  }, [initialSlug]);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;
    let rafId = 0;
    const sync = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const next = measureHubGrid(gridEl);
        if (next) setGeometry(next);
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(gridEl);
    window.addEventListener("resize", sync);
    document.fonts?.ready.then(sync).catch(() => {});
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  const activeId = hoveredId ?? selectedId;
  const activeApp = HUB_APPS.find((item) => item.id === activeId) ?? HUB_APPS[0];

  const cardAnim = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 10, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -6, scale: 0.99 },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      className="apps-page hub-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      <div className="hub-shell">
        <header className="hub-header">
          <h1 className="hub-heading">
            Software built
            <br />
            to stay quiet.
          </h1>
          <div className="hub-header-aside">
            <p className="hub-header-copy">
              Independent, local-first apps engineered without ads, trackers, or unnecessary noise.
            </p>
          </div>
        </header>

        {/* 4 Outer App Cells + Center Cutting-Mat Stage (Dashed Grid Matrix) */}
        <div
          ref={gridRef}
          className="hub-grid"
          onMouseLeave={() => setHoveredId(null)}
        >
          {HUB_APPS.map((app) => {
            const isActive = activeId === app.id;
            return (
              <button
                key={app.id}
                type="button"
                data-hub-cell={app.id}
                className={`hub-side-card ${app.areaClass}${
                  isActive ? " is-active" : ""
                }${app.locked ? " is-locked" : " is-live"}`}
                onMouseEnter={() => setHoveredId(app.id)}
                onFocus={() => setSelectedId(app.id)}
                onClick={() => {
                  setSelectedId(app.id);
                  if (!app.locked && app.slug && selectedId === app.id) {
                    onOpenApp(app.slug);
                  }
                }}
                aria-pressed={isActive}
                aria-label={app.locked ? "Coming soon" : `Inspect ${app.title}`}
              >
                {app.locked ? (
                  <HourglassGlyph size={34} />
                ) : (
                  <DoteMark size={54} className="hub-side-dote-mark" />
                )}
              </button>
            );
          })}

          {/* Center Playground Cutting-Mat Stage with Grain Icon & Pencil-Written Notes */}
          <div
            data-hub-cell="center"
            className="hub-center-stage"
            aria-live="polite"
            data-vt-thumb={!activeApp.locked && activeApp.slug === "dote" ? "" : undefined}
            style={
              !activeApp.locked && activeApp.slug === "dote"
                ? { viewTransitionName: "project-thumb" }
                : undefined
            }
          >
            {/* Drafting-Mat Millimeter Grid + Chalk Grain Filter */}
            <svg
              className="hub-mat-svg"
              width="100%"
              height="100%"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <pattern id="hub-subgrid-20" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="rgba(212, 240, 223, 0.9)"
                    strokeWidth="0.6"
                    strokeOpacity="0.09"
                  />
                </pattern>
                <pattern id="hub-grid-100" width="100" height="100" patternUnits="userSpaceOnUse">
                  <rect width="100" height="100" fill="url(#hub-subgrid-20)" />
                  <path
                    d="M 100 0 L 0 0 0 100"
                    fill="none"
                    stroke="rgba(212, 240, 223, 0.9)"
                    strokeWidth="0.9"
                    strokeOpacity="0.18"
                  />
                  <path
                    d="M 96 0 L 104 0 M 100 -4 L 100 4 M -4 0 L 4 0 M 0 -4 L 0 4"
                    fill="none"
                    stroke="rgba(212, 240, 223, 0.9)"
                    strokeWidth="1"
                    strokeOpacity="0.26"
                  />
                </pattern>
                <filter id="hub-chalk-grain" x="-8%" y="-8%" width="116%" height="116%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.92"
                    numOctaves="2"
                    seed="7"
                    result="noise"
                  />
                  <feColorMatrix
                    type="matrix"
                    values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.22 0"
                    in="noise"
                    result="whiteGrain"
                  />
                  <feComposite in="whiteGrain" in2="SourceAlpha" operator="in" result="clippedGrain" />
                  <feBlend in="SourceGraphic" in2="clippedGrain" mode="overlay" />
                </filter>
              </defs>
              <rect width="100%" height="100%" fill="url(#hub-grid-100)" />
            </svg>
            <div className="hub-mat-noise" aria-hidden="true" />
            <div className="hub-mat-plate" aria-hidden="true" />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeApp.id}
                className={`hub-pencil-content${activeApp.locked ? " is-locked" : " is-live"}`}
                {...cardAnim}
              >
                {!activeApp.locked ? (
                  <div className="hub-pencil-inner">
                    <span className="hub-grain-icon-wrap" aria-hidden="true">
                      <DoteMark size={76} className="hub-stage-dote-mark" />
                    </span>
                    <h2 className="hub-pencil-title">{activeApp.title}</h2>
                    <p className="hub-pencil-note">{activeApp.detailCopy}</p>
                    <button
                      type="button"
                      className="hub-pencil-cta"
                      onClick={() => activeApp.slug && onOpenApp(activeApp.slug)}
                    >
                      <span>Open {activeApp.title}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                ) : (
                  <div className="hub-pencil-inner is-locked">
                    <span className="hub-grain-icon-wrap" aria-hidden="true">
                      <HourglassGlyph size={44} />
                    </span>
                    <h2 className="hub-pencil-title">Coming soon</h2>
                    <p className="hub-pencil-note">{activeApp.detailCopy}</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {geometry ? (
            <svg
              className="hub-dgrid-lines"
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
                const isDotActive = activeId && dot.cellIds.includes(activeId);
                return (
                  <circle
                    key={`d-${i}`}
                    cx={dot.x}
                    cy={dot.y}
                    r={isDotActive ? 2.5 : 2}
                    className={isDotActive ? "is-active" : undefined}
                  />
                );
              })}
            </svg>
          ) : null}
        </div>
      </div>

      <NextPageBanner
        href="#/about"
        kicker="NEXT PAGE"
        title="About"
        onNavigate={onOpenAbout}
      />
    </section>
  );
}
