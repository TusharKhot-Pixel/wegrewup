import { motion, useReducedMotion } from "framer-motion";
import { ABOUT_PROJECTS } from "../content/about";
import { ProjectCapsuleGlyph } from "./pill-media";

export interface MosaicVisualCell {
  slot: number; // 0..8 inside a 3x3 sparse mosaic grid
  kind: "image" | "emblem" | "screen";
  src?: string;
  pos?: string;
  screenKind?: "dote-ring" | "nto-art" | "nto-eq" | "gute-day" | "studio-grid";
}

export interface AppHomeVisual {
  heroSrc: string;
  heroPos?: string;
  cells: MosaicVisualCell[];
}

export const APP_HOME_VISUALS: Record<string, AppHomeVisual> = {
  dote: {
    heroSrc: "/pills/dote.jpg",
    heroPos: "center",
    cells: [
      { slot: 0, kind: "image", src: "/showcase/dote-hardware.jpg", pos: "center" },
      { slot: 4, kind: "screen", screenKind: "dote-ring" },
      { slot: 6, kind: "emblem" },
      { slot: 8, kind: "image", src: "/pills/wegrewup.jpg", pos: "center" },
    ],
  },
  nto: {
    heroSrc: "/pills/nto.jpg",
    heroPos: "center",
    cells: [
      { slot: 1, kind: "screen", screenKind: "nto-art" },
      { slot: 3, kind: "emblem" },
      { slot: 5, kind: "image", src: "/showcase/wegrewup-crt.jpg", pos: "center" },
      { slot: 7, kind: "screen", screenKind: "nto-eq" },
    ],
  },
  gute: {
    heroSrc: "/pills/wegrewup.jpg",
    heroPos: "center",
    cells: [
      { slot: 0, kind: "emblem" },
      { slot: 2, kind: "image", src: "/team-studio.jpg", pos: "78% 45%" },
      { slot: 4, kind: "screen", screenKind: "gute-day" },
      { slot: 8, kind: "image", src: "/pills/dote.jpg", pos: "center" },
    ],
  },
  wegrewup: {
    heroSrc: "/showcase/wegrewup-desk.jpg",
    heroPos: "center",
    cells: [
      { slot: 0, kind: "image", src: "/showcase/wegrewup-crt.jpg", pos: "center" },
      { slot: 4, kind: "emblem" },
      { slot: 5, kind: "image", src: "/playground/studio-craft.jpg", pos: "center" },
      { slot: 6, kind: "screen", screenKind: "studio-grid" },
    ],
  },
};

