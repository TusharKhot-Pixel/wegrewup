import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface IndexAppRow {
  index: string;
  id: string;
  slug?: string;
  locked: boolean;
  title: string;
  summary: string;
  iconSrc?: string;
  previewImage?: string;
}

const INDEX_ROWS: IndexAppRow[] = [
  {
    index: "01",
    id: "dote",
    slug: "dote",
    locked: false,
    title: "DOTe",
    summary: "A calm, dot-matrix file manager for local, network, and cloud storage.",
    iconSrc: "/icons/dote-icon.svg",
    previewImage: "/pills/dote.jpg",
  },
  {
    index: "02",
    id: "locked-02",
    locked: true,
    title: "Coming soon",
    summary: "Details locked until launch.",
  },
  {
    index: "03",
    id: "locked-03",
    locked: true,
    title: "Coming soon",
    summary: "Details locked until launch.",
  },
  {
    index: "04",
    id: "locked-04",
    locked: true,
    title: "Coming soon",
    summary: "Details locked until launch.",
  },
];

function HourglassGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="apps-idx-hourglass"
    >
      <path
        d="M6.75 3.75H17.25M6.75 20.25H17.25M8.25 3.75V6.65C8.25 8.1 8.95 9.45 10.12 10.3L12 11.66L13.88 10.3C15.05 9.45 15.75 8.1 15.75 6.65V3.75M8.25 20.25V17.35C8.25 15.9 8.95 14.55 10.12 13.7L12 12.34L13.88 13.7C15.05 14.55 15.75 15.9 15.75 17.35V20.25"
        stroke="currentColor"
        strokeWidth="1.45"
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
  const [hoveredRow, setHoveredRow] = useState<string | null>(
    initialSlug === "dote" ? "dote" : null,
  );

  useEffect(() => {
    if (initialSlug === "dote") {
      setHoveredRow("dote");
    }
  }, [initialSlug]);

  const reveal = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      className="apps-page apps-idx-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      <div className="apps-idx-shell">
        <motion.header className="apps-idx-header" {...reveal}>
          <h1 className="apps-idx-heading">Apps</h1>
          <span className="apps-idx-count">01 — 04</span>
        </motion.header>

        <div
          className="apps-idx-list"
          onMouseLeave={() => setHoveredRow(null)}
        >
          {INDEX_ROWS.map((row) => {
            const isHovered = hoveredRow === row.id;

            if (row.locked) {
              return (
                <div
                  key={row.id}
                  className={`apps-idx-row is-locked${isHovered ? " is-hovered" : ""}`}
                  onMouseEnter={() => setHoveredRow(row.id)}
                  onMouseLeave={() =>
                    setHoveredRow((prev) => (prev === row.id ? null : prev))
                  }
                  aria-disabled="true"
                >
                  <div className="apps-idx-left">
                    <span className="apps-idx-num">{row.index}</span>
                    <span className="apps-idx-icon-slot is-locked" aria-hidden="true">
                      <HourglassGlyph />
                    </span>
                  </div>

                  <div className="apps-idx-main">
                    <h2 className="apps-idx-title">{row.title}</h2>
                    <p className="apps-idx-summary">{row.summary}</p>
                  </div>

                  <div className="apps-idx-action">
                    <span className="apps-idx-locked-tag">Locked</span>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={row.id}
                type="button"
                className={`apps-idx-row is-live${isHovered ? " is-hovered" : ""}`}
                onMouseEnter={() => setHoveredRow(row.id)}
                onMouseLeave={() =>
                  setHoveredRow((prev) => (prev === row.id ? null : prev))
                }
                onFocus={() => setHoveredRow(row.id)}
                onBlur={() =>
                  setHoveredRow((prev) => (prev === row.id ? null : prev))
                }
                onClick={() => row.slug && onOpenApp(row.slug)}
                aria-label={`Open ${row.title}`}
              >
                <div className="apps-idx-left">
                  <span className="apps-idx-num">{row.index}</span>
                  <span className="apps-idx-icon-slot is-live">
                    <img
                      src={row.iconSrc}
                      alt=""
                      className="apps-idx-icon"
                      data-vt-thumb={row.slug === "dote" ? "" : undefined}
                      style={
                        row.slug === "dote"
                          ? { viewTransitionName: "project-thumb" }
                          : undefined
                      }
                      decoding="async"
                    />
                  </span>
                </div>

                <div className="apps-idx-main">
                  <h2 className="apps-idx-title">{row.title}</h2>
                  <p className="apps-idx-summary">{row.summary}</p>
                </div>

                <div className="apps-idx-action">
                  <span className="apps-idx-open-link">
                    <span>Open</span>
                    <span className="apps-idx-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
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
