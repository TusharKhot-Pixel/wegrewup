import { useCallback, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT_PROJECTS } from "../content/about";

interface PerspectiveDeckPlate {
  id: string;
  slug: string;
  appIndex: number;
  label: string;
  tag: string;
  src: string;
  pos?: string;
  zoom?: number;
}

const DECK_PLATES: PerspectiveDeckPlate[] = [
  {
    id: "dote-hero",
    slug: "dote",
    appIndex: 0,
    label: "DOTE",
    tag: "[FILE MANAGER]",
    src: "/pills/dote.jpg",
    pos: "center",
  },
  {
    id: "dote-vault",
    slug: "dote",
    appIndex: 0,
    label: "DOTE",
    tag: "[VAULT]",
    src: "/showcase/dote-hardware.jpg",
    pos: "center",
  },
  {
    id: "nto-hero",
    slug: "nto",
    appIndex: 1,
    label: "NTO",
    tag: "[CLOUD AUDIO]",
    src: "/pills/nto.jpg",
    pos: "center",
  },
  {
    id: "nto-dial",
    slug: "nto",
    appIndex: 1,
    label: "NTO",
    tag: "[EQUALIZER]",
    src: "/playground/studio-os.jpg",
    pos: "71% 50%",
    zoom: 1.55,
  },
  {
    id: "gute-hero",
    slug: "gute",
    appIndex: 2,
    label: "GUTE",
    tag: "[RHYTHM LOG]",
    src: "/pills/wegrewup.jpg",
    pos: "center",
  },
  {
    id: "gute-modular",
    slug: "gute",
    appIndex: 2,
    label: "GUTE",
    tag: "[MODULAR]",
    src: "/playground/studio-craft.jpg",
    pos: "center",
  },
  {
    id: "wgu-desk",
    slug: "wegrewup",
    appIndex: 3,
    label: "WEGREWUP",
    tag: "[CRAFT]",
    src: "/showcase/wegrewup-desk.jpg",
    pos: "center",
  },
  {
    id: "wgu-crt",
    slug: "wegrewup",
    appIndex: 3,
    label: "WEGREWUP",
    tag: "[CRT]",
    src: "/showcase/wegrewup-crt.jpg",
    pos: "center",
  },
];

interface HomePerspectiveDeckProps {
  variant: "desktop" | "compact";
  onOpenApp: (slug: string) => void;
  onOpenApps?: () => void;
}

