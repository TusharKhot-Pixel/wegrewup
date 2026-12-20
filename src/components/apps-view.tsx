import { useEffect, useRef, useState } from "react";
import { NextPageBanner } from "./next-page-banner";

interface AppsViewProps {
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
  initialSlug?: string | null;
}

interface CartridgeApp {
  id: string;
  slug?: string;
  locked: boolean;
  title: string;
  subtitle: string;
  shellClass: string;
  metaTop: string[];
  metaBottomLeft: string;
  metaBottomRight: string;
  iconSrc?: string;
}

const CARTRIDGES: CartridgeApp[] = [
  {
    id: "dote",
    slug: "dote",
    locked: false,
    title: "DOTe",
    subtitle: "File Manager · Android",
    shellClass: "is-charcoal",
    metaTop: ["LOCAL / CLOUD / NETWORK", "DOT-MATRIX UI"],
    metaBottomLeft: "IN DEVELOPMENT",
    metaBottomRight: "ANDROID",
    iconSrc: "/icons/dote-icon.svg",
  },
  {
    id: "locked-a",
    locked: true,
    title: "Coming soon",
    subtitle: "Locked until launch",
    shellClass: "is-sage",
    metaTop: ["STUDIO ARCHIVE", "UNRELEASED"],
    metaBottomLeft: "LOCKED",
    metaBottomRight: "SOON",
  },
  {
    id: "locked-b",
    locked: true,
    title: "Coming soon",
    subtitle: "Locked until launch",
    shellClass: "is-slate",
    metaTop: ["STUDIO ARCHIVE", "UNRELEASED"],
    metaBottomLeft: "LOCKED",
    metaBottomRight: "SOON",
  },
  {
    id: "locked-c",
    locked: true,
    title: "Coming soon",
    subtitle: "Locked until launch",
    shellClass: "is-beige",
    metaTop: ["STUDIO ARCHIVE", "UNRELEASED"],
    metaBottomLeft: "LOCKED",
    metaBottomRight: "SOON",
  },
];

