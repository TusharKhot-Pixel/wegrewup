import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal, flushSync } from "react-dom";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion, useMotionValue, useSpring } from "framer-motion";

import { BootReveal } from "./components/boot-reveal";
import { MiniMac } from "./components/mini-mac";
import { ABOUT, ABOUT_PROJECTS, findAboutProject, type AboutProject } from "./content/about";
import { RetroTv } from "./components/retro-tv";
import { WritingView } from "./components/writing-view";
import { NoteView } from "./components/note-view";
import { PlaygroundView } from "./components/playground-view";
import { ContactView } from "./components/contact-view";
import { ScrollSectionNav, type SectionItem } from "./components/scroll-section-nav";
import { BrandIcon } from "./components/brand-icon";

function playClick() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.03);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  } catch {
    // AudioContext blocked or unsupported
  }
}

/**
 * The About page: the owner's own portfolio, carried into this site's design.
 *
 * Everything from his page is here — the pinned stage that swaps between the
 * intro and the project list as you scroll, the case studies behind hash routes,
 * the Mumbai clock with its digit reels, the theme switch with its circular
 * wipe, the decoding monogram, the email copy button, the grain. What changed is
 * the skin: his hues and system fonts are replaced by this site's ink, bone and
 * ultramarine, its hairlines and its type, so it reads as part of the index.
 */

const COVER_FILLS = ["#14161A", "#1B1F2C", "#232A4C", "#2A2FD9", "#3B407E"];

const coverFill = (project: AboutProject) => COVER_FILLS[project.tone - 384] ?? COVER_FILLS[0];

/* ------------------------------------------------------------------ clock */

function PixelClockIcon() {
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < 7; y += 1) {
    for (let x = 0; x < 7; x += 1) {
      const dx = x - 3;
      const dy = y - 3;
      const ring = Math.max(Math.abs(dx), Math.abs(dy)) === 3;
      const handUp = dx === 0 && (dy === -1 || dy === -2);
      const handRight = dy === 0 && (dx === 1 || dx === 2);
      if (ring || handUp || handRight) cells.push({ x, y });
    }
  }
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 11.2 11.2"
      aria-hidden="true"
      className="about-clock-icon"
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * 1.6}
          y={cell.y * 1.6}
          width="1.6"
          height="1.6"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

