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

export function AboutView({
  copied,
  onCopyEmail,
  onOpenProject,
  onOpenWriting,
  onOpenPlayground,
  onPlayClick,
}: AboutViewProps) {
  const [founderOpen, setFounderOpen] = useState(false);
  const [founderHovered, setFounderHovered] = useState(false);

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

        {/* 3. Support links & colophon */}
        <section className="about-v2-lookbook" aria-label="Studio links">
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
              <span>INDEPENDENT STUDIO · INDIA</span>
              <span>ZERO ADS · ZERO TRACKERS</span>
            </div>
          </div>
        </section>

        {/* 4. Expandable About Me / Founder Drawer in clean open-canvas editorial style */}
        <section
          className={`about-v2-founder-section${founderOpen ? " is-open" : ""}${founderHovered ? " is-hovered" : ""}`}
          aria-label="About the founder"
        >
          <span className="about-v2-founder-liquid-bg" aria-hidden="true">
            <span className="about-v2-founder-liquid-wash" />
            <span className="about-v2-founder-liquid-fade" />
          </span>

          <button
            type="button"
            className={`about-v2-founder-toggle${founderOpen ? " is-open" : ""}`}
            aria-expanded={founderOpen}
            onClick={toggleFounder}
            onPointerEnter={() => setFounderHovered(true)}
            onPointerLeave={() => setFounderHovered(false)}
            onFocus={() => setFounderHovered(true)}
            onBlur={() => setFounderHovered(false)}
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
