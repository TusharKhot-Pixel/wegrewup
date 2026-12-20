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
  status: string;
  platform: string;
  highlights?: string[];
  iconSrc?: string;
  areaClass: string;
}

const HUB_APPS: HubAppCard[] = [
  {
    id: "dote",
    slug: "dote",
    locked: false,
    title: "DOTe",
    sideCopy: "A calm, dot-matrix file manager for local, network, and cloud storage.",
    detailCopy:
      "Fast, quiet, and local-first. Built with a dot-matrix interface and zero ads or trackers.",
    status: "In Development",
    platform: "Android",
    highlights: [
      "Local storage, SD card & USB drives",
      "Google Drive, Dropbox, FTP, SFTP & SMB",
      "Private vault & built-in app lock",
      "Native Kotlin · offline-first architecture",
    ],
    iconSrc: "/icons/dote-icon.svg",
    areaClass: "is-tl",
  },
  {
    id: "locked-b",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details locked until launch.",
    detailCopy:
      "Currently in the studio. Details, previews, and release notes remain locked until launch.",
    status: "Locked",
    platform: "TBA",
    areaClass: "is-bl",
  },
  {
    id: "locked-c",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details locked until launch.",
    detailCopy:
      "Currently in the studio. Details, previews, and release notes remain locked until launch.",
    status: "Locked",
    platform: "TBA",
    areaClass: "is-tr",
  },
  {
    id: "locked-d",
    locked: true,
    title: "Coming soon",
    sideCopy: "Details locked until launch.",
    detailCopy:
      "Currently in the studio. Details, previews, and release notes remain locked until launch.",
    status: "Locked",
    platform: "TBA",
    areaClass: "is-br",
  },
];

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

function CheckGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.2L6.6 11.3L12.5 4.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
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
                <span className="hub-side-top">
                  {app.iconSrc ? (
                    <img
                      src={app.iconSrc}
                      alt=""
                      className="hub-side-icon"
                      decoding="async"
                    />
                  ) : (
                    <span className="hub-side-icon-box" aria-hidden="true">
                      <HourglassGlyph size={18} />
                    </span>
                  )}
                </span>

                <span className="hub-side-body">
                  <span className="hub-side-title">{app.title}</span>
                  <span className="hub-side-copy">{app.sideCopy}</span>
                </span>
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
                  <>
                    <div className="hub-float-head">
                      <div className="hub-float-brand">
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
                        <div className="hub-float-titles">
                          <h2 className="hub-float-title">{activeApp.title}</h2>
                          <span className="hub-float-sub">{activeApp.platform}</span>
                        </div>
                      </div>

                      <span className="hub-float-status">
                        <span className="hub-live-dot" aria-hidden="true" />
                        <span>{activeApp.status}</span>
                      </span>
                    </div>

                    <p className="hub-float-desc">{activeApp.detailCopy}</p>

                    {activeApp.highlights ? (
                      <ul className="hub-float-list">
                        {activeApp.highlights.map((item) => (
                          <li key={item} className="hub-float-list-item">
                            <span className="hub-check" aria-hidden="true">
                              <CheckGlyph />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="hub-float-foot">
                      <button
                        type="button"
                        className="hub-float-cta"
                        onClick={() => activeApp.slug && onOpenApp(activeApp.slug)}
                      >
                        <span>Open {activeApp.title}</span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="hub-float-locked">
                    <span className="hub-float-lock-icon" aria-hidden="true">
                      <HourglassGlyph size={28} />
                    </span>
                    <h2 className="hub-float-title">Coming soon</h2>
                    <p className="hub-float-desc">{activeApp.detailCopy}</p>
                    <span className="hub-float-lock-tag">Locked</span>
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