function HourglassGlyph({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="cart-hourglass"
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
  const initialIndex = initialSlug === "dote" ? 0 : 0;
  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);
  const [shelfMode, setShelfMode] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; px: number; py: number }>({
    rx: 0,
    ry: 0,
    px: 50,
    py: 50,
  });
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    if (initialSlug === "dote") {
      setActiveIndex(0);
      setShelfMode(false);
    }
  }, [initialSlug]);

  const activeCartridge = CARTRIDGES[activeIndex] ?? CARTRIDGES[0];

  const handleStep = (delta: number) => {
    setShelfMode(false);
    setActiveIndex((prev) => {
      const next = (prev + delta + CARTRIDGES.length) % CARTRIDGES.length;
      return next;
    });
    setTilt({ rx: 0, ry: 0, px: 50, py: 50 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 42) {
      handleStep(dx < 0 ? 1 : -1);
    }
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shelfMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 11).toFixed(2)),
      ry: Number((nx * 14).toFixed(2)),
      px: Math.round((nx + 0.5) * 100),
      py: Math.round((ny + 0.5) * 100),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 50, py: 50 });
  };

  return (
    <section
      className="apps-page cart-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      <div className="cart-shell">
        <header className="cart-header">
          <h1 className="cart-heading">Apps</h1>
          <button
            type="button"
            className={`cart-mode-btn${shelfMode ? " is-active" : ""}`}
            onClick={() => {
              setShelfMode((prev) => !prev);
              setTilt({ rx: 0, ry: 0, px: 50, py: 50 });
            }}
            aria-pressed={shelfMode}
          >
            {shelfMode ? "Focus view" : "Stack view"}
          </button>
        </header>

        {/* Interactive 3D Cartridge Stage */}
        <div
          className={`cart-stage${shelfMode ? " is-shelf" : ""}`}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          role="region"
          aria-label="3D app cartridge selector"
        >
          <div className="cart-track">
            {CARTRIDGES.map((item, idx) => {
              const isSelected = !shelfMode && idx === activeIndex;
              const offset = idx - activeIndex;
              const slotClass = shelfMode
                ? "is-spine"
                : isSelected
                  ? "is-focus"
                  : offset < 0
                    ? "is-left"
                    : "is-right";

              const customStyle = isSelected
                ? ({
                    "--cart-rx": `${tilt.rx}deg`,
                    "--cart-ry": `${tilt.ry}deg`,
                    "--sheen-x": `${tilt.px}%`,
                    "--sheen-y": `${tilt.py}%`,
                  } as React.CSSProperties)
                : ({
                    "--cart-offset": offset,
                    "--cart-shelf-order": idx,
                  } as React.CSSProperties);

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`cart-unit ${item.shellClass} ${slotClass}${
                    item.locked ? " is-locked" : " is-live"
                  }`}
                  style={customStyle}
                  aria-label={
                    item.locked
                      ? "Coming soon cartridge"
                      : isSelected
                        ? `Open ${item.title}`
                        : `Inspect ${item.title}`
                  }
                  onClick={() => {
                    if (shelfMode) {
                      setShelfMode(false);
                      setActiveIndex(idx);
                      return;
                    }
                    if (!isSelected) {
                      setActiveIndex(idx);
                      setTilt({ rx: 0, ry: 0, px: 50, py: 50 });
                      return;
                    }
                    if (!item.locked && item.slug) {
                      onOpenApp(item.slug);
                    }
                  }}
                >
                  <span className="cart-box" aria-hidden="true">
                    {/* Front Molded Face */}
                    <span className="cart-face cart-front">
                      <span className="cart-top-rib" />
                      <span className="cart-label">
                        <span className="cart-label-sheen" />
                        <span className="cart-label-grid" />
                        {!item.locked ? (
                          <span className="cart-label-accent" />
                        ) : null}

                        <span className="cart-label-top">
                          <span className="cart-label-mark">
                            {item.iconSrc ? (
                              <img
                                src={item.iconSrc}
                                alt=""
                                className="cart-label-icon"
                                data-vt-thumb={item.slug === "dote" ? "" : undefined}
                                style={
                                  item.slug === "dote"
                                    ? { viewTransitionName: "project-thumb" }
                                    : undefined
                                }
                                decoding="async"
                              />
                            ) : (
                              <span className="cart-label-lock-mark">
                                <HourglassGlyph size={16} />
                              </span>
                            )}
                          </span>
                          <span className="cart-label-specs">
                            <span>{item.metaTop[0]}</span>
                            <span>{item.metaTop[1]}</span>
                          </span>
                        </span>

                        {item.locked ? (
                          <span className="cart-label-center">
                            <HourglassGlyph size={30} />
                          </span>
                        ) : (
                          <span className="cart-label-center is-dote">
                            <span className="cart-dote-glow" />
                            <span className="cart-dote-word">DOTe</span>
                          </span>
                        )}

                        <span className="cart-label-bottom">
                          <span>{item.metaBottomLeft}</span>
                          <span>{item.metaBottomRight}</span>
                        </span>
                      </span>
                      <span className="cart-bottom-lip" />
                    </span>

                    {/* Back Molded Face */}
                    <span className="cart-face cart-back">
                      <span className="cart-back-inset" />
                    </span>

                    {/* Side Spines with Horizontal Grip Ribs */}
                    <span className="cart-face cart-left">
                      <span className="cart-spine-grip" />
                      <span className="cart-spine-notch" />
                    </span>
                    <span className="cart-face cart-right">
                      <span className="cart-spine-grip" />
                      <span className="cart-spine-notch" />
                    </span>

                    {/* Top & Bottom Connector Faces */}
                    <span className="cart-face cart-top" />
                    <span className="cart-face cart-bottom">
                      <span className="cart-pcb-slot" />
                    </span>
                  </span>

                  <span className="cart-floor-shadow" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Centered Caption & Controls */}
        <div className="cart-caption">
          {!shelfMode ? (
            <>
              <div className="cart-caption-text" key={activeCartridge.id}>
                <h2 className="cart-caption-title">{activeCartridge.title}</h2>
                <p className="cart-caption-sub">{activeCartridge.subtitle}</p>
              </div>

              <div className="cart-caption-actions">
                <button
                  type="button"
                  className="cart-nav-btn"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous cartridge"
                >
                  ←
                </button>

                {!activeCartridge.locked && activeCartridge.slug ? (
                  <button
                    type="button"
                    className="cart-open-btn"
                    onClick={() => onOpenApp(activeCartridge.slug!)}
                  >
                    <span>Open {activeCartridge.title}</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                ) : (
                  <span className="cart-locked-pill">Locked</span>
                )}

                <button
                  type="button"
                  className="cart-nav-btn"
                  onClick={() => handleStep(1)}
                  aria-label="Next cartridge"
                >
                  →
                </button>
              </div>
            </>
          ) : (
            <p className="cart-shelf-hint">Select any cartridge to inspect it.</p>
          )}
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
