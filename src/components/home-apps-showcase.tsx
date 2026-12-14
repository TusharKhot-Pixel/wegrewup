import { useEffect, useRef, useState } from "react";

interface CollageSlot {
  slot: number; // 0..8 inside the 3x3 sub-grid
  kind: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  objectPosition?: string;
}

interface HomeAppEntry {
  num: string;
  slug: string;
  name: string;
  subtitle: string;
  mainKind: "image" | "video";
  mainSrc: string;
  mainPoster?: string;
  mainAlt: string;
  slots: CollageSlot[];
}

const HOME_APPS: HomeAppEntry[] = [
  {
    num: "01",
    slug: "dote",
    name: "DOTe",
    subtitle: "ANDROID · FILE MANAGER",
    mainKind: "video",
    mainSrc: "/demos/dote/intro.mp4",
    mainPoster: "/showcase/dote-hardware.jpg",
    mainAlt: "DOTe dot-matrix file manager live interface",
    slots: [
      {
        slot: 0,
        kind: "video",
        src: "/demos/dote/search-home.mp4",
        poster: "/pills/dote.jpg",
        alt: "DOTe home storage search",
      },
      {
        slot: 4,
        kind: "video",
        src: "/demos/dote/insights.mp4",
        poster: "/showcase/dote-hardware.jpg",
        alt: "DOTe dot-matrix storage ring",
      },
      {
        slot: 8,
        kind: "video",
        src: "/demos/dote/secure-vault.mp4",
        poster: "/pills/dote.jpg",
        alt: "DOTe encrypted private vault",
      },
    ],
  },
  {
    num: "02",
    slug: "nto",
    name: "NTO",
    subtitle: "ANDROID · AUDIO PLAYER",
    mainKind: "image",
    mainSrc: "/pills/nto.jpg",
    mainAlt: "NTO horizon atmosphere",
    slots: [
      {
        slot: 2,
        kind: "image",
        src: "/playground/studio-os.jpg",
        alt: "NTO Studio EQ sliders",
        objectPosition: "71% 48%",
      },
      {
        slot: 3,
        kind: "image",
        src: "/playground/tactile-dial.jpg",
        alt: "NTO tactile hardware dial",
      },
      {
        slot: 7,
        kind: "image",
        src: "/playground/studio-craft.jpg",
        alt: "NTO quiet minimalist surface",
      },
    ],
  },
  {
    num: "03",
    slug: "gute",
    name: "GUTe",
    subtitle: "ANDROID · WELLNESS",
    mainKind: "image",
    mainSrc: "/playground/exploded-hardware.jpg",
    mainAlt: "GUTe precision calm system",
    slots: [
      {
        slot: 1,
        kind: "image",
        src: "/pills/wegrewup.jpg",
        alt: "GUTe daylight sanctuary aesthetic",
      },
      {
        slot: 3,
        kind: "image",
        src: "/pills/dote.jpg",
        alt: "GUTe architectural concrete texture",
      },
      {
        slot: 5,
        kind: "image",
        src: "/playground/studio-craft.jpg",
        alt: "GUTe serene studio form",
      },
      {
        slot: 6,
        kind: "image",
        src: "/showcase/dote-hardware.jpg",
        alt: "GUTe dark slate hardware surface",
      },
    ],
  },
  {
    num: "04",
    slug: "wegrewup",
    name: "wegrewup",
    subtitle: "WEB · STUDIO ARCHIVE",
    mainKind: "image",
    mainSrc: "/showcase/wegrewup-desk.jpg",
    mainAlt: "wegrewup studio workstation and grid system",
    slots: [
      {
        slot: 0,
        kind: "image",
        src: "/showcase/wegrewup-crt.jpg",
        alt: "wegrewup amber CRT calibration specimen",
      },
      {
        slot: 2,
        kind: "image",
        src: "/team-studio.jpg",
        alt: "wegrewup studio room",
      },
      {
        slot: 4,
        kind: "image",
        src: "/pills/wegrewup.jpg",
        alt: "wegrewup sunlit gallery wall",
      },
      {
        slot: 7,
        kind: "image",
        src: "/playground/tactile-dial.jpg",
        alt: "wegrewup physical industrial prototype",
      },
    ],
  },
];

interface HomeAppsShowcaseProps {
  variant: "desktop" | "compact";
  onOpenApp: (slug: string) => void;
  onOpenApps?: () => void;
}

