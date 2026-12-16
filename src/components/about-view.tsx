import { useState } from "react";
import { ABOUT } from "../content/about";
import { DeveloperProfileCard } from "./developer-profile-card";
import { NextPageBanner } from "./next-page-banner";

interface AboutViewProps {
  copied: boolean;
  onCopyEmail: () => void;
  onOpenProject: (slug: string) => void;
  onOpenWriting: () => void;
  onOpenPlayground: () => void;
  onOpenContact: () => void;
  onOpenWork: () => void;
  onPlayClick: () => void;
}

interface StudioFrame {
  id: string;
  name: string;
  role: string;
  src: string;
  pos?: string;
  slug?: string;
  isFounder?: boolean;
  isLocked?: boolean;
}

const STUDIO_FRAMES: StudioFrame[] = [
  {
    id: "founder",
    name: "Tushar Khot",
    role: "Founder & Design Engineer",
    src: "/team-studio.jpg",
    pos: "center 35%",
    isFounder: true,
  },
  {
    id: "dote",
    name: "DOTe",
    role: "Monochrome File Craft",
    src: "/pills/dote.jpg",
    pos: "center 50%",
    slug: "dote",
  },
  {
    id: "locked-1",
    name: "Coming soon",
    role: "In the lab",
    src: "/pills/nto.jpg",
    pos: "center 45%",
    isLocked: true,
  },
  {
    id: "locked-2",
    name: "Coming soon",
    role: "In the lab",
    src: "/pills/wegrewup.jpg",
    pos: "center 42%",
    isLocked: true,
  },
];

export function AboutView({
  copied,
  onCopyEmail,
  onOpenProject,
  onOpenWriting,
  onOpenPlayground,
  onPlayClick,
}: AboutViewProps) {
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
              const interactive = Boolean((frame.slug || frame.isFounder) && !frame.isLocked);
              return (
                <div
                  key={frame.id}
                  className={`about-v2-frame${interactive ? " is-link" : ""}${frame.isFounder && founderOpen ? " is-active" : ""}${frame.isLocked ? " is-locked" : ""}`}
                  role={interactive ? "button" : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-expanded={frame.isFounder ? founderOpen : undefined}
                  aria-disabled={frame.isLocked ? true : undefined}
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
        <section
          className={`about-v2-founder-section${founderOpen ? " is-open" : ""}`}
          aria-label="About the founder"
        >
          <button
            type="button"
            className={`about-v2-founder-toggle${founderOpen ? " is-open" : ""}`}
            aria-expanded={founderOpen}
            onClick={toggleFounder}
          >
            <div className="about-v2-founder-toggle-left">
              <span className="about-v2-label">(ABOUT ME)</span>
              <span className="about-v2-founder-title-stack">
                <span
                  className={`about-v2-founder-title is-closed${!founderOpen ? " is-active" : ""}`}
                  aria-hidden={founderOpen}
                >
                  Meet the person behind wegrewup
                </span>
                <span
                  className={`about-v2-founder-title is-open-copy${founderOpen ? " is-active" : ""}`}
                  aria-hidden={!founderOpen}
                >
                  Tushar Khot — Founder &amp; Design Engineer
                </span>
              </span>
            </div>
            <span className="about-v2-founder-plus" aria-hidden="true">
              <span className="ed-plus-h" />
              <span className="ed-plus-v" />
            </span>
          </button>

          <div className="about-v2-founder-drawer" aria-hidden={!founderOpen}>
            <div className="about-v2-founder-drawer-mask">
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
            </div>
          </div>
        </section>
      </div>

      <NextPageBanner
        href="#/writing"
        kicker="NEXT PAGE"
        title="Writing"
        onNavigate={() => {
          onPlayClick();
          onOpenWriting();
        }}
      />
    </article>
  );
}
