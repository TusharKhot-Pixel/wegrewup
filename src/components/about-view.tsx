import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT } from "../content/about";
import { DeveloperProfileCard } from "./developer-profile-card";

interface AboutViewProps {
  copied: boolean;
  onCopyEmail: () => void;
  onOpenProject: (slug: string) => void;
  onOpenPlayground: () => void;
  onOpenContact: () => void;
  onOpenWork: () => void;
  onPlayClick: () => void;
}

interface StudioFrame {
  name: string;
  role: string;
  src: string;
  pos?: string;
  slug?: string;
  isFounder?: boolean;
}

const STUDIO_FRAMES: StudioFrame[] = [
  {
    name: "Tushar Khot",
    role: "Founder & Design Engineer",
    src: "/team-studio.jpg",
    pos: "center 35%",
    isFounder: true,
  },
  {
    name: "DOTe",
    role: "Monochrome File Craft",
    src: "/pills/dote.jpg",
    pos: "center 50%",
    slug: "dote",
  },
  {
    name: "NTO",
    role: "Sound & Runtime Shaders",
    src: "/pills/nto.jpg",
    pos: "center 45%",
    slug: "nto",
  },
  {
    name: "wegrewup",
    role: "Archive & Interface Lab",
    src: "/pills/wegrewup.jpg",
    pos: "center 42%",
    slug: "wegrewup",
  },
];

export function AboutView({
  copied,
  onCopyEmail,
  onOpenProject,
  onOpenPlayground,
  onOpenContact,
  onPlayClick,
}: AboutViewProps) {
  const isReduced = useReducedMotion();
  const [founderOpen, setFounderOpen] = useState(false);

  const toggleFounder = () => {
    onPlayClick();
    setFounderOpen((prev) => !prev);
  };

  return (
    <article className="about-v2-page">
      <div className="about-v2-shell">
        {/* 1. Single-word monumental opener */}
        <header className="about-v2-hero">
          <h1 className="about-v2-h1">About</h1>
        </header>

        {/* 2. Asymmetric 5fr / 7fr human manifesto */}
        <section className="about-v2-two" aria-label="Who we are">
          <div className="about-v2-label">(WHO WE ARE)</div>
          <p className="about-v2-manifesto">
            We are wegrewup. We believe software should feel like a well-made object: quiet,
            considered, and on your side. So we design and build every app independently, leaving
            out the ads, the trackers, and the noise.
          </p>
        </section>

        {/* 3. Tactile 3:4 studio lookbook contact-sheet */}
        <section className="about-v2-lookbook" aria-label="The studio">
          <div className="about-v2-label">(THE STUDIO)</div>
          <div className="about-v2-strip">
            {STUDIO_FRAMES.map((frame) => {
              const interactive = Boolean(frame.slug || frame.isFounder);
              return (
                <div
                  key={frame.name}
                  className={`about-v2-frame${interactive ? " is-link" : ""}${frame.isFounder && founderOpen ? " is-active" : ""}`}
                  role={interactive ? "button" : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-expanded={frame.isFounder ? founderOpen : undefined}
                  onClick={() => {
                    if (frame.isFounder) {
                      toggleFounder();
                    } else if (frame.slug) {
                      onPlayClick();
                      onOpenProject(frame.slug);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      if (frame.isFounder) {
                        e.preventDefault();
                        toggleFounder();
                      } else if (frame.slug) {
                        e.preventDefault();
                        onPlayClick();
                        onOpenProject(frame.slug);
                      }
                    }
                  }}
                >
                  <img
                    src={frame.src}
                    alt={frame.name}
                    className="about-v2-img"
                    style={{ objectPosition: frame.pos ?? "center" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="about-v2-scrim" aria-hidden="true" />
                  <div className="about-v2-meta">
                    <strong className="about-v2-name">{frame.name}</strong>
                    <span className="about-v2-role">{frame.role}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="about-v2-foot-row">
            <div className="about-v2-support">
              <a
                href={ABOUT.support.buyMeCoffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-v2-support-link"
                onClick={onPlayClick}
              >
                Buy me a coffee ↗
              </a>
              <a
                href={ABOUT.support.githubSponsorsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="about-v2-support-link"
                onClick={onPlayClick}
              >
                Sponsor ↗
              </a>
            </div>
            <div className="about-v2-colophon">
              <strong>WEGREWUP.</strong>
              <span>INDEPENDENT STUDIO · MUMBAI</span>
              <span>ZERO ADS · ZERO TRACKERS</span>
            </div>
          </div>
        </section>

        {/* 4. Expandable About Me / Founder Drawer in clean open-canvas editorial style */}
        <section className="about-v2-founder-section" aria-label="About the founder">
          <button
            type="button"
            className={`about-v2-founder-toggle${founderOpen ? " is-open" : ""}`}
            aria-expanded={founderOpen}
            onClick={toggleFounder}
          >
            <div className="about-v2-founder-toggle-left">
              <span className="about-v2-label">(ABOUT ME)</span>
              <span className="about-v2-founder-title">
                {founderOpen ? "Tushar Khot — Founder & Design Engineer" : "Meet the person behind wegrewup"}
              </span>
            </div>
            <span className="about-v2-founder-plus" aria-hidden="true">
              {founderOpen ? "−" : "+"}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {founderOpen ? (
              <motion.div
                key="founder-drawer"
                className="about-v2-founder-drawer"
                initial={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        height: "auto",
                        transition: {
                          height: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.28, delay: 0.1 },
                        },
                      }
                }
                exit={
                  isReduced
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        height: 0,
                        transition: {
                          opacity: { duration: 0.16 },
                          height: { duration: 0.32, ease: [0.4, 0, 0.2, 1] },
                        },
                      }
                }
              >
                <div className="about-v2-founder-inner">
                  <div className="about-v2-founder-aside">
                    <span className="about-v2-label">TUSHAR KHOT</span>
                    <span className="about-v2-founder-loc">{ABOUT.location}</span>
                  </div>
                  <div className="about-v2-founder-content">
                    <DeveloperProfileCard
                      copied={copied}
                      onCopyEmail={onCopyEmail}
                      onOpenProject={onOpenProject}
                      onOpenPlayground={onOpenPlayground}
                      onPlayClick={onPlayClick}
                    />
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      </div>

      {/* 5. Full-bleed Next Page -> Contact CTA */}
      <a
        href="#/contact"
        className="about-v2-next"
        onClick={(e) => {
          e.preventDefault();
          onPlayClick();
          onOpenContact();
        }}
      >
        <div className="about-v2-next-inner">
          <div className="about-v2-next-left">
            <span className="about-v2-label">NEXT PAGE</span>
            <span className="about-v2-next-title">Contact</span>
          </div>
          <span className="about-v2-next-arrow" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 16 16" fill="none">
              <path
                d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </a>
    </article>
  );
}