function Reel({ char }: { char: string }) {
  const index = /[0-9]/.test(char) ? Number(char) : 0;
  return (
    <span className="about-reel-clip" aria-hidden="true">
      <span className="about-reel" style={{ transform: `translateY(-${index}em)` }}>
        {Array.from({ length: 10 }, (_, digit) => (
          <span key={digit} className="about-reel-digit">
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}

function getCityTime() {
  const zone = ABOUT.cityTimeZone;
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  })
    .formatToParts(now)
    .reduce<Record<string, string>>((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});
  const zoneMinutes = (() => {
    const local = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(now)
      .reduce<Record<string, string>>((acc, part) => {
        acc[part.type] = part.value;
        return acc;
      }, {});
    const asUTC = Date.UTC(
      Number(local.year),
      Number(local.month) - 1,
      Number(local.day),
      Number(local.hour),
      Number(local.minute),
      Number(local.second),
    );
    return Math.round((asUTC - now.getTime()) / 60000);
  })();
  const diff = zoneMinutes + now.getTimezoneOffset();
  let offset = "same time";
  if (diff !== 0) {
    const abs = Math.abs(diff);
    const bits: string[] = [];
    if (Math.floor(abs / 60)) bits.push(`${Math.floor(abs / 60)}hr`);
    if (abs % 60) bits.push(`${abs % 60}min`);
    offset = `${bits.join(" ")}${diff > 0 ? " ahead" : " behind"}`;
  }
  return {
    h: (parts.hour || "00").slice(-2),
    m: (parts.minute || "00").slice(-2),
    offset,
  };
}

function Clock() {
  const [time, setTime] = useState<{ h: string; m: string; offset: string } | null>(() =>
    typeof window !== "undefined" ? getCityTime() : null
  );

  useEffect(() => {
    const tick = () => {
      setTime(getCityTime());
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="about-timebar">
      <span className="about-timebar-inner">
        <PixelClockIcon />
        <span className="about-clock">
          <Reel char={time?.h[0] ?? "0"} />
          <Reel char={time?.h[1] ?? "0"} />
          <span className="about-clock-colon">:</span>
          <Reel char={time?.m[0] ?? "0"} />
          <Reel char={time?.m[1] ?? "0"} />
        </span>
        <span className="about-clock-label">
          {" "}
          in {ABOUT.city} | {time?.offset ?? "same time"}
        </span>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ cover */

/* The hover preview the reference shows: a dot-matrix plate, drawn in code as a
   field of dots forming a four-point star that breathes. It only animates for the
   row actually being hovered, so the other four cost nothing. */
function DotPlate({ active, variant = 0 }: { active: boolean; variant?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cols = 15;
    const rows = 8;
    let frame = 0;
    let t = 0;

    const draw = () => {
      const cssW = canvas.clientWidth || 168;
      const cssH = canvas.clientHeight || 94;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = getComputedStyle(canvas).color || "#111111";

      const pad = Math.max(8, cssW * 0.07);
      const stepX = (cssW - pad * 2) / (cols - 1);
      const stepY = (cssH - pad * 2) / (rows - 1);
      const cx = (cols - 1) / 2;
      const cy = (rows - 1) / 2;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const dx = c - cx;
          const dy = r - cy;
          const d = Math.hypot(dx, dy);
          /* One motif per project, so five previews never look the same: a four-point
             star, concentric rings, a diagonal sweep, a bloom, or a crosshatch. */
          let arm: number;
          switch (variant % 5) {
            case 1:
              arm = Math.exp(-Math.pow((d % 2.2) - 1.1, 2) * 3.4);
              break;
            case 2:
              arm = Math.exp(-Math.pow(dx + dy, 2) * 0.2);
              break;
            case 3:
              arm = Math.exp(-d * 0.72);
              break;
            case 4:
              arm = Math.exp(-Math.pow(Math.abs(dx) - Math.abs(dy), 2) * 0.3);
              break;
            default:
              arm =
                Math.exp(-Math.abs(dx) * 1.25 - Math.abs(dy) * 0.55) +
                Math.exp(-Math.abs(dy) * 1.25 - Math.abs(dx) * 0.55);
          }
          const breathe = 0.5 + 0.5 * Math.sin(t * 0.0018 - d * 1.05);
          const alpha = Math.min(0.95, arm * (0.4 + 0.6 * breathe));
          if (alpha < 0.04) continue;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(pad + c * stepX, pad + r * stepY, 0.9 + alpha * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      t += 16;
      if (active && !still) frame = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(frame);
  }, [active, variant]);

  return <canvas ref={canvasRef} className="about-dotplate" aria-hidden="true" />;
}

function Cover({
  project,
  hero = false,
  active = false,
}: {
  project: AboutProject;
  hero?: boolean;
  active?: boolean;
}) {
  return (
    <div
      className={`about-cover${hero ? " about-cover-hero" : " about-cover-plate"}`}
      style={hero ? { backgroundColor: coverFill(project) } : undefined}
    >
      {hero ? (
        <>
          <span className="about-cover-word">{project.company}</span>
          <span className="about-cover-glare" aria-hidden="true" />
        </>
      ) : (
        /* The project's own index picks the motif, so each preview differs. */
        <DotPlate active={active} variant={project.tone - 384} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- rows */

/* ------------------------------------------------------------------- rows */

function FloatingProjectPreview({
  projects,
  activeIndex,
  anchor,
}: {
  projects: AboutProject[];
  activeIndex: number | null;
  anchor: { x: number; y: number } | null;
}) {
  const isReduced = useReducedMotion();
  const motionY = useMotionValue(anchor?.y ?? 0);
  const springY = useSpring(motionY, { stiffness: 300, damping: 30, mass: 0.7 });
  const lastIndex = useRef(0);
  const isFirst = useRef(true);

  if (activeIndex !== null) {
    lastIndex.current = activeIndex;
  }

  const isHidden = activeIndex === null;

  if (anchor && !isHidden && isFirst.current) {
    motionY.jump(anchor.y);
    springY.jump(anchor.y);
    isFirst.current = false;
  }

  useLayoutEffect(() => {
    if (anchor && !isHidden) {
      if (isFirst.current) {
        motionY.jump(anchor.y);
        springY.jump(anchor.y);
        isFirst.current = false;
      } else {
        motionY.set(anchor.y);
      }
    } else if (isHidden) {
      isFirst.current = true;
    }
  }, [anchor, isHidden, motionY, springY]);

  // Synchronous guard: only render once anchor exists
  if (typeof document === "undefined" || !anchor) return null;

  const currentProject = projects[activeIndex ?? lastIndex.current] ?? projects[0];

  const content = (
    <div
      aria-hidden="true"
      data-layer="Work / Preview"
      className="pointer-events-none fixed inset-0 z-[40] hidden sm:block"
    >
      <motion.div
        className="absolute"
        style={{
          left: anchor.x,
          top: 0,
          y: isReduced ? motionY : springY,
          marginLeft: -102.5,
          marginTop: -60,
          width: 205,
          willChange: isReduced ? undefined : "transform",
        }}
      >
        <motion.div
          data-vt-thumb=""
          style={{
            viewTransitionName: isReduced || isHidden ? undefined : "project-thumb",
            willChange: isReduced ? undefined : "transform, filter, opacity",
          }}
          initial={
            isReduced
              ? { opacity: isHidden ? 0 : 1 }
              : {
                  opacity: isHidden ? 0 : 1,
                  scale: isHidden ? 1.08 : 1,
                  filter: isHidden ? "blur(8px)" : "blur(0px)",
                }
          }
          animate={
            isReduced
              ? { opacity: isHidden ? 0 : 1 }
              : {
                  opacity: isHidden ? 0 : 1,
                  scale: isHidden ? 1.08 : 1,
                  filter: isHidden ? "blur(8px)" : "blur(0px)",
                }
          }
          transition={
            isReduced
              ? { duration: 0.12 }
              : {
                  duration: isHidden ? 0.15 : 0.22,
                  ease: [0.23, 1, 0.32, 1],
                }
          }
        >
          <RetroTv
            mode="scan"
            bezel="compact"
            revealKey={currentProject.slug}
            config={{
              shape: currentProject.slug,
              revealMs: 400,
              skin: "crt",
            }}
            label={currentProject.title}
          />
        </motion.div>
      </motion.div>
    </div>
  );

  return createPortal(content, document.body);
}

function ProjectsList({
  onOpen,
  initialSlug,
}: {
  onOpen: (slug: string) => void;
  initialSlug?: string | null;
}) {
  const initialIndex = useMemo(() => {
    if (!initialSlug) return null;
    const idx = ABOUT_PROJECTS.findIndex((p) => p.slug === initialSlug);
    return idx >= 0 ? idx : null;
  }, [initialSlug]);

  const [activeIndex, setActiveIndex] = useState<number | null>(initialIndex);
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const ulRef = useRef<HTMLUListElement | null>(null);
  const liRefs = useRef<(HTMLLIElement | null)[]>([]);

  const updateAnchor = useCallback((index: number | null) => {
    const ulEl = ulRef.current;
    if (!ulEl) return;
    const activeLi = index !== null ? liRefs.current[index] : null;
    if (!activeLi) return;

    const stageContainer =
      ulEl.closest('[data-layer="Stage / Container"]') || ulEl.closest(".about-cell");
    const containerRect = stageContainer?.getBoundingClientRect();
    const x = containerRect
      ? containerRect.left + containerRect.width / 2
      : ulEl.getBoundingClientRect().left + ulEl.offsetWidth / 2;
    const liRect = activeLi.getBoundingClientRect();
    let y = liRect.top + liRect.height / 2;
    if (containerRect) {
      y = Math.min(Math.max(y, containerRect.top + 70), containerRect.bottom - 70);
    }
    setAnchor({ x, y });
  }, []);

  useLayoutEffect(() => {
    if (initialIndex !== null) {
      updateAnchor(initialIndex);
    }
  }, [initialIndex, updateAnchor]);

  useEffect(() => {
    if (initialIndex !== null) {
      const timer = window.setTimeout(() => {
        const isHovered = ulRef.current?.matches(":hover");
        if (!isHovered) {
          setActiveIndex(null);
        }
      }, 550);
      return () => window.clearTimeout(timer);
    }
  }, [initialIndex]);

  useEffect(() => {
    if (activeIndex !== null) {
      updateAnchor(activeIndex);
    }
  }, [activeIndex, updateAnchor]);

  useEffect(() => {
    const handleScrollOrResize = () => {
      if (activeIndex !== null) {
        updateAnchor(activeIndex);
      }
    };
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [activeIndex, updateAnchor]);

  return (
    <div className="about-column">
      <h2 className="about-projects-title">Projects</h2>
      <ul
        ref={ulRef}
        className="about-project-list"
        onPointerLeave={() => setActiveIndex(null)}
      >
        {ABOUT_PROJECTS.map((item, idx) => {
          const isActive = activeIndex === idx;
          const isDimmed = activeIndex !== null && !isActive;

          return (
            <li
              key={item.slug}
              ref={(el) => {
                liRefs.current[idx] = el;
              }}
              className="about-project-item"
            >
              <a
                href={`#/work/${item.slug}`}
                className={`about-row ${isActive ? "is-active" : isDimmed ? "is-dimmed" : ""}`}
                data-cursor="Open"
                onPointerEnter={() => {
                  setActiveIndex(idx);
                  updateAnchor(idx);
                }}
                onClick={(event) => {
                  event.preventDefault();
                  setActiveIndex(idx);
                  updateAnchor(idx);
                  onOpen(item.slug);
                }}
              >
                <span className="about-row-name">{item.title}</span>
                <span className="about-row-meta">
                  <span className="about-row-company">{item.company}</span>
                  <span className="about-row-dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="about-row-year">{item.year}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <FloatingProjectPreview
        projects={ABOUT_PROJECTS}
        activeIndex={activeIndex}
        anchor={anchor}
      />
    </div>
  );
}

/* ----------------------------------------------------------- motion tokens */

const stageWidthTransition = {
  duration: 0.44,
  ease: [0.645, 0.045, 0.355, 1] as const,
};

const stageContentInitial = {
  opacity: 0,
  filter: "blur(8px)",
  y: 14,
};

const stageContentAnimate = {
  opacity: 1,
  filter: "blur(0px)",
  y: 0,
  transition: {
    duration: 0.3,
    ease: [0.23, 1, 0.32, 1] as const,
    delay: 0.3784,
  },
};

const stageContentExit = {
  opacity: 0,
  filter: "blur(6px)",
  y: -8,
  transition: {
    duration: 0.2,
    ease: [0.23, 1, 0.32, 1] as const,
  },
};

const stageContentReducedInitial = {
  opacity: 0,
};

const stageContentReducedAnimate = {
  opacity: 1,
  transition: {
    duration: 0.12,
  },
};

const stageContentReducedExit = {
  opacity: 0,
  transition: {
    duration: 0.12,
  },
};

const tabVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 24 : -24,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: {
      x: { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
      opacity: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
    },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -24 : 24,
    transition: {
      x: { duration: 0.2, ease: [0.32, 0, 0.67, 0] as const },
      opacity: { duration: 0.15, ease: [0.32, 0, 0.67, 0] as const },
    },
  }),
};

const tabReducedVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};

function Stage({
  children,
  cornerColors = false,
  bottomSlot,
}: {
  children: React.ReactNode;
  cornerColors?: boolean;
  bottomSlot?: React.ReactNode;
}) {
  return (
    <div
      data-layer="Stage"
      className={`about-stage${cornerColors ? " is-corners" : ""}`}
    >
      <div className="about-stage-cell-tl" aria-hidden="true" />
      <div className="about-stage-cell-tc" aria-hidden="true" />
      <div className="about-stage-cell-tr" aria-hidden="true" />
      <div className="about-stage-cell-ml" aria-hidden="true" />
      <div className="about-stage-cell-center">{children}</div>
      <div className="about-stage-cell-mr" aria-hidden="true" />
      <div className="about-stage-cell-bl" aria-hidden="true" />
      <div className="about-stage-cell-bc">{bottomSlot}</div>
      <div className="about-stage-cell-br" aria-hidden="true" />
    </div>
  );
}

function StageContainer({
  state,
  children,
}: {
  state: "intro" | "projects";
  children: React.ReactNode;
}) {
  const isReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [contentHeight, setContentHeight] = useState<number>(0);
  const [stageDimensions, setStageDimensions] = useState<{
    width: number;
    height: number;
    winH: number;
  }>({
    width: 0,
    height: 0,
    winH: typeof window !== "undefined" ? window.innerHeight : 900,
  });
  const [stagePad, setStagePad] = useState(64);
  const isProjects = state === "projects";

  // Measure content natural height synchronously before paint/VT snapshot
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const child = el.firstElementChild as HTMLElement | null;
      const childH = child ? child.scrollHeight || child.offsetHeight : el.scrollHeight;
      const computedStyle = window.getComputedStyle(el);
      const padY =
        (parseFloat(computedStyle.paddingTop) || 0) +
        (parseFloat(computedStyle.paddingBottom) || 0);
      setContentHeight(childH + (child ? padY : 0));
    };
    sync();
    const ro = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(sync);
    });
    ro.observe(el);
    if (el.firstElementChild) {
      ro.observe(el.firstElementChild);
    }
    return () => {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [state, children]);

  // Track parent stage dimensions & viewport height reactively across browser zoom
  useLayoutEffect(() => {
    const stage = contentRef.current?.closest('[data-layer="Stage"]');
    if (!stage) return;
    const sync = () => {
      setStageDimensions({
        width: stage.clientWidth,
        height: stage.clientHeight,
        winH: window.innerHeight,
      });
      const computedPad = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue("--stage-pad-projects"),
        10,
      );
      if (!Number.isNaN(computedPad)) setStagePad(computedPad);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(stage);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  const { width: stageWidth, height: stageHeight, winH } = stageDimensions;
  const isMobile = stageWidth > 0 && stageWidth <= 768;
  const isUnpinnedShort = winH > 0 && winH <= 580;

  // Fluid proportional center card width that scales gracefully across zoom levels.
  const targetWidth: string | number | undefined = isMobile
    ? "100%"
    : stageWidth > 0
      ? isProjects
        ? Math.min(stageWidth - 48, Math.min(1120, Math.max(720, Math.round(stageWidth * 0.68))))
        : Math.min(stageWidth - 48, Math.min(720, Math.max(540, Math.round(stageWidth * 0.44))))
      : isProjects
        ? 960
        : 620;

  // When zoomed in deeply (winH <= 580), CSS unpins the sticky stage so the full card flows uncropped.
  const reservedChromeH = isProjects ? 28 : 84;
  const maxAllowedH =
    !isUnpinnedShort && stageHeight > 0 ? Math.max(220, stageHeight - reservedChromeH) : undefined;
  const rawHeight =
    contentHeight > 0
      ? isProjects && !isMobile && !isUnpinnedShort
        ? Math.max(contentHeight, stageHeight - 2 * stagePad)
        : contentHeight
      : undefined;
  const targetHeight = rawHeight && maxAllowedH ? Math.min(rawHeight, maxAllowedH) : rawHeight;

  return (
    <motion.div
      data-layer="Stage / Container"
      initial={false}
      animate={{
        width: targetWidth,
        height: targetHeight,
        opacity: 1,
      }}
      transition={isReduced || !mounted ? { duration: 0 } : stageWidthTransition}
      className="about-cell"
    >
      <div aria-hidden="true" className="about-cell-surface" />
      <div
        ref={contentRef}
        className={`about-cell-content ${isProjects ? "about-pad-projects" : "about-pad-intro"}`}
      >
        {children}
      </div>
    </motion.div>
  );
}

function ScrollHint({
  phase,
  onScrollDown,
}: {
  phase: "intro" | "projects";
  onScrollDown: () => void;
}) {
  const isReduced = useReducedMotion();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrollY(window.scrollY);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (phase !== "intro") return null;

  const progress = Math.min(1, Math.max(0, scrollY / 200));
  const opacity = 1 - progress;
  const blur = progress * 6;

  return (
    <div aria-hidden="true" className="about-scroll-hint-wrapper">
      <div style={{ opacity, filter: `blur(${blur}px)` }} className="about-scroll-hint-inner">
        <button
          type="button"
          onClick={onScrollDown}
          aria-label="Scroll to projects"
          className="about-scroll-hint-btn"
          data-cursor="Projects"
        >
          <motion.svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={isReduced ? undefined : { y: [0, 4, 0] }}
            transition={
              isReduced ? undefined : { duration: 1.6, ease: "easeInOut", repeat: Infinity }
            }
          >
            <path d="m7 6 5 5 5-5" />
            <path d="m7 13 5 5 5-5" />
          </motion.svg>
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- the page */

type Route =
  | { name: "home"; initialPhase?: "intro" | "projects" }
  | { name: "work"; slug: string }
  | { name: "writing" }
  | { name: "note"; slug: string }
  | { name: "playground" }
  | { name: "contact" };

function parseHash(hash?: string): Route {
  const h = hash || (typeof window !== "undefined" ? window.location.hash : "") || "#/";
  const workMatch = /^#\/work\/(.+)$/.exec(h);
  if (workMatch) return { name: "work", slug: workMatch[1] };
  const noteMatch = /^#\/writing\/(.+)$/.exec(h);
  if (noteMatch) return { name: "note", slug: noteMatch[1] };
  if (h === "#/work" || h === "#/projects") return { name: "home", initialPhase: "projects" };
  if (h === "#/writing" || h.startsWith("#/writing")) return { name: "writing" };
  if (h === "#/playground" || h.startsWith("#/playground")) return { name: "playground" };
  if (h === "#/contact" || h.startsWith("#/contact")) return { name: "contact" };
  return { name: "home" };
}

function getRouteHash(route: Route): string {
  if (route.name === "work") return `#/work/${route.slug}`;
  if (route.name === "note") return `#/writing/${route.slug}`;
  if (route.name === "writing") return "#/writing";
  if (route.name === "playground") return "#/playground";
  if (route.name === "contact") return "#/contact";
  if (route.name === "home" && route.initialPhase === "projects") return "#/work";
  return "#/";
}

function isSameRoute(a: Route, b: Route): boolean {
  if (a.name !== b.name) return false;
  if (a.name === "home" && b.name === "home") {
    return a.initialPhase === b.initialPhase;
  }
  if (a.name === "work" && b.name === "work") return a.slug === b.slug;
  if (a.name === "note" && b.name === "note") return a.slug === b.slug;
  return true;
}

function checkIsScrolled(workScrollY?: number): boolean {
  if (typeof window === "undefined") return false;
  if (typeof workScrollY === "number" && workScrollY > 60) return true;
  const tvHero = document.querySelector(".about-article-tv-hero");
  if (tvHero) {
    const rect = tvHero.getBoundingClientRect();
    if (rect.top < 60 || rect.bottom < 300) return true;
  }
  return window.scrollY > 60;
}

function getTabKey(route: Route): "work" | "writing" | "playground" | "contact" {
  if (route.name === "home" || route.name === "work") return "work";
  if (route.name === "writing" || route.name === "note") return "writing";
  if (route.name === "playground") return "playground";
  return "contact";
}

function getTabOrder(route: Route, phaseState?: "intro" | "projects"): number {
  if (route.name === "home") {
    return phaseState === "projects" || route.initialPhase === "projects" ? 0 : -1;
  }
  if (route.name === "work") return 0;
  if (route.name === "writing" || route.name === "note") return 1;
  if (route.name === "playground") return 2;
  if (route.name === "contact") return 3;
  return 0;
}

function runViewTransition(options: {
  isBack?: boolean;
  isLateral?: boolean;
  isScrolled?: boolean;
  isTab?: boolean;
  tabDir?: "forward" | "backward";
  apply: () => void;
}) {
  const { isBack, isLateral, isScrolled, isTab, tabDir = "forward", apply } = options;
  const start = (
    document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }
  ).startViewTransition;

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!start || reduced) {
    apply();
    return;
  }

  if (isBack) {
    if (isScrolled) {
      document.documentElement.setAttribute("data-vt-back-scrolled", "true");
    } else {
      document.documentElement.setAttribute("data-vt-back", "true");
    }
  } else if (isLateral) {
    document.documentElement.setAttribute("data-vt-lateral", "true");
  } else if (isTab) {
    document.documentElement.setAttribute("data-vt-tab", "true");
    document.documentElement.setAttribute("data-vt-dir", tabDir);
  }

  const cleanup = () => {
    document.documentElement.removeAttribute("data-vt-back");
    document.documentElement.removeAttribute("data-vt-back-scrolled");
    document.documentElement.removeAttribute("data-vt-lateral");
    document.documentElement.removeAttribute("data-vt-tab");
    document.documentElement.removeAttribute("data-vt-dir");
  };

  try {
    const transition = start.call(document, () => {
      flushSync(() => {
        apply();
      });
    });
    transition.finished.finally(cleanup);
  } catch {
    apply();
    cleanup();
  }
}

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    try {
      const stored = window.localStorage.getItem("tk-theme") || window.localStorage.getItem("about-theme");
      if (stored === "dark" || stored === "light") return stored;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [route, setRoute] = useState<Route>(() => parseHash());
  const currentRouteRef = useRef<Route>(route);
  const historyIndexRef = useRef<number>(
    typeof window !== "undefined" && window.history.state?.idx ? window.history.state.idx : 0
  );
  useEffect(() => {
    currentRouteRef.current = route;
    if (route.name === "work") {
      lastWorkSlugRef.current = route.slug;
    }
  }, [route]);
  const [returningSlug, setReturningSlug] = useState<string | null>(null);
  const lastWorkSlugRef = useRef<string | null>(null);
  const workScrollYRef = useRef(0);
  const isInternalBack = useRef(false);
  const [booted, setBooted] = useState(() => {
    if (typeof window === "undefined") return true;
    if (route.name !== "home") return true;
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  });
  const [bootRevealing, setBootRevealing] = useState(false);
  const handleBooted = useCallback(() => {
    setBooted(true);
    setBootRevealing(true);
    const t = window.setTimeout(() => setBootRevealing(false), 800);
    return () => window.clearTimeout(t);
  }, []);
  const isInitialMount = useRef(true);
  useEffect(() => {
    isInitialMount.current = false;
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const onScroll = () => {
      if (currentRouteRef.current.name === "work") {
        workScrollYRef.current = window.scrollY;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const pendingScrollTopRef = useRef<number | null>(null);
  const [tabDirNum, setTabDirNum] = useState<number>(1);
  const [cornerColors, setCornerColors] = useState(false);
  const [hoverCard, setHoverCard] = useState<"products" | "interfaces" | null>(null);
  const [emailTooltipOpen, setEmailTooltipOpen] = useState(false);

  useLayoutEffect(() => {
    if (pendingScrollTopRef.current !== null) {
      const top = pendingScrollTopRef.current;
      pendingScrollTopRef.current = null;
      window.scrollTo({ top, behavior: "instant" });
    }
  }, [route]);

  /* Coming back from an article, reset to the top of the page. Otherwise the scroll
     is wherever you left it, which can be far enough down that the about state never
     returns and the rectangle keeps the shape you left behind. */
  const prevRouteName = useRef<string | null>(null);
  useEffect(() => {
    const name = route.name;
    const prev = prevRouteName.current;
    if (prev && prev !== name && name === "home") {
      if ((route as { initialPhase?: "intro" | "projects" }).initialPhase === "projects" || prev === "work") {
        setPhase("projects");
        window.scrollTo({ top: 120, behavior: "instant" });
      } else {
        setPhase("intro");
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }
    prevRouteName.current = name;
  }, [route]);
  const [phase, setPhase] = useState<"intro" | "projects">(() => {
    if (typeof window === "undefined") return "intro";
    return window.scrollY > 60 ? "projects" : "intro";
  });
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const isReduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [curious, setCurious] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  const socialRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const ringRef = useRef<HTMLSpanElement | null>(null);

  const project = route.name === "work" ? findAboutProject(route.slug) : null;

  const sectionItems = useMemo<SectionItem[]>(() => {
    if (!project) return [];
    const items: SectionItem[] = [{ id: "section-tldr", label: "TLDR" }];
    project.sections.forEach((section, index) => {
      const id = `section-${index}-${section.heading
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}`;
      items.push({ id, label: section.heading });
    });
    return items;
  }, [project]);

  /* theme: keep documentElement and localStorage in sync */
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.style.colorScheme = theme;
      if (theme === "dark") {
        document.documentElement.style.backgroundColor = "#141414";
      } else {
        document.documentElement.style.backgroundColor = "#f9f9f9";
      }
    }
  }, [theme]);

  const applyTheme = useCallback((next: "light" | "dark") => {
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.style.colorScheme = next;
      if (next === "dark") {
        document.documentElement.style.backgroundColor = "#141414";
      } else {
        document.documentElement.style.backgroundColor = "#f9f9f9";
      }
    }
    try {
      window.localStorage.setItem("tk-theme", next);
      window.localStorage.setItem("about-theme", next);
    } catch {
      /* storage blocked */
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    playClick();
    applyTheme(next);
  };

  /* No elastic overscroll on this page */
  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.documentElement;
    const previous = el.style.overscrollBehavior;
    /* No elastic overscroll on this page: the rubber-band at the end of a scroll is
       what reads as the bar bouncing. */
    el.style.overscrollBehavior = "none";
    return () => {
      el.style.overscrollBehavior = previous;
    };
  }, []);

  /* Routing: handle browser back/forward (popstate) with proper section transitions */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const state = window.history.state;
    if (!state || typeof state.idx !== "number") {
      window.history.replaceState({ idx: 0, fromApp: true }, "", window.location.hash || "#/");
    }

    const onPopState = (event: PopStateEvent) => {
      if (isInternalBack.current) {
        isInternalBack.current = false;
        return;
      }
      const current = currentRouteRef.current;
      const target = parseHash(window.location.hash);

      if (isSameRoute(current, target)) return;

      if (event.state && typeof event.state.idx === "number") {
        historyIndexRef.current = event.state.idx;
      }

      const isBackFromWork = current.name === "work" && target.name === "home";
      const isScrolled = isBackFromWork
        ? checkIsScrolled(workScrollYRef.current)
        : window.scrollY > 60;

      if (isBackFromWork && !isScrolled) {
        setReturningSlug(current.slug);
      } else {
        setReturningSlug(null);
      }

      const isBackFromNote = current.name === "note" && target.name === "writing";
      const isBack = isBackFromWork || isBackFromNote;
      const isTab = !isBack && getTabKey(current) !== getTabKey(target);

      const apply = () => {
        setRoute(target);
        currentRouteRef.current = target;
        if (isBackFromWork) {
          setPhase("projects");
          pendingScrollTopRef.current = 120;
          window.scrollTo({ top: 120, behavior: "instant" });
          workScrollYRef.current = 0;
        } else if (target.name === "home") {
          setReturningSlug(null);
          if (target.initialPhase === "projects") {
            setPhase("projects");
            pendingScrollTopRef.current = 120;
            window.scrollTo({ top: 120, behavior: "instant" });
          } else {
            setPhase("intro");
            pendingScrollTopRef.current = 0;
            window.scrollTo({ top: 0, behavior: "instant" });
          }
          workScrollYRef.current = 0;
        } else {
          setReturningSlug(null);
          pendingScrollTopRef.current = 0;
          window.scrollTo({ top: 0, behavior: "instant" });
          workScrollYRef.current = 0;
        }
      };

      const nextOrder = getTabOrder(target, target.name === "home" ? target.initialPhase : undefined);
      const prevOrder = getTabOrder(current, phaseRef.current);
      const dirNum = nextOrder >= prevOrder ? 1 : -1;

      if (isBack) {
        runViewTransition({
          isBack: true,
          isScrolled,
          apply,
        });
      } else if (isTab) {
        setTabDirNum(dirNum);
        apply();
      } else {
        runViewTransition({
          isLateral: current.name === "work" && target.name === "work",
          apply,
        });
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  /* scroll-driven phase swap: scrolling past threshold shifts from intro to projects */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (route.name !== "home") return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const threshold = 60;
      setPhase(window.scrollY > threshold ? "projects" : "intro");
    };

    const onScroll = () => {
      // Prevent scrolling down so far that the sticky stage un-pins and slides up
      const maxScroll = Math.max(140, 0.25 * window.innerHeight);
      if (window.scrollY > maxScroll) {
        window.scrollTo({ top: maxScroll, behavior: "auto" });
      }
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [route.name]);

  /* Direct wheel gesture listener to smoothly transition without requiring manual scrollbar dragging */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (route.name !== "home") return;

    let isThrottled = false;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 10) return;
      if (isThrottled) return;

      const threshold = 60;
      if (event.deltaY > 0 && phase === "intro") {
        isThrottled = true;
        window.scrollTo({ top: threshold + 60, behavior: "smooth" });
        setTimeout(() => {
          isThrottled = false;
        }, 400);
      } else if (event.deltaY < 0 && phase === "projects") {
        isThrottled = true;
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => {
          isThrottled = false;
        }, 400);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [route.name, phase]);

  const togglePhase = useCallback(() => {
    const target = phase === "intro" ? 120 : 0;
    window.scrollTo({ top: target, behavior: "smooth" });
  }, [phase]);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 90);
    return () => window.clearTimeout(timer);
  }, []);

  /* the cursor: a dot that tracks and a ring that trails it */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let live = false;
    const onMove = (event: PointerEvent) => {
      mx = event.clientX;
      my = event.clientY;
      live = true;
    };
    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const hot = target?.closest?.("a[href], button, .about-row") ?? null;
      ringRef.current?.classList.toggle("is-hot", Boolean(hot));
    };
    const loop = () => {
      frame = window.requestAnimationFrame(loop);
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;
      dot.style.opacity = live ? "1" : "0";
      ring.style.opacity = live ? "1" : "0";
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver);
    frame = window.requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const goBackToProjects = useCallback(() => {
    playClick();
    const current = currentRouteRef.current;
    const slug = current.name === "work" ? current.slug : lastWorkSlugRef.current;
    const isScrolled = checkIsScrolled(workScrollYRef.current);

    if (slug && !isScrolled) {
      setReturningSlug(slug);
    } else {
      setReturningSlug(null);
    }

    runViewTransition({
      isBack: true,
      isScrolled,
      apply: () => {
        setRoute({ name: "home" });
        currentRouteRef.current = { name: "home" };
        setPhase("projects");
        window.scrollTo({ top: 120, behavior: "instant" });
        workScrollYRef.current = 0;

        const state = window.history.state;
        if (state && typeof state.idx === "number" && state.idx > 0) {
          historyIndexRef.current = Math.max(0, historyIndexRef.current - 1);
          isInternalBack.current = true;
          window.history.back();
        } else {
          window.history.replaceState({ idx: 0, fromApp: true }, "", "#/");
          historyIndexRef.current = 0;
        }
      },
    });
  }, []);

  const goBackToWriting = useCallback(() => {
    playClick();
    const isScrolled = window.scrollY > 100;

    runViewTransition({
      isBack: true,
      isScrolled,
      apply: () => {
        setRoute({ name: "writing" });
        currentRouteRef.current = { name: "writing" };
        window.scrollTo({ top: 0, behavior: "instant" });

        const state = window.history.state;
        if (state && typeof state.idx === "number" && state.idx > 0) {
          historyIndexRef.current = Math.max(0, historyIndexRef.current - 1);
          isInternalBack.current = true;
          window.history.back();
        } else {
          window.history.replaceState({ idx: 0, fromApp: true }, "", "#/writing");
          historyIndexRef.current = 0;
        }
      },
    });
  }, []);

  const navigateTo = useCallback(
    (target: Route, options?: { replace?: boolean; targetPhase?: "intro" | "projects" }) => {
      const current = currentRouteRef.current;
      const targetPhase =
        options?.targetPhase ??
        (target.name === "home" ? target.initialPhase ?? "intro" : undefined);

      if (isSameRoute(current, target)) {
        if (target.name === "home") {
          if (targetPhase === "projects") {
            setPhase("projects");
            window.scrollTo({ top: 120, behavior: "smooth" });
          } else {
            setPhase("intro");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      playClick();
      const hash = getRouteHash(target);
      const replace = options?.replace ?? false;

      const nextIdx = replace ? historyIndexRef.current : historyIndexRef.current + 1;
      historyIndexRef.current = nextIdx;

      if (replace) {
        window.history.replaceState({ idx: nextIdx, fromApp: true }, "", hash);
      } else {
        window.history.pushState({ idx: nextIdx, fromApp: true }, "", hash);
      }

      const isLateral = target.name === "work" && current.name === "work";
      const isTab = getTabKey(current) !== getTabKey(target);
      const dirNum =
        getTabOrder(target, targetPhase) >= getTabOrder(current, phaseRef.current) ? 1 : -1;

      const apply = () => {
        workScrollYRef.current = 0;
        if (target.name === "work") {
          setReturningSlug(null);
        }
        setRoute(target);
        currentRouteRef.current = target;
        if (target.name === "home") {
          if (targetPhase === "projects") {
            setPhase("projects");
            pendingScrollTopRef.current = 120;
            window.scrollTo({ top: 120, behavior: "instant" });
          } else {
            setPhase("intro");
            pendingScrollTopRef.current = 0;
            window.scrollTo({ top: 0, behavior: "instant" });
          }
        } else {
          pendingScrollTopRef.current = 0;
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      };

      if (isTab) {
        setTabDirNum(dirNum);
        apply();
      } else {
        runViewTransition({
          isLateral,
          apply,
        });
      }
    },
    [],
  );

  const open = useCallback(
    (slug: string, options?: { replace?: boolean }) =>
      navigateTo({ name: "work", slug }, options),
    [navigateTo],
  );
  const openNote = useCallback(
    (slug: string, options?: { replace?: boolean }) =>
      navigateTo({ name: "note", slug }, options),
    [navigateTo],
  );

  const goHome = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "home") {
      setPhase("intro");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigateTo({ name: "home", initialPhase: "intro" }, { targetPhase: "intro" });
  }, [navigateTo]);

  const startCornerHold = useCallback(() => {
    playClick();
    setCornerColors(true);
  }, []);

  const endCornerHold = useCallback(() => {
    setCornerColors(false);
  }, []);

  useEffect(() => {
    if (!cornerColors) return;
    window.addEventListener("pointerup", endCornerHold);
    window.addEventListener("pointercancel", endCornerHold);
    window.addEventListener("blur", endCornerHold);
    return () => {
      window.removeEventListener("pointerup", endCornerHold);
      window.removeEventListener("pointercancel", endCornerHold);
      window.removeEventListener("blur", endCornerHold);
    };
  }, [cornerColors, endCornerHold]);

  const goWork = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "work") {
      playClick();
      goBackToProjects();
      return;
    }
    if (current.name === "home") {
      playClick();
      setPhase("projects");
      window.scrollTo({ top: 120, behavior: "smooth" });
      return;
    }
    navigateTo({ name: "home", initialPhase: "projects" }, { targetPhase: "projects" });
  }, [goBackToProjects, navigateTo]);

  const goWriting = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "writing") {
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (current.name === "note") {
      goBackToWriting();
      return;
    }
    navigateTo({ name: "writing" });
  }, [goBackToWriting, navigateTo]);

  const goPlayground = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "playground") {
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigateTo({ name: "playground" });
  }, [navigateTo]);

  const goContact = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "contact") {
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigateTo({ name: "contact" });
  }, [navigateTo]);

  const copyEmail = async () => {
    let didCopy = false;
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      didCopy = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = ABOUT.email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        didCopy = false;
      }
    }
    if (didCopy) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  const others = useMemo(
    () => ABOUT_PROJECTS.filter((item) => item.slug !== project?.slug).slice(0, 3),
    [project],
  );

  return (
    <div
      className="about"
      data-theme={theme}
      data-view={route.name}
      data-boot={bootRevealing ? "in" : undefined}
    >
      {!booted && route.name === "home" ? <BootReveal onDone={handleBooted} /> : null}

      <span ref={dotRef} className="about-cursor-dot" aria-hidden="true" />
      <span ref={ringRef} className="about-cursor-ring" aria-hidden="true" />
      <div className="about-grain" aria-hidden="true" />

      <header className="about-header" style={{ viewTransitionName: "nav" }}>
        <div className="about-shell about-header-row">
          <motion.button
            type="button"
            className="about-monogram"
            onClick={goHome}
            onPointerDown={startCornerHold}
            onKeyDown={(event) => {
              if (!event.repeat && (event.key === " " || event.key === "Enter")) {
                startCornerHold();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") {
                endCornerHold();
              }
            }}
            onBlur={endCornerHold}
            whileTap={isReduced ? undefined : { scale: 0.92 }}
            aria-pressed={cornerColors}
            data-cursor="Hold"
            aria-label="Home (hold to reveal corner colors)"
          >
            <BrandIcon size={28} />
          </motion.button>

          <div className="about-actions">
            <LayoutGroup id="navbar-tabs">
              <nav className="about-nav-tabs" aria-label="Sections">
                {(
                  [
                    {
                      label: "Work",
                      href: "#/work",
                      active: route.name === "work" || (route.name === "home" && phase === "projects"),
                      onClick: goWork,
                    },
                    {
                      label: "Writing",
                      href: "#/writing",
                      active: route.name === "writing" || route.name === "note",
                      onClick: goWriting,
                    },
                    {
                      label: "Playground",
                      href: "#/playground",
                      active: route.name === "playground",
                      onClick: goPlayground,
                    },
                    {
                      label: "Contact",
                      href: "#/contact",
                      active: route.name === "contact",
                      onClick: goContact,
                    },
                  ] as const
                ).map((tab) => (
                  <a
                    key={tab.label}
                    href={tab.href}
                    className={`about-nav-link ${tab.active ? "is-active" : ""}`}
                    onClick={(e) => {
                      e.preventDefault();
                      tab.onClick();
                    }}
                    data-cursor={tab.label}
                  >
                    {tab.active ? (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="about-nav-pill"
                        transition={
                          isReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 36, mass: 0.85 }
                        }
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </a>
                ))}
              </nav>
            </LayoutGroup>

            <span className="about-divider" aria-hidden="true" />

            <div className="about-socials" ref={socialRef}>
              {pill ? (
                <span
                  className="about-pill"
                  aria-hidden="true"
                  style={{ width: `${pill.w}px`, transform: `translateX(${pill.x}px)` }}
                />
              ) : null}
              {ABOUT.socials.map((social) => (
                <a
                  key={social.label}
                  className="about-social"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  onPointerEnter={(event) => {
                    const box = event.currentTarget.getBoundingClientRect();
                    const nav = socialRef.current?.getBoundingClientRect();
                    if (nav) setPill({ x: box.left - nav.left, w: box.width });
                  }}
                  onPointerLeave={() => setPill(null)}
                >
                  {social.label}
                </a>
              ))}
              <button
                type="button"
                className="about-email"
                onClick={copyEmail}
                aria-label={copied ? "Email address copied" : `Copy email address ${ABOUT.email}`}
                data-cursor="Copy"
                onPointerEnter={(event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  const nav = socialRef.current?.getBoundingClientRect();
                  if (nav) setPill({ x: box.left - nav.left, w: box.width });
                }}
                onPointerLeave={() => setPill(null)}
              >
                {copied ? "Copied" : "Email"}
              </button>
            </div>

            <span className="about-divider" aria-hidden="true" />

            <motion.button
              type="button"
              className="about-theme"
              onClick={toggleTheme}
              whileTap={isReduced ? undefined : { scale: 0.96 }}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              data-cursor="Theme"
            >
              <AnimatePresence mode="sync" initial={false}>
                {theme === "dark" ? (
                  <motion.span
                    key="sun"
                    className="about-theme-icon"
                    initial={isReduced ? { opacity: 0.95 } : { opacity: 0, scale: 0.86, y: 1.5, rotate: -10 }}
                    animate={isReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0, rotate: 0 }}
                    exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: -1.5, rotate: 10 }}
                    transition={
                      isReduced
                        ? { duration: 0.01 }
                        : { duration: 0.15, ease: [0.215, 0.61, 0.355, 1] }
                    }
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                    </svg>
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    className="about-theme-icon"
                    initial={isReduced ? { opacity: 0.95 } : { opacity: 0, scale: 0.86, y: 1.5, rotate: -10 }}
                    animate={isReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0, rotate: 0 }}
                    exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: -1.5, rotate: 10 }}
                    transition={
                      isReduced
                        ? { duration: 0.01 }
                        : { duration: 0.15, ease: [0.215, 0.61, 0.355, 1] }
                    }
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                    </svg>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </header>
      <main className="about-main">
        <AnimatePresence mode="popLayout" initial={false} custom={tabDirNum}>
          <motion.div
            key={getTabKey(route)}
            custom={tabDirNum}
            variants={isReduced ? tabReducedVariants : tabVariants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ width: "100%" }}
          >
            {route.name === "work" && project ? (
          <article className="about-article" style={{ viewTransitionName: "article-content" }}>
            <ScrollSectionNav sections={sectionItems} />
            <div className="about-article-container">
              <header className="about-article-head">
                <div className="about-eyebrow">
                  <span className="about-category">{project.company}</span>
                  <span className="about-meta-divider" aria-hidden="true">|</span>
                  <span className="about-date">{project.period || project.year}</span>
                </div>
                <h1 className="about-article-title">{project.title}</h1>
              </header>

              <div
                className="about-article-tv-hero"
                data-vt-thumb=""
                style={{ viewTransitionName: "project-thumb" }}
              >
                <RetroTv
                  mode="scan"
                  bezel="full"
                  revealKey={project.slug}
                  config={{
                    shape: project.slug,
                    revealMs: 1200,
                    skin: "crt",
                  }}
                  label={project.title}
                />
              </div>

              <div className="about-article-body">
                <div id="section-tldr" className="about-article-tldr">
                  {project.intro.map((paragraph, idx) => (
                    <p key={paragraph}>
                      {idx === 0 && paragraph.startsWith(project.company) ? (
                        <>
                          <span className="about-company-link">{project.company}</span>
                          {paragraph.slice(project.company.length)}
                        </>
                      ) : (
                        paragraph
                      )}
                    </p>
                  ))}
                </div>

                <div className="about-article-divider" aria-hidden="true" />

                {project.sections.map((section, index) => {
                  const sectionId = `section-${index}-${section.heading
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "")}`;
                  return (
                    <section key={section.heading} id={sectionId} className="about-article-section">
                      <h2 className="about-subhead">{section.heading}</h2>
                      {section.body.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                      {section.figure && index < project.figures ? (
                        <figure className="about-figure">
                          <div
                            className="about-figure-frame"
                            style={{ backgroundColor: coverFill(project) }}
                          >
                            <span className="about-figure-word">{project.company}</span>
                          </div>
                          <figcaption className="about-figure-caption">{section.figure}</figcaption>
                        </figure>
                      ) : null}
                    </section>
                  );
                })}
              </div>

              <section className="about-others">
                <h2 className="about-others-title">Other projects</h2>
                <ul className="about-others-list">
                  {others.map((item) => (
                    <li key={item.slug}>
                      <a
                        href={`#/work/${item.slug}`}
                        className="about-other-row"
                        data-cursor="Open"
                        onClick={(event) => {
                          event.preventDefault();
                          open(item.slug, { replace: true });
                        }}
                      >
                        <span className="about-other-name">{item.title}</span>
                        <span className="about-other-company">{item.company}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </article>
        ) : route.name === "writing" ? (
          <WritingView onSelectNote={openNote} />
        ) : route.name === "note" ? (
          <NoteView
            slug={(route as { name: "note"; slug: string }).slug}
            onBack={goBackToWriting}
            onSelectNote={(slug) => openNote(slug, { replace: true })}
          />
        ) : route.name === "playground" ? (
          <PlaygroundView />
        ) : route.name === "contact" ? (
          <ContactView />
        ) : (
          <>
            <section
              className="about-hero"
              ref={heroRef}
              style={{ viewTransitionName: "home-content" }}
            >
              <div className="about-hero-sticky">
                <div className="relative h-full w-full">
                  <Stage
                    cornerColors={cornerColors}
                    bottomSlot={<ScrollHint phase={phase} onScrollDown={togglePhase} />}
                  >
                    <StageContainer state={phase}>
                      <AnimatePresence mode="popLayout" initial={false}>
                        {phase === "intro" ? (
                          <motion.div
                            key="intro"
                            initial={
                              isInitialMount.current
                                ? false
                                : isReduced
                                  ? stageContentReducedInitial
                                  : stageContentInitial
                            }
                            animate={
                              isInitialMount.current
                                ? { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration: 0 } }
                                : isReduced
                                  ? stageContentReducedAnimate
                                  : stageContentAnimate
                            }
                            exit={isReduced ? stageContentReducedExit : stageContentExit}
                            className="w-full min-w-0"
                          >
                            <div className="about-intro">
                              <MiniMac />

                              <h2 className="about-stage-heading about-signature-heading">
                                {ABOUT.intro.heading}
                              </h2>

                              <p>
                                I&apos;m an independent designer. I build{" "}
                                <span
                                  className="about-keyword-wrap"
                                  onMouseEnter={() => setHoverCard("products")}
                                  onMouseLeave={() => setHoverCard(null)}
                                  onPointerEnter={() => setHoverCard("products")}
                                  onPointerLeave={() => setHoverCard(null)}
                                >
                                  <button
                                    type="button"
                                    className="about-curious"
                                    onFocus={() => setHoverCard("products")}
                                    onBlur={() => setHoverCard(null)}
                                    onClick={() => open("aspora")}
                                    data-cursor="Preview"
                                  >
                                    products
                                  </button>
                                  <AnimatePresence>
                                    {hoverCard === "products" ? (
                                      <motion.span
                                        className="about-hover-card is-products"
                                        initial={
                                          isReduced
                                            ? { opacity: 0 }
                                            : { opacity: 0, y: 10, scale: 0.92, rotate: -7 }
                                        }
                                        animate={
                                          isReduced
                                            ? { opacity: 1 }
                                            : { opacity: 1, y: 0, scale: 1, rotate: -4 }
                                        }
                                        exit={
                                          isReduced
                                            ? { opacity: 0 }
                                            : { opacity: 0, y: 8, scale: 0.94, rotate: -6 }
                                        }
                                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                        aria-hidden="true"
                                      >
                                        <span className="about-hover-card-top">
                                          <span className="about-hover-dot" />
                                          <span>Aspora · Product Systems</span>
                                        </span>
                                        <span className="about-hover-card-chart">
                                          <i style={{ height: "42%" }} />
                                          <i style={{ height: "68%" }} />
                                          <i style={{ height: "54%" }} />
                                          <i style={{ height: "88%" }} />
                                          <i style={{ height: "72%" }} />
                                        </span>
                                        <span className="about-hover-card-foot">
                                          Cross-border transfers · 1M+ users
                                        </span>
                                      </motion.span>
                                    ) : null}
                                  </AnimatePresence>
                                </span>{" "}
                                and{" "}
                                <span
                                  className="about-keyword-wrap"
                                  onMouseEnter={() => setHoverCard("interfaces")}
                                  onMouseLeave={() => setHoverCard(null)}
                                  onPointerEnter={() => setHoverCard("interfaces")}
                                  onPointerLeave={() => setHoverCard(null)}
                                >
                                  <button
                                    type="button"
                                    className="about-curious"
                                    onFocus={() => setHoverCard("interfaces")}
                                    onBlur={() => setHoverCard(null)}
                                    onClick={() => open("wegrewup")}
                                    data-cursor="Preview"
                                  >
                                    interfaces
                                  </button>
                                  <AnimatePresence>
                                    {hoverCard === "interfaces" ? (
                                      <motion.span
                                        className="about-hover-card is-interfaces"
                                        initial={
                                          isReduced
                                            ? { opacity: 0 }
                                            : { opacity: 0, y: 10, scale: 0.92, rotate: 7 }
                                        }
                                        animate={
                                          isReduced
                                            ? { opacity: 1 }
                                            : { opacity: 1, y: 0, scale: 1, rotate: 4 }
                                        }
                                        exit={
                                          isReduced
                                            ? { opacity: 0 }
                                            : { opacity: 0, y: 8, scale: 0.94, rotate: 6 }
                                        }
                                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                        aria-hidden="true"
                                      >
                                        <span className="about-hover-card-hero">
                                          <strong>wegrewup.design</strong>
                                          <span>48 tactile software artifacts</span>
                                        </span>
                                        <span className="about-hover-card-pills">
                                          <span>Spring</span>
                                          <span>WebGL</span>
                                          <span>Audio</span>
                                        </span>
                                      </motion.span>
                                    ) : null}
                                  </AnimatePresence>
                                </span>{" "}
                                with curiosity and a healthy obsession.
                              </p>

                              <p>{ABOUT.intro.paragraphs[1]}</p>

                              <p>
                                {ABOUT.intro.paragraphs[2]}{" "}
                                <button
                                  type="button"
                                  className="about-curious"
                                  aria-expanded={curious}
                                  onClick={() => setCurious((value) => !value)}
                                >
                                  {ABOUT.intro.curious}
                                </button>
                              </p>

                              {curious ? (
                                <span className="about-curious-note">
                                  {ABOUT.intro.curiousNote}
                                </span>
                              ) : null}

                              <div className="about-intro-social-row" aria-label="Connect">
                                <a
                                  href="https://www.linkedin.com/in/tusharkhot/"
                                  target="_blank"
                                  rel="noreferrer"
                                  className="about-intro-icon-btn"
                                  aria-label="LinkedIn"
                                  data-cursor="Open"
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <rect x="2" y="2" width="20" height="20" rx="4" />
                                    <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
                                  </svg>
                                </a>
                                <span className="about-intro-sep" aria-hidden="true">·</span>
                                <a
                                  href="https://x.com/tusharkhot"
                                  target="_blank"
                                  rel="noreferrer"
                                  className="about-intro-icon-btn"
                                  aria-label="Twitter / X"
                                  data-cursor="Open"
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                  </svg>
                                </a>
                                <span className="about-intro-sep" aria-hidden="true">·</span>
                                <button
                                  type="button"
                                  onClick={goPlayground}
                                  className="about-intro-icon-btn"
                                  aria-label="Playground"
                                  data-cursor="Open"
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                                  </svg>
                                </button>
                                <span className="about-intro-sep" aria-hidden="true">·</span>
                                <span
                                  className="about-intro-email-wrap"
                                  onMouseEnter={() => setEmailTooltipOpen(true)}
                                  onMouseLeave={() => setEmailTooltipOpen(false)}
                                  onPointerEnter={() => setEmailTooltipOpen(true)}
                                  onPointerLeave={() => setEmailTooltipOpen(false)}
                                >
                                  <AnimatePresence>
                                    {emailTooltipOpen || copied ? (
                                      <motion.span
                                        key={copied ? "copied" : "copy"}
                                        className="about-intro-tooltip"
                                        initial={{ opacity: 0, y: 4, scale: 0.92 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 3, scale: 0.94 }}
                                        transition={{ duration: 0.14 }}
                                        role="status"
                                      >
                                        {copied ? "Copied" : "Click to copy"}
                                      </motion.span>
                                    ) : null}
                                  </AnimatePresence>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playClick();
                                      copyEmail();
                                    }}
                                    onFocus={() => setEmailTooltipOpen(true)}
                                    onBlur={() => setEmailTooltipOpen(false)}
                                    className="about-intro-icon-btn"
                                    aria-label={`Copy email (${ABOUT.email})`}
                                    data-cursor="Copy"
                                  >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <rect x="2" y="4" width="20" height="16" rx="2.5" />
                                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                    </svg>
                                  </button>
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="projects"
                            initial={
                              isInitialMount.current
                                ? false
                                : isReduced
                                  ? stageContentReducedInitial
                                  : stageContentInitial
                            }
                            animate={
                              isInitialMount.current
                                ? { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration: 0 } }
                                : isReduced
                                  ? stageContentReducedAnimate
                                  : stageContentAnimate
                            }
                            exit={isReduced ? stageContentReducedExit : stageContentExit}
                            className="w-full min-w-0"
                          >
                            <ProjectsList onOpen={open} initialSlug={returningSlug} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </StageContainer>
                  </Stage>
                </div>
              </div>
            </section>
          </>
        )}
          </motion.div>
        </AnimatePresence>
      </main>
      <Clock />
    </div>
  );
}