export function HomePerspectiveDeck({
  variant,
  onOpenApp,
  onOpenApps,
}: HomePerspectiveDeckProps) {
  const isReduced = useReducedMotion();
  const [hoveredPlateIdx, setHoveredPlateIdx] = useState<number | null>(null);
  const [selectedPlateIdx, setSelectedPlateIdx] = useState<number>(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const touchStartX = useRef<number | null>(null);

  const activePlateIdx = variant === "desktop" ? (hoveredPlateIdx ?? selectedPlateIdx) : selectedPlateIdx;
  const activePlate = DECK_PLATES[activePlateIdx] ?? DECK_PLATES[0];
  const activeProject = ABOUT_PROJECTS[activePlate.appIndex] ?? ABOUT_PROJECTS[0];

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (variant !== "desktop" || isReduced || e.pointerType === "touch") return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({
        rx: Number((-ny * 4.5).toFixed(2)),
        ry: Number((nx * 6).toFixed(2)),
      });
    },
    [variant, isReduced]
  );

  const handleStagePointerLeave = useCallback(() => {
    setHoveredPlateIdx(null);
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const stepCompact = useCallback((delta: number) => {
    setSelectedPlateIdx((prev) => (prev + delta + DECK_PLATES.length) % DECK_PLATES.length);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (touchStartX.current === null) return;
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const dx = endX - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(dx) < 28) return;
      stepCompact(dx < 0 ? 1 : -1);
    },
    [stepCompact]
  );

  if (variant === "compact") {
    const N = DECK_PLATES.length;

    return (
      <div className="pdeck-wrap is-compact">
        <div
          className="pdeck-stage is-compact"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="pdeck-viewport is-compact">
            <div className="pdeck-rail is-compact">
              {DECK_PLATES.map((plate, idx) => {
                const rel = (idx - selectedPlateIdx + N) % N;
                const isFront = rel === 0;
                const isVisible = rel <= 4;
                const isIncoming = rel === N - 1;

                const x = isIncoming ? -64 : rel * 42 - 44;
                const y = isIncoming ? 18 : rel * -16 + 18;
                const z = isIncoming ? 48 : -rel * 58;
                const scale = isFront ? 1.02 : Math.max(0.76, 1 - rel * 0.06);
                const opacity = isFront ? 1 : isVisible ? Math.max(0.42, 0.96 - rel * 0.14) : 0;

                const style = {
                  ["--tx" as string]: `${x}px`,
                  ["--ty" as string]: `${y}px`,
                  ["--tz" as string]: `${z}px`,
                  ["--ry" as string]: isFront ? "24deg" : "36deg",
                  ["--rx" as string]: "-3deg",
                  ["--rz" as string]: isFront ? "3.5deg" : "6.5deg",
                  ["--sc" as string]: scale,
                  zIndex: isIncoming ? 1 : N - rel + 2,
                  opacity,
                  pointerEvents: isVisible ? "auto" : "none",
                } as CSSProperties;

                return (
                  <button
                    key={plate.id}
                    type="button"
                    className={`pdeck-card is-compact${isFront ? " is-focused" : ""}`}
                    style={style}
                    onClick={() => {
                      if (isFront) {
                        onOpenApp(plate.slug);
                      } else {
                        setSelectedPlateIdx(idx);
                      }
                    }}
                    aria-label={isFront ? `Open ${plate.label}` : `Focus ${plate.label} ${plate.tag}`}
                  >
                    <div className="pdeck-card-head">
                      <span className="pdeck-card-dot" aria-hidden="true" />
                      <span className="pdeck-card-brand">{plate.label}</span>
                      <span className="pdeck-card-sep" aria-hidden="true">•</span>
                      <span className="pdeck-card-tag">{plate.tag}</span>
                    </div>
                    <div className="pdeck-card-media">
                      <img
                        src={plate.src}
                        alt=""
                        style={{
                          objectPosition: plate.pos ?? "center",
                          transform: plate.zoom ? `scale(${plate.zoom})` : undefined,
                          transformOrigin: plate.pos ?? "center",
                        }}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pdeck-compact-hud">
            <div className="pdeck-compact-meta">
              <div className="pdeck-compact-nav">
                <button
                  type="button"
                  className="pdeck-nav-btn"
                  onClick={() => stepCompact(-1)}
                  aria-label="Previous plate"
                >
                  ←
                </button>
                <span className="pdeck-compact-count">
                  {String(selectedPlateIdx + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  className="pdeck-nav-btn"
                  onClick={() => stepCompact(1)}
                  aria-label="Next plate"
                >
                  →
                </button>
              </div>
              <h3 className="pdeck-compact-name">{activeProject.company}</h3>
              <p className="pdeck-compact-desc">{activeProject.title}</p>
            </div>

            <div className="pdeck-compact-actions">
              <button
                type="button"
                className="pdeck-explore-btn"
                onClick={() => onOpenApp(activeProject.slug)}
              >
                <span>Open {activeProject.company}</span>
                <span aria-hidden="true">↗</span>
              </button>
              {onOpenApps ? (
                <button
                  type="button"
                  className="pdeck-all-btn"
                  onClick={onOpenApps}
                >
                  All apps →
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="desk-prod-section pdeck-desktop-section" aria-label="Selected apps">
      <div className="desk-prod-head-row">
        <h2 className="mobile-section-heading">Apps we build.</h2>
        {onOpenApps ? (
          <button
            type="button"
            className="mobile-cta-link home-ed-head-action"
            onClick={onOpenApps}
          >
            Open Apps view →
          </button>
        ) : null}
      </div>

      <div
        className="pdeck-stage is-desktop"
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
      >
        <div className="pdeck-viewport is-desktop">
          <div
            className="pdeck-camera"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <div className="pdeck-rail is-desktop">
              {DECK_PLATES.map((plate, idx) => {
                const offset = idx - (DECK_PLATES.length - 1) / 2;
                const isFocused = hoveredPlateIdx === idx;
                const hasHover = hoveredPlateIdx !== null;
                const isBefore = hasHover && idx < hoveredPlateIdx;
                const isAfter = hasHover && idx > hoveredPlateIdx;
                const isAppHighlighted = activePlate.slug === plate.slug;

                const shiftX = isBefore ? -44 : isAfter ? 28 : 0;
                const shiftY = isFocused ? -20 : 0;
                const shiftZ = isFocused ? 115 : hasHover ? -16 : 0;

                const style = {
                  ["--offset" as string]: offset,
                  ["--sx" as string]: `${shiftX}px`,
                  ["--sy" as string]: `${shiftY}px`,
                  ["--sz" as string]: `${shiftZ}px`,
                  ["--ry" as string]: isFocused ? "16deg" : "41deg",
                  ["--rx" as string]: isFocused ? "0deg" : "-4deg",
                  ["--rz" as string]: isFocused ? "1.5deg" : "6.8deg",
                  ["--sc" as string]: isFocused ? 1.07 : hasHover ? 0.97 : 1,
                  zIndex: isFocused ? 40 : 20 - idx,
                } as CSSProperties;

                return (
                  <a
                    key={plate.id}
                    href={`#/apps/${plate.slug}`}
                    className={`pdeck-card is-desktop${isFocused ? " is-focused" : ""}${isAppHighlighted && !hasHover ? " is-selected-app" : ""}`}
                    style={style}
                    onPointerEnter={() => {
                      setHoveredPlateIdx(idx);
                      setSelectedPlateIdx(idx);
                    }}
                    onFocus={() => {
                      setHoveredPlateIdx(idx);
                      setSelectedPlateIdx(idx);
                    }}
                    onBlur={() => setHoveredPlateIdx(null)}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenApp(plate.slug);
                    }}
                    aria-label={`${plate.label} ${plate.tag} — ${ABOUT_PROJECTS[plate.appIndex]?.title ?? ""}`}
                  >
                    <div className="pdeck-card-head">
                      <span className="pdeck-card-dot" aria-hidden="true" />
                      <span className="pdeck-card-brand">{plate.label}</span>
                      <span className="pdeck-card-sep" aria-hidden="true">•</span>
                      <span className="pdeck-card-tag">{plate.tag}</span>
                    </div>
                    <div className="pdeck-card-media">
                      <img
                        src={plate.src}
                        alt=""
                        style={{
                          objectPosition: plate.pos ?? "center",
                          transform: plate.zoom ? `scale(${plate.zoom})` : undefined,
                          transformOrigin: plate.pos ?? "center",
                        }}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pdeck-desktop-hud">
          <div className="pdeck-hud-tabs" role="tablist" aria-label="Select app">
            {ABOUT_PROJECTS.map((project, appIdx) => {
              const firstPlate = DECK_PLATES.findIndex((p) => p.slug === project.slug);
              const isActive = activeProject.slug === project.slug;
              return (
                <button
                  key={project.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`pdeck-hud-tab${isActive ? " is-active" : ""}`}
                  onPointerEnter={() => {
                    if (firstPlate >= 0) {
                      setSelectedPlateIdx(firstPlate);
                      setHoveredPlateIdx(firstPlate);
                    }
                  }}
                  onClick={() => {
                    if (firstPlate >= 0) setSelectedPlateIdx(firstPlate);
                    onOpenApp(project.slug);
                  }}
                >
                  <span className="pdeck-hud-tab-num">{String(appIdx + 1).padStart(2, "0")}</span>
                  <span className="pdeck-hud-tab-name">{project.company}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.slug}
              className="pdeck-hud-copy"
              initial={isReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="pdeck-hud-title">{activeProject.company}</span>
              <span className="pdeck-hud-divider" aria-hidden="true" />
              <span className="pdeck-hud-desc">{activeProject.title}</span>
              <button
                type="button"
                className="pdeck-explore-btn"
                onClick={() => onOpenApp(activeProject.slug)}
              >
                <span>Explore app</span>
                <span aria-hidden="true">↗</span>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
