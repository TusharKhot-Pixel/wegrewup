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
          className={`about-v2-founder-section${founderOpen ? " is-open" : ""}`}
          aria-label="About the founder"
        >
          <button
            type="button"
            className={`about-v2-founder-toggle${founderOpen ? " is-open" : ""}`}
            aria-expanded={founderOpen}
            onClick={toggleFounder}
          >
            <span className="about-v2-founder-liquid-bg" aria-hidden="true">
              <svg
                className="about-v2-founder-liquid-svg"
                viewBox="0 0 1200 180"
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

                  <filter id="aboutLiquidFoldBlur" x="-30%" y="-60%" width="160%" height="220%">
                    <feGaussianBlur stdDeviation="24 14" />
                  </filter>

                  <filter id="aboutLiquidEdgeSoft" x="-15%" y="-30%" width="130%" height="160%">
                    <feGaussianBlur stdDeviation="14 3" />
                  </filter>

                  <filter id="aboutLiquidEdgeCrisp" x="-15%" y="-30%" width="130%" height="160%">
                    <feGaussianBlur stdDeviation="4.5 1" />
                  </filter>

                  <linearGradient id="aboutLiquidEdgeFadeX" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#000000" />
                    <stop offset="4%" stopColor="#ffffff" />
                    <stop offset="96%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#000000" />
                  </linearGradient>

                  <mask id="aboutLiquidWaveMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="180">
                    <rect x="0" y="0" width="1200" height="180" fill="#000000" />
                    <path
                      fill="#ffffff"
                      filter="url(#aboutLiquidEdgeSoft)"
                      d="M 62,0
                         C 122,36 16,84 74,132
                         C 104,156 54,172 42,180
                         L 1154,180
                         C 1106,148 1188,96 1126,48
                         C 1098,26 1144,10 1134,0 Z"
                    />
                    <path
                      fill="#ffffff"
                      fillOpacity="0.78"
                      filter="url(#aboutLiquidEdgeCrisp)"
                      d="M 80,0
                         C 134,40 34,88 88,134
                         C 114,156 72,172 60,180
                         L 1132,180
                         C 1090,146 1166,94 1110,46
                         C 1086,24 1124,10 1116,0 Z"
                    />
                    <rect
                      x="0"
                      y="0"
                      width="1200"
                      height="180"
                      fill="url(#aboutLiquidEdgeFadeX)"
                      style={{ mixBlendMode: "multiply" }}
                    />
                  </mask>
                </defs>

                <g mask="url(#aboutLiquidWaveMask)">
                  <rect x="0" y="0" width="1200" height="180" fill="url(#aboutLiquidBase)" />

                  <g filter="url(#aboutLiquidFoldBlur)">
                    <ellipse
                      className="about-liquid-fold is-a"
                      cx="240"
                      cy="120"
                      rx="280"
                      ry="120"
                      transform="rotate(-24 240 120)"
                      fill="url(#aboutLiquidSheen1)"
                    />
                    <ellipse
                      className="about-liquid-fold is-b"
                      cx="480"
                      cy="26"
                      rx="250"
                      ry="105"
                      transform="rotate(18 480 26)"
                      fill="url(#aboutLiquidSheen2)"
                    />
                    <ellipse
                      className="about-liquid-fold is-c"
                      cx="560"
                      cy="142"
                      rx="230"
                      ry="110"
                      transform="rotate(-12 560 142)"
                      fill="url(#aboutLiquidDeep)"
                    />
                    <ellipse
                      className="about-liquid-fold is-d"
                      cx="790"
                      cy="56"
                      rx="260"
                      ry="118"
                      transform="rotate(-28 790 56)"
                      fill="url(#aboutLiquidSheen2)"
                    />
                    <ellipse
                      className="about-liquid-fold is-e"
                      cx="980"
                      cy="128"
                      rx="270"
                      ry="112"
                      transform="rotate(22 980 128)"
                      fill="url(#aboutLiquidSheen1)"
                    />
                    <ellipse
                      className="about-liquid-fold is-f"
                      cx="145"
                      cy="48"
                      rx="190"
                      ry="92"
                      transform="rotate(14 145 48)"
                      fill="url(#aboutLiquidDeep)"
                    />
                  </g>
                </g>
              </svg>
            </span>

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