function MosaicMiniScreen({ kind }: { kind: NonNullable<MosaicVisualCell["screenKind"]> }) {
  if (kind === "dote-ring") {
    return (
      <div className="mosaic-mini-screen is-dark">
        <svg viewBox="0 0 64 64" width="76%" height="76%" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="20" stroke="rgba(255,255,255,0.16)" strokeWidth="2.5" strokeDasharray="3 4" />
          <circle cx="32" cy="32" r="20" stroke="#10b981" strokeWidth="2.5" strokeDasharray="84 126" strokeLinecap="round" transform="rotate(-90 32 32)" />
          <circle cx="32" cy="32" r="3" fill="#f4f4f5" />
        </svg>
      </div>
    );
  }
  if (kind === "nto-art") {
    return (
      <div className="mosaic-mini-screen is-indigo">
        <div className="mosaic-mini-halftone" />
        <span className="mosaic-mini-badge" />
      </div>
    );
  }
  if (kind === "nto-eq") {
    const heights = [38, 62, 46, 78, 54, 68];
    return (
      <div className="mosaic-mini-screen is-dark">
        <div className="mosaic-mini-eq">
          {heights.map((h, i) => (
            <span key={i} className="mosaic-eq-bar">
              <i style={{ height: `${h}%` }} />
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (kind === "gute-day") {
    return (
      <div className="mosaic-mini-screen is-warm">
        <div className="mosaic-mini-body">
          <span className="mosaic-body-pill" />
          <span className="mosaic-body-dot" />
          <span className="mosaic-body-pill is-muted" />
        </div>
      </div>
    );
  }
  return (
    <div className="mosaic-mini-screen is-dark">
      <svg viewBox="0 0 64 64" width="78%" height="78%" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="48" height="48" rx="4" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <line x1="32" y1="8" x2="32" y2="56" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <line x1="8" y1="32" x2="56" y2="32" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <circle cx="32" cy="32" r="4" fill="#e5c17b" />
      </svg>
    </div>
  );
}

export function SparseAppMosaic({
  slug,
  className = "mob-bento-mosaic",
  revealed = true,
}: {
  slug: string;
  className?: string;
  revealed?: boolean;
}) {
  const visual = APP_HOME_VISUALS[slug] ?? APP_HOME_VISUALS.wegrewup;
  const bySlot = new Map(visual.cells.map((cell) => [cell.slot, cell]));
  let staggerIdx = 0;

  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: 9 }, (_, slot) => {
        const entry = bySlot.get(slot);
        if (!entry) {
          return <span key={slot} className="mosaic-cell is-empty" />;
        }

        const delayMs = staggerIdx * 65;
        staggerIdx += 1;

        if (entry.kind === "emblem") {
          return (
            <span
              key={slot}
              className={`mosaic-cell is-emblem${revealed ? " is-in" : ""}`}
              style={{ transitionDelay: `${delayMs}ms` }}
            >
              <span className="mosaic-emblem-glyph">
                <ProjectCapsuleGlyph slug={slug} />
              </span>
            </span>
          );
        }

        if (entry.kind === "screen" && entry.screenKind) {
          return (
            <span
              key={slot}
              className={`mosaic-cell is-screen${revealed ? " is-in" : ""}`}
              style={{ transitionDelay: `${delayMs}ms` }}
            >
              <MosaicMiniScreen kind={entry.screenKind} />
            </span>
          );
        }

        return (
          <span
            key={slot}
            className={`mosaic-cell is-photo${revealed ? " is-in" : ""}`}
            style={{ transitionDelay: `${delayMs}ms` }}
          >
            <img
              src={entry.src}
              alt=""
              style={{ objectPosition: entry.pos ?? "center" }}
              loading="lazy"
              decoding="async"
            />
          </span>
        );
      })}
    </div>
  );
}

interface MobileAppsBentoProps {
  onOpen: (slug: string) => void;
  onOpenApps?: () => void;
}

export function MobileAppsBento({ onOpen, onOpenApps }: MobileAppsBentoProps) {
  const isReduced = useReducedMotion();

  return (
    <div className="mob-bento-wrap">
      <div className="mob-bento-list">
        {ABOUT_PROJECTS.map((project, idx) => {
          const visual = APP_HOME_VISUALS[project.slug] ?? APP_HOME_VISUALS.wegrewup;

          return (
            <motion.a
              key={project.slug}
              href={`#/apps/${project.slug}`}
              className="mob-bento-card"
              onClick={(e) => {
                e.preventDefault();
                onOpen(project.slug);
              }}
              initial={isReduced ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mob-bento-head">
                <span className="mob-bento-index">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mob-bento-name">{project.company}</h3>
                <span className="mob-bento-explore" aria-hidden="true">
                  Explore →
                </span>
              </div>

              <div className="mob-bento-grid">
                <div className="mob-bento-main">
                  <img
                    src={visual.heroSrc}
                    alt={project.company}
                    style={{ objectPosition: visual.heroPos ?? "center" }}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <SparseAppMosaic slug={project.slug} />
              </div>
            </motion.a>
          );
        })}
      </div>

      {onOpenApps ? (
        <div className="mob-bento-more-wrap">
          <button
            type="button"
            className="mob-bento-more-btn"
            onClick={onOpenApps}
          >
            All apps →
          </button>
        </div>
      ) : null}
    </div>
  );
}
