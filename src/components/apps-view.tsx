import { useEffect, useState } from "react";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface CatalogueTile {
  index: string;
  num: number;
  id: string;
  slug?: string;
  locked: boolean;
  areaClass: string;
  category: string;
  title: string;
  summary: string;
  previewSrc: string;
  badgeSrc?: string;
  blurColorBg: string;
}

const CATALOGUE_TILES: CatalogueTile[] = [
  {
    index: "01",
    num: 1,
    id: "dote",
    slug: "dote",
    locked: false,
    areaClass: "is-tile-1",
    category: "android",
    title: "DOTe",
    summary:
      "An independent file manager with the soul of a dot-matrix display — local storage, network shares, and cloud drives inside one calm, monochrome interface.",
    previewSrc: "/showcase/dote-hardware.jpg",
    badgeSrc: "/icons/dote-icon.svg",
    blurColorBg: "#dfe3e8",
  },
  {
    index: "02",
    num: 2,
    id: "locked-02",
    locked: true,
    areaClass: "is-tile-2",
    category: "incoming",
    title: "Coming soon",
    summary: "Currently in the lab. App details remain locked until release.",
    previewSrc: "/pills/nto.jpg",
    blurColorBg: "#cfd8e3",
  },
  {
    index: "03",
    num: 3,
    id: "locked-03",
    locked: true,
    areaClass: "is-tile-3",
    category: "incoming",
    title: "Coming soon",
    summary: "Currently in the lab. App details remain locked until release.",
    previewSrc: "/playground/exploded-hardware.jpg",
    blurColorBg: "#dcd8d2",
  },
  {
    index: "04",
    num: 4,
    id: "locked-04",
    locked: true,
    areaClass: "is-tile-4",
    category: "incoming",
    title: "Coming soon",
    summary: "Currently in the lab. App details remain locked until release.",
    previewSrc: "/showcase/wegrewup-desk.jpg",
    blurColorBg: "#d5d8dc",
  },
];

const DOTE_NOTES = [
  { year: "UI", title: "Monochrome dot-matrix storage ring and calm navigation" },
  { year: "NET", title: "Local storage alongside Google Drive, Dropbox, FTP, SFTP & SMB" },
  { year: "PRIV", title: "Built-in private vault, app lock, and zero telemetry or ads" },
  { year: "FAST", title: "Kotlin native with Room caching and baseline-profiled startup" },
];

