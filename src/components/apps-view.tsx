import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface StageApp {
  id: string;
  slug?: string;
  locked: boolean;
  hoverName: string;
  iconSrc?: string;
  orbVariant?: "orb-a" | "orb-b" | "orb-c";
}

const STAGE_APPS: StageApp[] = [
  {
    id: "dote",
    slug: "dote",
    locked: false,
    hoverName: "DOTe",
    iconSrc: "/icons/dote-icon.svg",
  },
  {
    id: "locked-1",
    locked: true,
    hoverName: "LOCKED",
    orbVariant: "orb-a",
  },
  {
    id: "locked-2",
    locked: true,
    hoverName: "LOCKED",
    orbVariant: "orb-b",
  },
  {
    id: "locked-3",
    locked: true,
    hoverName: "LOCKED",
    orbVariant: "orb-c",
  },
];

function LockBadgeIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.75 7V5.25C4.75 3.455 6.205 2 8 2C9.795 2 11.25 3.455 11.25 5.25V7"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <rect
        x="3.25"
        y="7"
        width="9.5"
        height="7"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.65"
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
  const [hoveredId, setHoveredId] = useState<string | null>(
    initialSlug === "dote" ? "dote" : null,
  );

  useEffect(() => {
    if (initialSlug === "dote") {
      setHoveredId("dote");
    }
  }, [initialSlug]);

  const activeApp = STAGE_APPS.find((item) => item.id === hoveredId) ?? null;

  return (
    <section
      className="apps-page apps-dot-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      {/* Top ~30% CMF-inspired dotted grid band */}
      <div className="apps-dot-top">
        <div className="apps-dot-grid-layer" aria-hidden="true" />

        <div
          className="apps-dot-row"
          onMouseLeave={() => setHoveredId(null)}
          role="list"
          aria-label="Studio apps"
        >
          {STAGE_APPS.map((app) => {
            const isHovered = hoveredId === app.id;

            if (app.locked) {
              return (
                <div
                  key={app.id}
                  role="listitem"
                  className="apps-dot-slot"
                >
                  <button
                    type="button"
                    className={`apps-dot-trigger is-locked${
                      isHovered ? " is-hovered" : ""
                    }`}
                    aria-label="Locked upcoming app"
                    onMouseEnter={() => setHoveredId(app.id)}
                    onFocus={() => setHoveredId(app.id)}
                    onBlur={() =>
                      setHoveredId((prev) => (prev === app.id ? null : prev))
                    }
                    onClick={() => setHoveredId(app.id)}
                  >
                    <span
                      className={`apps-marble-orb ${app.orbVariant ?? "orb-a"}`}
                      aria-hidden="true"
                    >
                      <span className="apps-marble-swirl is-primary" />
                      <span className="apps-marble-swirl is-secondary" />
                      <span className="apps-marble-gloss" />
                    </span>

                    <span className="apps-dot-lock" aria-hidden="true">
                      <LockBadgeIcon />
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div
                key={app.id}
                role="listitem"
                className="apps-dot-slot"
              >
                <button
                  type="button"
                  className={`apps-dot-trigger is-live${
                    isHovered ? " is-hovered" : ""
                  }`}
                  aria-label={`Open ${app.hoverName}`}
                  onMouseEnter={() => setHoveredId(app.id)}
                  onFocus={() => setHoveredId(app.id)}
                  onBlur={() =>
                    setHoveredId((prev) => (prev === app.id ? null : prev))
                  }
                  onClick={() => app.slug && onOpenApp(app.slug)}
                >
                  <span className="apps-dote-orb">
                    <img
                      src={app.iconSrc}
                      alt={`${app.hoverName} app icon`}
                      className="apps-dote-img"
                      data-vt-thumb={app.slug === "dote" ? "" : undefined}
                      style={
                        app.slug === "dote"
                          ? { viewTransitionName: "project-thumb" }
                          : undefined
                      }
                      decoding="async"
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lower ~70% calm empty gray canvas revealing only the hovered app name in dotted font */}
      <div className="apps-dot-canvas" aria-live="polite">
        <AnimatePresence mode="wait">
          {activeApp ? (
            <motion.span
              key={activeApp.id}
              className={`apps-dot-name${activeApp.locked ? " is-locked" : ""}`}
              initial={isReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={isReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeApp.hoverName}
            </motion.span>
          ) : null}
        </AnimatePresence>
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
