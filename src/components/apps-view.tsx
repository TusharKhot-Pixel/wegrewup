import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface HubAppCard {
  id: string;
  slug?: string;
  locked: boolean;
  title: string;
  sideCopy: string;
  detailCopy: string;
  iconSrc?: string;
  areaClass: string;
}

const HUB_APPS: HubAppCard[] = [
  {
    id: "dote",
    slug: "dote",
    locked: false,
    title: "DOTe",
    sideCopy: "Dot-matrix file manager for Android.",
    detailCopy:
      "Local storage, network shares, and cloud drives inside one calm, monochrome interface.",
    iconSrc: "/icons/dote-icon.svg",
    areaClass: "is-tl",
  },
  {
    id: "locked-b",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details stay private until release.",
    detailCopy: "Currently in progress. Details stay private until release.",
    areaClass: "is-bl",
  },
  {
    id: "locked-c",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details stay private until release.",
    detailCopy: "Currently in progress. Details stay private until release.",
    areaClass: "is-tr",
  },
  {
    id: "locked-d",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details stay private until release.",
    detailCopy: "Currently in progress. Details stay private until release.",
    areaClass: "is-br",
  },
];

function DoteMark({ size = 54, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="31 36 46 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        className="hub-dote-body"
        d="M 33.55,40.91 A 3.17,2.87 0 0 1 36.71,38.04 L 46.45,38.04 C 49.22,38.04 48.42,41.84 50.80,41.84 L 52.38,41.84 A 2.29,2.08 0 0 1 54.68,43.92 L 54.68,67.09 A 3.17,2.87 0 0 1 51.51,69.96 L 36.71,69.96 A 3.17,2.87 0 0 1 33.55,67.09 Z"
      />
      <path
        className="hub-dote-tile"
        d="M 55.62,43.57 A 3.17,2.87 0 0 1 58.79,40.70 L 71.27,40.70 A 3.17,2.87 0 0 1 74.44,43.57 L 74.44,51.99 A 3.17,2.87 0 0 1 71.27,54.86 L 58.79,54.86 A 3.17,2.87 0 0 1 55.62,51.99 Z"
      />
      <path
        className="hub-dote-tile"
        d="M 55.62,58.67 A 3.17,2.87 0 0 1 58.79,55.80 L 71.27,55.80 A 3.17,2.87 0 0 1 74.44,58.67 L 74.44,67.09 A 3.17,2.87 0 0 1 71.27,69.96 L 58.79,69.96 A 3.17,2.87 0 0 1 55.62,67.09 Z"
      />
      <path
        fill="#f91c23"
        d="M 44.19,48.64 A 4.0,4.0 0 1,0 44.19,56.64 A 4.0,4.0 0 1,0 44.19,48.64 Z"
      />
      <path
        className="hub-dote-dot-bottom"
        d="M 44.19,53.94 A 4.0,4.0 0 1,0 44.19,61.94 A 4.0,4.0 0 1,0 44.19,53.94 Z"
      />
      <path
        fill="#fd919e"
        d="M 41.19,55.29 A 4.0,4.0 0 0,1 47.19,55.29 A 4.0,4.0 0 0,1 41.19,55.29 Z"
      />
    </svg>
  );
}

function HourglassGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="hub-hourglass"
    >
      <path
        d="M6.75 3.75H17.25M6.75 20.25H17.25M8.25 3.75V6.65C8.25 8.1 8.95 9.45 10.12 10.3L12 11.66L13.88 10.3C15.05 9.45 15.75 8.1 15.75 6.65V3.75M8.25 20.25V17.35C8.25 15.9 8.95 14.55 10.12 13.7L12 12.34L13.88 13.7C15.05 14.55 15.75 15.9 15.75 17.35V20.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.25 7.25H13.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

export function AppsView({
  onOpenApp,
  onOpenAbout,
  initialSlug,
}: AppsViewProps) {
  const isReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(
    initialSlug === "dote" ? "dote" : "dote",
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (initialSlug === "dote") {
      setSelectedId("dote");
    }
  }, [initialSlug]);

  const activeId = hoveredId ?? selectedId;
  const activeApp = HUB_APPS.find((item) => item.id === activeId) ?? HUB_APPS[0];

  const cardAnim = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 10, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -6, scale: 0.99 },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      className="apps-page hub-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      <div className="hub-shell">
        <header className="hub-header">
          <h1 className="hub-heading">
            Software built
            <br />
            to stay quiet.
          </h1>
          <div className="hub-header-aside">
            <p className="hub-header-copy">
              Independent, local-first apps engineered without ads, trackers, or unnecessary noise.
            </p>
            <button
              type="button"
              className="hub-top-btn"
              onClick={() => onOpenApp("dote")}
            >
              <span aria-hidden="true">↗</span>
              <span>Explore DOTe</span>
            </button>
          </div>
        </header>

        {/* 4 Outer App Cards + Center Gradient Showcase Stage */}
        <div
          className="hub-grid"
          onMouseLeave={() => setHoveredId(null)}
        >
          {HUB_APPS.map((app) => {
            const isActive = activeId === app.id;
            return (
              <button
                key={app.id}
                type="button"
                className={`hub-side-card ${app.areaClass}${
                  isActive ? " is-active" : ""
                }${app.locked ? " is-locked" : " is-live"}`}
                onMouseEnter={() => setHoveredId(app.id)}
                onFocus={() => setSelectedId(app.id)}
                onClick={() => {
                  setSelectedId(app.id);
                  if (!app.locked && app.slug && selectedId === app.id) {
                    onOpenApp(app.slug);
                  }
                }}
                aria-pressed={isActive}
                aria-label={app.locked ? "Coming soon" : `Inspect ${app.title}`}
              >
                {app.locked ? (
                  <HourglassGlyph size={34} />
                ) : (
                  <DoteMark size={54} className="hub-side-dote-mark" />
                )}
              </button>
            );
          })}

          {/* Center Painterly Gradient Stage with Floating Detail Card */}
          <div className="hub-center-stage" aria-live="polite">
            <div className="hub-gradient-bg" aria-hidden="true" />
            <div className="hub-gradient-matrix" aria-hidden="true" />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeApp.id}
                className={`hub-float-card${activeApp.locked ? " is-locked" : " is-live"}`}
                {...cardAnim}
              >
                {!activeApp.locked ? (
                  <div className="hub-float-clean">
                    <img
                      src={activeApp.iconSrc}
                      alt={`${activeApp.title} icon`}
                      className="hub-float-icon"
                      data-vt-thumb={activeApp.slug === "dote" ? "" : undefined}
                      style={
                        activeApp.slug === "dote"
                          ? { viewTransitionName: "project-thumb" }
                          : undefined
                      }
                      decoding="async"
                    />
                    <h2 className="hub-float-title">{activeApp.title}</h2>
                    <p className="hub-float-desc">{activeApp.detailCopy}</p>
                    <button
                      type="button"
                      className="hub-float-cta"
                      onClick={() => activeApp.slug && onOpenApp(activeApp.slug)}
                    >
                      <span>Open {activeApp.title}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                ) : (
                  <div className="hub-float-locked">
                    <HourglassGlyph size={28} />
                    <h2 className="hub-float-title">Coming soon</h2>
                    <p className="hub-float-desc">{activeApp.detailCopy}</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <NextPageBanner
        href="#/about"
        kicker="NEXT PAGE"
        title="About"
        onNavigate={onOpenAbout}
      />
    </section>
  );
}