export function AppsView({
  onOpenApp,
  onOpenAbout,
  initialSlug,
}: AppsViewProps) {
  const initialIdx = initialSlug === "dote" ? 0 : null;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(initialIdx);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(initialIdx);

  useEffect(() => {
    if (initialSlug === "dote") {
      setPinnedIdx(0);
    }
  }, [initialSlug]);

  const activeIdx = hoveredIdx ?? pinnedIdx;
  const activeTile = activeIdx !== null ? CATALOGUE_TILES[activeIdx] : null;

  return (
    <section
      className="apps-page apps-cat-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      {/* Inline SVG silver-emboss filter matching tactile stamped plate aesthetic */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute", pointerEvents: "none" }}
      >
        <defs>
          <filter id="apps-silver-emboss" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" result="gray" />
            <feComponentTransfer in="gray" result="bright">
              <feFuncR type="linear" slope="1.08" intercept="0.06" />
              <feFuncG type="linear" slope="1.08" intercept="0.06" />
              <feFuncB type="linear" slope="1.12" intercept="0.08" />
            </feComponentTransfer>
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#182234" floodOpacity="0.14" />
          </filter>
        </defs>
      </svg>

      <div className="apps-cat-shell">
        <div className="apps-cat-grid" onMouseLeave={() => setHoveredIdx(null)}>
          {/* Info Reader Card — pastel sky blue in Light mode, rich slate blue in Dark mode */}
          <aside className="apps-cat-read" aria-live="polite">
            <div className="apps-cat-read-top">
              <span className="apps-cat-read-tag">
                {activeTile ? activeTile.category : "apps"}
              </span>
              <span className="apps-cat-read-count">
                {activeTile
                  ? `${activeTile.index} / ${String(CATALOGUE_TILES.length).padStart(2, "0")}`
                  : `${String(CATALOGUE_TILES.length).padStart(2, "0")} items`}
              </span>
            </div>

            <div className="apps-cat-read-body" key={activeTile ? activeTile.id : "rest"}>
              <h1 className="apps-cat-read-title">
                {activeTile ? activeTile.title : "wegrewup apps"}
              </h1>
              <p className="apps-cat-read-copy">
                {activeTile
                  ? activeTile.summary
                  : "Hover on a tile to inspect it."}
              </p>
              {activeTile && !activeTile.locked && activeTile.slug ? (
                <button
                  type="button"
                  className="apps-cat-read-btn"
                  onClick={() => onOpenApp(activeTile.slug!)}
                >
                  Open {activeTile.title} ↗
                </button>
              ) : null}
            </div>
          </aside>

          {/* 4 Interactive Bento Plates */}
          {CATALOGUE_TILES.map((tile, idx) => {
            const isPicked = activeIdx === idx;
            return (
              <button
                key={tile.id}
                type="button"
                className={`apps-plate ${tile.areaClass}${isPicked ? " is-on" : ""}${
                  tile.locked ? " is-locked" : ""
                }`}
                aria-label={tile.locked ? "Coming soon" : `Inspect and open ${tile.title}`}
                aria-disabled={tile.locked ? undefined : false}
                data-vt-thumb={tile.slug === "dote" ? "" : undefined}
                style={
                  tile.slug === "dote"
                    ? { viewTransitionName: "project-thumb" }
                    : undefined
                }
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                onClick={() => {
                  const isTouch =
                    typeof window !== "undefined" &&
                    window.matchMedia("(max-width: 768px), (hover: none)").matches;

                  if (tile.locked) {
                    setPinnedIdx(idx);
                    return;
                  }

                  if (isTouch && pinnedIdx !== idx) {
                    setPinnedIdx(idx);
                    return;
                  }

                  if (tile.slug) {
                    onOpenApp(tile.slug);
                  }
                }}
              >
                <span className="apps-plate-art" aria-hidden="true">
                  {tile.locked ? (
                    <span
                      className="apps-plate-locked-blur"
                      style={{ backgroundColor: tile.blurColorBg }}
                    >
                      <img src={tile.previewSrc} alt="" decoding="async" />
                    </span>
                  ) : (
                    <>
                      <span className="apps-plate-layer is-silver">
                        <img
                          src={tile.previewSrc}
                          alt=""
                          className="apps-plate-photo"
                          decoding="async"
                        />
                        {tile.badgeSrc ? (
                          <img
                            src={tile.badgeSrc}
                            alt=""
                            className="apps-plate-badge"
                          />
                        ) : null}
                      </span>
                      <span className="apps-plate-layer is-color">
                        <img
                          src={tile.previewSrc}
                          alt=""
                          className="apps-plate-photo"
                          decoding="async"
                        />
                        {tile.badgeSrc ? (
                          <img
                            src={tile.badgeSrc}
                            alt=""
                            className="apps-plate-badge"
                          />
                        ) : null}
                      </span>
                    </>
                  )}
                </span>

                {tile.locked ? (
                  <span className="apps-plate-soon-pill" aria-hidden="true">
                    Coming soon
                  </span>
                ) : null}

                <span className="apps-plate-num" aria-hidden="true">
                  {tile.num}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hairline index list inspired by christina-lu.com/about lower rows (DOTe highlights only) */}
        <div className="apps-cat-specs">
          <div className="apps-cat-specs-label">dote index</div>
          <ul className="apps-cat-specs-list">
            {DOTE_NOTES.map((row) => (
              <li key={row.year} className="apps-cat-specs-row">
                <span className="apps-cat-specs-key">{row.year}</span>
                <span className="apps-cat-specs-val">{row.title}</span>
              </li>
            ))}
          </ul>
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