export function HomeAppsShowcase({
  variant,
  onOpenApp,
  onOpenApps,
}: HomeAppsShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manualJumpLockUntil = useRef<number>(0);
  const [activeAppIdx, setActiveAppIdx] = useState(0);
  const [headingOpacity, setHeadingOpacity] = useState(1);
  const [stageProgress, setStageProgress] = useState(0);
  const [visibleCells, setVisibleCells] = useState(3);

  useEffect(() => {
    if (variant !== "desktop") return;

    let rafId = 0;
    const updateFromScroll = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const maxTravel = Math.max(1, el.offsetHeight - vh);
      const progress = Math.min(1, Math.max(0, -rect.top / maxTravel));

      const isLockedByClick = performance.now() < manualJumpLockUntil.current;

      // Phase 0 (0.00 -> 0.14): Intro heading "Apps we build"
      if (!isLockedByClick) {
        if (progress < 0.13) {
          const t = progress / 0.13;
          setHeadingOpacity(Math.max(0, 1 - t * 1.15));
          setStageProgress(Math.min(1, Math.max(0, (t - 0.35) / 0.65)));
        } else {
          setHeadingOpacity(0);
          setStageProgress(1);
        }

        // Phases 1..4 mapped evenly across the pinned runway (0.12 -> 1.00)
        const appWindowStart = 0.12;
        const normalized = Math.min(
          0.9999,
          Math.max(0, (progress - appWindowStart) / (1 - appWindowStart)),
        );
        const rawIdx = normalized * HOME_APPS.length;
        const idx = Math.min(HOME_APPS.length - 1, Math.floor(rawIdx));
        const localProgress = rawIdx - idx;

        setActiveAppIdx(idx);
        const slotCount = HOME_APPS[idx]?.slots.length ?? 3;
        const revealed = Math.min(
          slotCount,
          Math.max(1, Math.floor(localProgress * (slotCount + 1.15)) + 1),
        );
        setVisibleCells(revealed);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [variant]);

  const activeApp = HOME_APPS[activeAppIdx] ?? HOME_APPS[0];

  const jumpToApp = (idx: number) => {
    manualJumpLockUntil.current = performance.now() + 950;
    setActiveAppIdx(idx);
    setHeadingOpacity(0);
    setStageProgress(1);
    setVisibleCells(HOME_APPS[idx]?.slots.length ?? 4);

    if (variant !== "desktop" || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const absTop = window.scrollY + rect.top;
    const vh = window.innerHeight || 800;
    const maxTravel = Math.max(1, sectionRef.current.offsetHeight - vh);
    const appWindowStart = 0.12;
    const targetNorm = (idx + 0.38) / HOME_APPS.length;
    const targetProgress = appWindowStart + targetNorm * (1 - appWindowStart);
    window.scrollTo({
      top: Math.round(absTop + targetProgress * maxTravel),
      behavior: "smooth",
    });
  };

  if (variant === "compact") {
    return (
      <section className="prod-wrap is-compact" aria-label="Apps we build">
        <div className="prod-sticky">
          <h2 className="prod-heading">Apps we build</h2>

          <div className="prod-mobile-list">
            {HOME_APPS.map((app) => {
              const slotMap = new Map(app.slots.map((s) => [s.slot, s]));
              return (
                <article key={app.slug} className="prod-m-card">
                  <button
                    type="button"
                    className="prod-m-link"
                    onClick={() => onOpenApp(app.slug)}
                  >
                    <div className="prod-m-head">
                      <span className="prod-m-num">{app.num}</span>
                      <h3 className="prod-m-name">{app.name}</h3>
                      <span className="prod-m-cta">Explore →</span>
                    </div>

                    <div className="prod-m-visual" aria-hidden="true">
                      <div className="prod-m-main">
                        {app.mainKind === "video" ? (
                          <video
                            src={app.mainSrc}
                            poster={app.mainPoster}
                            autoPlay
                            muted
                            loop
                            playsInline
                          />
                        ) : (
                          <img src={app.mainSrc} alt="" loading="lazy" />
                        )}
                      </div>

                      <div className="prod-m-sub">
                        {Array.from({ length: 9 }, (_, slotIdx) => {
                          const cell = slotMap.get(slotIdx);
                          return (
                            <div key={slotIdx} className="prod-m-cell">
                              {cell ? (
                                cell.kind === "video" ? (
                                  <video
                                    src={cell.src}
                                    poster={cell.poster}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                  />
                                ) : (
                                  <img
                                    src={cell.src}
                                    alt=""
                                    loading="lazy"
                                    style={
                                      cell.objectPosition
                                        ? { objectPosition: cell.objectPosition }
                                        : undefined
                                    }
                                  />
                                )
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {onOpenApps ? (
          <div className="prod-more-wrap">
            <button type="button" className="prod-more-btn" onClick={onOpenApps}>
              More projects →
            </button>
          </div>
        ) : null}
      </section>
    );
  }

  const slotMap = new Map(activeApp.slots.map((s) => [s.slot, s]));
  const slotOrderMap = new Map(activeApp.slots.map((s, order) => [s.slot, order]));

  return (
    <>
      <section
        ref={sectionRef}
        id="prodSection"
        className="prod-wrap"
        aria-label="Apps we build"
      >
        <div className="prod-sticky">
          <h2
            id="prodHeading"
            className="prod-heading"
            style={{
              opacity: headingOpacity,
              transform: `translate3d(0, ${(1 - headingOpacity) * -28}px, 0) scale(${
                1 - (1 - headingOpacity) * 0.04
              })`,
            }}
          >
            Apps we build
          </h2>

          <div
            className="prod-grid"
            style={{
              opacity: stageProgress,
              transform: `translate3d(0, ${(1 - stageProgress) * 44}px, 0) scale(${
                0.97 + stageProgress * 0.03
              })`,
            }}
          >
            <div className="prod-info">
              <span className="prod-eyebrow">
                {activeApp.num} · {activeApp.subtitle}
              </span>

              <button
                id="prodName"
                type="button"
                className="prod-name"
                onClick={() => onOpenApp(activeApp.slug)}
              >
                <span>{activeApp.name}</span>
                <span className="prod-name-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>

              <div className="prod-step-nav" role="tablist" aria-label="Select featured app">
                {HOME_APPS.map((app, idx) => (
                  <button
                    key={app.slug}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeAppIdx}
                    className={`prod-step-pill${idx === activeAppIdx ? " is-active" : ""}`}
                    onClick={() => jumpToApp(idx)}
                  >
                    <span>{app.num}</span>
                    <span>{app.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              id="prodVisual"
              type="button"
              className="prod-visual"
              onClick={() => onOpenApp(activeApp.slug)}
              aria-label={`Open ${activeApp.name}`}
            >
              <div className="prod-main-img">
                {HOME_APPS.map((app, idx) =>
                  app.mainKind === "video" ? (
                    <video
                      key={app.slug}
                      src={app.mainSrc}
                      poster={app.mainPoster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className={`prod-media-layer${idx === activeAppIdx ? " is-active" : ""}`}
                    />
                  ) : (
                    <img
                      key={app.slug}
                      src={app.mainSrc}
                      alt={app.mainAlt}
                      className={`prod-media-layer${idx === activeAppIdx ? " is-active" : ""}`}
                    />
                  ),
                )}
              </div>

              <div id="prodSubGrid" className="prod-sub-grid" aria-hidden="true">
                {Array.from({ length: 9 }, (_, slotIdx) => {
                  const cell = slotMap.get(slotIdx);
                  const revealOrder = slotOrderMap.get(slotIdx) ?? 99;
                  const isCellVisible = Boolean(cell) && revealOrder < visibleCells;
                  return (
                    <div
                      key={slotIdx}
                      className={`prod-cell${isCellVisible ? " is-visible" : ""}`}
                      data-slot={slotIdx}
                    >
                      {cell ? (
                        cell.kind === "video" ? (
                          <video
                            key={cell.src}
                            src={cell.src}
                            poster={cell.poster}
                            autoPlay
                            muted
                            loop
                            playsInline
                          />
                        ) : (
                          <img
                            key={cell.src}
                            src={cell.src}
                            alt=""
                            style={
                              cell.objectPosition
                                ? { objectPosition: cell.objectPosition }
                                : undefined
                            }
                          />
                        )
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </button>
          </div>
        </div>
      </section>

      {onOpenApps ? (
        <div className="prod-more-wrap">
          <button type="button" className="prod-more-btn" onClick={onOpenApps}>
            More projects →
          </button>
        </div>
      ) : null}
    </>
  );
}
