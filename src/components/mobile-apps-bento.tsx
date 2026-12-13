import { motion, useReducedMotion } from "framer-motion";
import { ABOUT_PROJECTS } from "../content/about";
import { ProjectCapsuleGlyph } from "./pill-media";

export interface MosaicVisualCell {
  slot: number; // 0..8 inside a 3x3 sparse mosaic grid
  kind: "image" | "emblem";
  src?: string;
  pos?: string;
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
      { slot: 0, kind: "image", src: "/playground/exploded-hardware.jpg", pos: "center" },
      { slot: 4, kind: "image", src: "/playground/studio-os.jpg", pos: "center" },
      { slot: 6, kind: "emblem" },
      { slot: 8, kind: "image", src: "/pills/wegrewup.jpg", pos: "center" },
    ],
  },
  nto: {
    heroSrc: "/pills/nto.jpg",
    heroPos: "center",
    cells: [
      { slot: 1, kind: "image", src: "/playground/tactile-dial.jpg", pos: "center" },
      { slot: 3, kind: "emblem" },
      { slot: 5, kind: "image", src: "/playground/studio-craft.jpg", pos: "center" },
      { slot: 7, kind: "image", src: "/pills/nto.jpg", pos: "70% 40%" },
    ],
  },
  gute: {
    heroSrc: "/playground/studio-os.jpg",
    heroPos: "center",
    cells: [
      { slot: 0, kind: "emblem" },
      { slot: 2, kind: "image", src: "/team-studio.jpg", pos: "82% 76%" },
      { slot: 4, kind: "image", src: "/pills/dote.jpg", pos: "center" },
      { slot: 8, kind: "image", src: "/playground/exploded-hardware.jpg", pos: "center" },
    ],
  },
  wegrewup: {
    heroSrc: "/playground/studio-craft.jpg",
    heroPos: "center",
    cells: [
      { slot: 0, kind: "image", src: "/pills/wegrewup.jpg", pos: "center" },
      { slot: 4, kind: "emblem" },
      { slot: 5, kind: "image", src: "/playground/tactile-dial.jpg", pos: "center" },
      { slot: 6, kind: "image", src: "/pills/nto.jpg", pos: "center" },
    ],
  },
};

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

        const delayMs = staggerIdx * 70;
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
