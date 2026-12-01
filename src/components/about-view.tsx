import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PageHead } from "./page-head";
import { DeveloperProfileCard } from "./developer-profile-card";
import { BrandIcon } from "./brand-icon";

function buildFlowerPath(
  cx = 32,
  cy = 32,
  petals = 8,
  meanR = 25.4,
  amp = 4.3,
  samples = 32,
): string {
  const pts: Array<{ x: number; y: number; dx: number; dy: number }> = [];
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const r = meanR + amp * Math.cos(petals * t);
    const dr = -petals * amp * Math.sin(petals * t);
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    pts.push({
      x: cx + r * cos,
      y: cy + r * sin,
      dx: dr * cos - r * sin,
      dy: dr * sin + r * cos,
    });
  }
  const dt = (Math.PI * 2) / samples;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < samples; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % samples];
    const c1x = p0.x + (p0.dx * dt) / 3;
    const c1y = p0.y + (p0.dy * dt) / 3;
    const c2x = p1.x - (p1.dx * dt) / 3;
    const c2y = p1.y - (p1.dy * dt) / 3;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

const FLOWER_AVATAR_PATH = buildFlowerPath();

interface AboutViewProps {
  copied: boolean;
  onCopyEmail: () => void;
  onOpenProject: (slug: string) => void;
  onOpenPlayground: () => void;
  onPlayClick: () => void;
}

export function AboutView({
  copied,
  onCopyEmail,
  onOpenProject,
  onOpenPlayground,
  onPlayClick,
}: AboutViewProps) {
  const isReduced = useReducedMotion();
  const [devOpen, setDevOpen] = useState(false);

  const toggleDeveloper = () => {
    onPlayClick();
    setDevOpen((prev) => !prev);
  };

  return (
    <div className="about-shell page-shell">
      <PageHead
        eyebrow="About wegrewup"
        title="An independent studio building software with curiosity and soul."
        lede="wegrewup partners with founders and product teams to craft interfaces, interaction systems, and tactile digital products that feel alive."
      />

      <div className="page-body">
        {/* Studio pillars */}
        <div className="contact-grid">
          <div className="contact-card">
            <p className="contact-label">Studio</p>
            <p className="contact-value">wegrewup</p>
            <p className="contact-note">
              Independent product &amp; software design studio rooted in craft, clarity, and tactile detail.
            </p>
          </div>

          <div className="contact-card">
            <p className="contact-label">Practice</p>
            <p className="contact-value">Products &amp; Systems</p>
            <p className="contact-note">
              From zero-to-one product architecture to motion grammar, WebGL shaders, and design engineering.
            </p>
          </div>

          <div className="contact-card">
            <p className="contact-label">Ethos</p>
            <p className="contact-value">Interactive First</p>
            <p className="contact-note">
              Every surface should respond with physical weight, calm hierarchy, and quiet delight.
            </p>
          </div>
        </div>

        {/* Developer showcase trigger with 8-petal flower shape */}
        <section className="about-dev-section" aria-label="Developer">
          <button
            type="button"
            className={`about-dev-trigger${devOpen ? " is-open" : ""}`}
            onClick={toggleDeveloper}
            aria-expanded={devOpen}
            data-cursor={devOpen ? "Close" : "Inspect"}
          >
            <span className="about-avatar" aria-hidden="true">
              <svg
                className="about-avatar-shape"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <path d={FLOWER_AVATAR_PATH} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="about-avatar-label">TK</span>
            </span>

            <span className="about-dev-meta">
              <span className="about-dev-eyebrow">Developer &amp; Founder</span>
              <span className="about-dev-name">Tushar Khot</span>
              <span className="about-dev-sub">
                {devOpen
                  ? "Click flower profile to close workstation"
                  : "Click to open interactive workstation & bio"}
              </span>
            </span>

            <span className="about-dev-pill">
              <span>{devOpen ? "Close" : "Open card"}</span>
              <BrandIcon size={14} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {devOpen ? (
              <motion.div
                key="developer-workstation"
                initial={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -8 }
                }
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto", y: 0 }
                }
                exit={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -6 }
                }
                transition={
                  isReduced
                    ? { duration: 0.12 }
                    : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
                }
                className="about-dev-expand"
              >
                <div className="about-dev-panel">
                  <DeveloperProfileCard
                    copied={copied}
                    onCopyEmail={onCopyEmail}
                    onOpenProject={onOpenProject}
                    onOpenPlayground={onOpenPlayground}
                    onPlayClick={onPlayClick}
                  />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
