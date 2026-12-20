import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface DemoReel {
  id: string;
  label: string;
  src: string;
}

interface AppEntry {
  index: string;
  id: string;
  slug?: string;
  locked: boolean;
  title: string;
  tagline: string;
  category: string;
  platform: string;
  architecture: string;
  status: string;
  iconSrc?: string;
  reels?: DemoReel[];
}

const APP_ENTRIES: AppEntry[] = [
  {
    index: "01",
    id: "dote",
    slug: "dote",
    locked: false,
    title: "DOTe",
    tagline:
      "A file manager with the soul of a dot-matrix display — local storage, network shares, and cloud drives inside one calm, monochrome interface.",
    category: "File Manager",
    platform: "Android",
    architecture: "Local-first · Kotlin",
    status: "In Development",
    iconSrc: "/icons/dote-icon.svg",
    reels: [
      { id: "intro", label: "Overview", src: "/demos/dote/intro.mp4" },
      { id: "search", label: "Search", src: "/demos/dote/search-home.mp4" },
      { id: "insights", label: "Storage", src: "/demos/dote/insights.mp4" },
      { id: "vault", label: "Vault", src: "/demos/dote/secure-vault.mp4" },
    ],
  },
  {
    index: "02",
    id: "locked-02",
    locked: true,
    title: "Coming soon",
    tagline:
      "Currently in the studio. Details, previews, and release notes remain locked until launch.",
    category: "TBA",
    platform: "TBA",
    architecture: "Local-first",
    status: "Locked",
  },
  {
    index: "03",
    id: "locked-03",
    locked: true,
    title: "Coming soon",
    tagline:
      "Currently in the studio. Details, previews, and release notes remain locked until launch.",
    category: "TBA",
    platform: "TBA",
    architecture: "Local-first",
    status: "Locked",
  },
  {
    index: "04",
    id: "locked-04",
    locked: true,
    title: "Coming soon",
    tagline:
      "Currently in the studio. Details, previews, and release notes remain locked until launch.",
    category: "TBA",
    platform: "TBA",
    architecture: "Local-first",
    status: "Locked",
  },
];

function HourglassGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="apps-dir-hourglass"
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
  const initialIdx =
    initialSlug === "dote"
      ? 0
      : Math.max(
          0,
          APP_ENTRIES.findIndex((item) => item.slug === initialSlug),
        );

  const [selectedIdx, setSelectedIdx] = useState<number>(initialIdx);
  const [activeReelIdx, setActiveReelIdx] = useState<number>(0);

  useEffect(() => {
    if (initialSlug) {
      const found = APP_ENTRIES.findIndex((item) => item.slug === initialSlug);
      if (found >= 0) {
        setSelectedIdx(found);
      }
    }
  }, [initialSlug]);

  const activeEntry = APP_ENTRIES[selectedIdx] ?? APP_ENTRIES[0];
  const reels = activeEntry.reels ?? [];
  const activeReel = reels[activeReelIdx] ?? reels[0] ?? null;

  const panelMotion = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -6 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      className="apps-page apps-dir-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      <div className="apps-dir-shell">
        <header className="apps-dir-header">
          <h1 className="apps-dir-heading">Apps</h1>
          <span className="apps-dir-summary">01 active · 03 in progress</span>
        </header>

        <div className="apps-dir-workspace">
          {/* Left Studio Index Rail */}
          <aside className="apps-dir-rail" aria-label="Studio app directory">
            <span className="apps-dir-rail-label">Studio Index</span>

            <nav className="apps-dir-list" aria-label="Select an app">
              {APP_ENTRIES.map((entry, idx) => {
                const isActive = selectedIdx === idx;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    className={`apps-dir-item${isActive ? " is-active" : ""}${
                      entry.locked ? " is-locked" : " is-live"
                    }`}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    <span className="apps-dir-item-leading">
                      {entry.locked ? (
                        <span className="apps-dir-item-icon is-locked">
                          <HourglassGlyph size={16} />
                        </span>
                      ) : (
                        <img
                          src={entry.iconSrc}
                          alt=""
                          className="apps-dir-item-icon is-live"
                          decoding="async"
                        />
                      )}
                      <span className="apps-dir-item-title">{entry.title}</span>
                    </span>

                    <span className="apps-dir-item-meta">
                      {!entry.locked ? (
                        <span className="apps-dir-live-dot" aria-hidden="true" />
                      ) : null}
                      <span className="apps-dir-item-num">{entry.index}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            <p className="apps-dir-rail-note">
              Independent, local-first software built without ads or unnecessary noise.
            </p>
          </aside>

          {/* Right Live Detail Canvas */}
          <div className="apps-dir-canvas" aria-live="polite">
            <AnimatePresence mode="wait">
              {!activeEntry.locked ? (
                <motion.div
                  key={activeEntry.id}
                  className="apps-dir-detail"
                  {...panelMotion}
                >
                  <div className="apps-dir-detail-top">
                    <span className="apps-dir-counter">
                      {activeEntry.index} / {String(APP_ENTRIES.length).padStart(2, "0")}
                    </span>
                    <span className="apps-dir-status-badge is-live">
                      <span className="apps-dir-live-dot" aria-hidden="true" />
                      {activeEntry.status}
                    </span>
                  </div>

                  <div className="apps-dir-hero">
                    <div className="apps-dir-copy-col">
                      <img
                        src={activeEntry.iconSrc}
                        alt={`${activeEntry.title} icon`}
                        className="apps-dir-hero-icon"
                        data-vt-thumb={activeEntry.slug === "dote" ? "" : undefined}
                        style={
                          activeEntry.slug === "dote"
                            ? { viewTransitionName: "project-thumb" }
                            : undefined
                        }
                      />

                      <div className="apps-dir-copy-block">
                        <h2 className="apps-dir-app-title">{activeEntry.title}</h2>
                        <p className="apps-dir-app-tagline">{activeEntry.tagline}</p>
                      </div>

                      <div className="apps-dir-actions">
                        <button
                          type="button"
                          className="apps-dir-primary-btn"
                          onClick={() => activeEntry.slug && onOpenApp(activeEntry.slug)}
                        >
                          <span>Open {activeEntry.title}</span>
                          <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>

                    {activeReel ? (
                      <div className="apps-dir-preview-col">
                        <div
                          className="apps-dir-stage"
                          role="button"
                          tabIndex={0}
                          aria-label={`Open ${activeEntry.title} case study`}
                          onClick={() => activeEntry.slug && onOpenApp(activeEntry.slug)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              if (activeEntry.slug) onOpenApp(activeEntry.slug);
                            }
                          }}
                        >
                          <div className="apps-dir-phone">
                            <span className="apps-dir-phone-notch" aria-hidden="true" />
                            <div className="apps-dir-phone-screen">
                              <video
                                key={activeReel.id}
                                src={activeReel.src}
                                poster="/pills/dote.jpg"
                                autoPlay
                                muted
                                loop
                                playsInline
                              />
                            </div>
                          </div>
                        </div>

                        {reels.length > 1 ? (
                          <div
                            className="apps-dir-reels"
                            role="tablist"
                            aria-label={`${activeEntry.title} preview views`}
                          >
                            {reels.map((reel, idx) => (
                              <button
                                key={reel.id}
                                type="button"
                                role="tab"
                                aria-selected={idx === activeReelIdx}
                                className={`apps-dir-reel-btn${
                                  idx === activeReelIdx ? " is-active" : ""
                                }`}
                                onClick={() => setActiveReelIdx(idx)}
                              >
                                {reel.label}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <dl className="apps-dir-specs">
                    <div className="apps-dir-spec">
                      <dt>Category</dt>
                      <dd>{activeEntry.category}</dd>
                    </div>
                    <div className="apps-dir-spec">
                      <dt>Platform</dt>
                      <dd>{activeEntry.platform}</dd>
                    </div>
                    <div className="apps-dir-spec">
                      <dt>Architecture</dt>
                      <dd>{activeEntry.architecture}</dd>
                    </div>
                    <div className="apps-dir-spec">
                      <dt>Status</dt>
                      <dd>{activeEntry.status}</dd>
                    </div>
                  </dl>
                </motion.div>
              ) : (
                <motion.div
                  key={activeEntry.id}
                  className="apps-dir-detail is-locked"
                  {...panelMotion}
                >
                  <div className="apps-dir-detail-top">
                    <span className="apps-dir-counter">
                      {activeEntry.index} / {String(APP_ENTRIES.length).padStart(2, "0")}
                    </span>
                    <span className="apps-dir-status-badge is-locked">
                      Locked
                    </span>
                  </div>

                  <div className="apps-dir-locked-stage">
                    <div className="apps-dir-locked-crosshair" aria-hidden="true">
                      <span className="apps-dir-locked-icon-box">
                        <HourglassGlyph size={32} />
                      </span>
                    </div>
                    <h2 className="apps-dir-locked-title">Coming soon</h2>
                    <p className="apps-dir-locked-copy">{activeEntry.tagline}</p>
                  </div>

                  <dl className="apps-dir-specs">
                    <div className="apps-dir-spec">
                      <dt>Category</dt>
                      <dd>{activeEntry.category}</dd>
                    </div>
                    <div className="apps-dir-spec">
                      <dt>Platform</dt>
                      <dd>{activeEntry.platform}</dd>
                    </div>
                    <div className="apps-dir-spec">
                      <dt>Architecture</dt>
                      <dd>{activeEntry.architecture}</dd>
                    </div>
                    <div className="apps-dir-spec">
                      <dt>Status</dt>
                      <dd>{activeEntry.status}</dd>
                    </div>
                  </dl>
                </motion.div>
              )}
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
