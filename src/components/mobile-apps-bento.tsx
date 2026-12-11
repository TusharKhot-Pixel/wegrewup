import { motion, useReducedMotion } from "framer-motion";
import { ABOUT_PROJECTS } from "../content/about";

interface MobileAppsBentoProps {
  onOpen: (slug: string) => void;
}

const BENTO_MEDIA: Record<
  string,
  {
    heroSrc: string;
    heroPos?: string;
    accent: string;
    surface: string;
    subTopSrc: string;
    subBottomSrc: string;
    chipLabel: string;
    tag: string;
  }
> = {
  dote: {
    heroSrc: "/pills/dote.jpg",
    heroPos: "center",
    accent: "#10b981",
    surface: "#121514",
    subTopSrc: "/playground/exploded-hardware.jpg",
    subBottomSrc: "/pills/wegrewup.jpg",
    chipLabel: "64% FREE",
    tag: "LOCAL · SFTP · CLOUD",
  },
  nto: {
    heroSrc: "/pills/nto.jpg",
    heroPos: "center",
    accent: "#f59e0b",
    surface: "#151311",
    subTopSrc: "/playground/tactile-dial.jpg",
    subBottomSrc: "/team-studio.jpg",
    chipLabel: "HI-RES EQ",
    tag: "FLAC · DRIVE · CAST",
  },
  gute: {
    heroSrc: "/playground/studio-os.jpg",
    heroPos: "center",
    accent: "#ff7847",
    surface: "#171412",
    subTopSrc: "/pills/dote.jpg",
    subBottomSrc: "/playground/studio-craft.jpg",
    chipLabel: "LOG 01",
    tag: "FASTING · ON-DEVICE",
  },
  wegrewup: {
    heroSrc: "/playground/studio-craft.jpg",
    heroPos: "center",
    accent: "#7cb8ff",
    surface: "#131518",
    subTopSrc: "/pills/wegrewup.jpg",
    subBottomSrc: "/playground/tactile-dial.jpg",
    chipLabel: "STUDIO",
    tag: "SYSTEMS · DESIGN",
  },
};

export function MobileAppsBento({ onOpen }: MobileAppsBentoProps) {
  const isReduced = useReducedMotion();

  return (
    <div className="mob-bento-list">
      {ABOUT_PROJECTS.map((project, idx) => {
        const meta = BENTO_MEDIA[project.slug] ?? BENTO_MEDIA.wegrewup;

        return (
          <motion.a
            key={project.slug}
            href={`#/apps/${project.slug}`}
            className="mob-bento-card"
            onClick={(e) => {
              e.preventDefault();
              onOpen(project.slug);
            }}
            initial={isReduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mob-bento-head">
              <div className="mob-bento-title-group">
                <span className="mob-bento-index">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mob-bento-name">{project.company}</h3>
              </div>
              <span className="mob-bento-explore">
                <span>Explore</span>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            <div className="mob-bento-grid">
              {/* Left tall visual centerpiece */}
              <div className="mob-bento-main" style={{ backgroundColor: meta.surface }}>
                <img
                  src={meta.heroSrc}
                  alt={project.company}
                  style={{ objectPosition: meta.heroPos ?? "center" }}
                  loading="lazy"
                  decoding="async"
                />
                <span className="mob-bento-scrim" aria-hidden="true" />
                <span className="mob-bento-tag">{meta.tag}</span>
              </div>

              {/* Right 2x3 sparse architectural mosaic */}
              <div className="mob-bento-sub" aria-hidden="true">
                <span className="mob-bento-cell mob-bento-spacer" />
                <div className="mob-bento-cell mob-bento-thumb">
                  <img src={meta.subTopSrc} alt="" loading="lazy" decoding="async" />
                </div>

                <div className="mob-bento-cell mob-bento-chip">
                  <span
                    className="mob-bento-chip-dot"
                    style={{ backgroundColor: meta.accent }}
                  />
                  <span>{meta.chipLabel}</span>
                </div>
                <span className="mob-bento-cell mob-bento-spacer" />

                <span className="mob-bento-cell mob-bento-spacer" />
                <div className="mob-bento-cell mob-bento-thumb">
                  <img src={meta.subBottomSrc} alt="" loading="lazy" decoding="async" />
                </div>
              </div>
            </div>
          </motion.a>
        );
      })}
    </div>
  );
}
