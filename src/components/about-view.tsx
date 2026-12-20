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
            <svg
              className="about-v2-founder-liquid-svg"
              viewBox="0 0 1200 260"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="aboutLiquidBase" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#083a5e" />
                  <stop offset="22%" stopColor="#1d8db8" />
                  <stop offset="48%" stopColor="#08426a" />
                  <stop offset="76%" stopColor="#1581ad" />
                  <stop offset="100%" stopColor="#062e4d" />
                </linearGradient>

                <radialGradient id="aboutLiquidSheen1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#bceeff" stopOpacity="0.95" />
                  <stop offset="40%" stopColor="#5bc8ec" stopOpacity="0.68" />
                  <stop offset="75%" stopColor="#1585b2" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#084066" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="aboutLiquidSheen2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#8ae1ff" stopOpacity="0.88" />
                  <stop offset="45%" stopColor="#28a5d1" stopOpacity="0.58" />
                  <stop offset="80%" stopColor="#0d5c84" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#052642" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="aboutLiquidDeep" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#031d36" stopOpacity="0.92" />
                  <stop offset="55%" stopColor="#063459" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#08446c" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="aboutLiquidFadeY" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="var(--ab-plate)" stopOpacity="1" />
                  <stop offset="4%" stopColor="var(--ab-plate)" stopOpacity="0.88" />
                  <stop offset="9%" stopColor="var(--ab-plate)" stopOpacity="0.62" />
                  <stop offset="15%" stopColor="var(--ab-plate)" stopOpacity="0.34" />
                  <stop offset="22%" stopColor="var(--ab-plate)" stopOpacity="0.14" />
                  <stop offset="30%" stopColor="var(--ab-plate)" stopOpacity="0.04" />
                  <stop offset="38%" stopColor="var(--ab-plate)" stopOpacity="0" />
                  <stop offset="52%" stopColor="var(--ab-plate)" stopOpacity="0" />
                  <stop offset="60%" stopColor="var(--ab-plate)" stopOpacity="0.04" />
                  <stop offset="68%" stopColor="var(--ab-plate)" stopOpacity="0.14" />
                  <stop offset="76%" stopColor="var(--ab-plate)" stopOpacity="0.34" />
                  <stop offset="84%" stopColor="var(--ab-plate)" stopOpacity="0.62" />
                  <stop offset="91%" stopColor="var(--ab-plate)" stopOpacity="0.86" />
                  <stop offset="96%" stopColor="var(--ab-plate)" stopOpacity="0.97" />
                  <stop offset="100%" stopColor="var(--ab-plate)" stopOpacity="1" />
                </linearGradient>

                <linearGradient id="aboutLiquidFadeX" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--ab-plate)" stopOpacity="1" />
                  <stop offset="2.5%" stopColor="var(--ab-plate)" stopOpacity="0.86" />
                  <stop offset="5.5%" stopColor="var(--ab-plate)" stopOpacity="0.58" />
                  <stop offset="9%" stopColor="var(--ab-plate)" stopOpacity="0.28" />
                  <stop offset="13%" stopColor="var(--ab-plate)" stopOpacity="0.09" />
                  <stop offset="18%" stopColor="var(--ab-plate)" stopOpacity="0.02" />
                  <stop offset="23%" stopColor="var(--ab-plate)" stopOpacity="0" />
                  <stop offset="77%" stopColor="var(--ab-plate)" stopOpacity="0" />
                  <stop offset="82%" stopColor="var(--ab-plate)" stopOpacity="0.02" />
                  <stop offset="87%" stopColor="var(--ab-plate)" stopOpacity="0.09" />
                  <stop offset="91%" stopColor="var(--ab-plate)" stopOpacity="0.28" />
                  <stop offset="94.5%" stopColor="var(--ab-plate)" stopOpacity="0.58" />
                  <stop offset="97.5%" stopColor="var(--ab-plate)" stopOpacity="0.86" />
                  <stop offset="100%" stopColor="var(--ab-plate)" stopOpacity="1" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="1200" height="260" fill="url(#aboutLiquidBase)" />

              <ellipse
                cx="240"
                cy="168"
                rx="320"
                ry="180"
                transform="rotate(-24 240 168)"
                fill="url(#aboutLiquidSheen1)"
              />
              <ellipse
                cx="480"
                cy="38"
                rx="290"
                ry="160"
                transform="rotate(18 480 38)"
                fill="url(#aboutLiquidSheen2)"
              />
              <ellipse
                cx="560"
                cy="202"
                rx="280"
                ry="165"
                transform="rotate(-12 560 202)"
                fill="url(#aboutLiquidDeep)"
              />
              <ellipse
                cx="790"
                cy="82"
                rx="300"
                ry="175"
                transform="rotate(-28 790 82)"
                fill="url(#aboutLiquidSheen2)"
              />
              <ellipse
                cx="980"
                cy="184"
                rx="310"
                ry="170"
                transform="rotate(22 980 184)"
                fill="url(#aboutLiquidSheen1)"
              />
              <ellipse
                cx="145"
                cy="68"
                rx="230"
                ry="140"
                transform="rotate(14 145 68)"
                fill="url(#aboutLiquidDeep)"
              />

              {/* Single seamless full-canvas fades — zero gradient lines, zero hard cutouts */}
              <rect x="0" y="0" width="1200" height="260" fill="url(#aboutLiquidFadeY)" />
              <rect
                className="about-v2-founder-liquid-sides"
                x="0"
                y="0"
                width="1200"
                height="260"
                fill="url(#aboutLiquidFadeX)"
              />
            </svg>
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
