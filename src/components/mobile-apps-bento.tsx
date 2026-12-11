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
    secondarySrc: string;
    accent: string;
    kicker: string;
    metric: string;
    detail: string;
  }
> = {
  dote: {
    heroSrc: "/pills/dote.jpg",
    heroPos: "center",
    secondarySrc: "/playground/exploded-hardware.jpg",
    accent: "#10b981",
    kicker: "STORAGE & VAULT",
    metric: "64% · LOCAL",
    detail: "SFTP · SMB · DRIVE",
  },
  nto: {
    heroSrc: "/pills/nto.jpg",
    heroPos: "center",
    secondarySrc: "/playground/tactile-dial.jpg",
    accent: "#f59e0b",
    kicker: "AUDIO ENGINE",
    metric: "120HZ · EQ",
    detail: "FLAC · AGSL · CAST",
  },
  gute: {
    heroSrc: "/playground/studio-os.jpg",
    heroPos: "center",
    secondarySrc: "/pills/dote.jpg",
    accent: "#ff7847",
    kicker: "QUIET TIMING",
    metric: "0 ADS · LOG",
    detail: "LOCAL ROOM CACHE",
  },
  wegrewup: {
    heroSrc: "/playground/studio-craft.jpg",
    heroPos: "center",
    secondarySrc: "/pills/wegrewup.jpg",
    accent: "#7cb8ff",
    kicker: "STUDIO SYSTEM",
    metric: "DESIGN KIT",
    detail: "WEB · ANDROID · CRT",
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
            initial={isReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mob-bento-head">
              <div className="mob-bento-title-group">
                <span className="mob-bento-index">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mob-bento-name">{project.company}</h3>
              </div>
              <span className="mob-bento-explore">
                <span>{project.period || project.year}</span>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            <div className="mob-bento-grid">
              {/* Left primary media cell — outer top-left & bottom-left rounded */}
              <div className="mob-bento-main">
                <img
                  src={meta.heroSrc}
                  alt={project.company}
                  style={{ objectPosition: meta.heroPos ?? "center" }}
                  loading="lazy"
                  decoding="async"
                />
                <span className="mob-bento-scrim" aria-hidden="true" />
                <span className="mob-bento-tag">{project.title}</span>
              </div>

              {/* Right tight stack — outer top-right & bottom-right rounded */}
              <div className="mob-bento-stack">
                <div className="mob-bento-top-right">
                  <img src={meta.secondarySrc} alt="" loading="lazy" decoding="async" />
                </div>

                <div className="mob-bento-bottom-right">
                  <div className="mob-bento-spec-top">
                    <span
                      className="mob-bento-chip-dot"
                      style={{ backgroundColor: meta.accent }}
                    />
                    <span>{meta.kicker}</span>
                  </div>
                  <div className="mob-bento-spec-bottom">
                    <strong>{meta.metric}</strong>
                    <span>{meta.detail}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.a>
        );
      })}
    </div>
  );
}
