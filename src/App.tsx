import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import Lenis from "lenis";

import { BootReveal } from "./components/boot-reveal";
import { ABOUT, ABOUT_PROJECTS, findAboutProject, type AboutProject } from "./content/about";
import { AppCrtHero } from "./components/app-crt-hero";
import { StudioFooter } from "./components/studio-footer";
import { ScrollSectionNav, type SectionItem } from "./components/scroll-section-nav";
import { BrandIcon } from "./components/brand-icon";
import { AppStoreShowcase, NextProjectBanner } from "./components/app-store-showcase";
import { AppsView } from "./components/apps-view";
import { HomePerspectiveDeck } from "./components/home-perspective-deck";
import { MobileHomeSections } from "./components/mobile-home-sections";
import { ScrollMorphLoader } from "./components/scroll-morph-loader";
import { PILL_MEDIA, ProjectCapsuleGlyph } from "./components/pill-media";
import { useHomeTilt } from "./utils/use-home-tilt";
import { getVisitorTimeParts, useVisitorLocation } from "./utils/visitor-clock";

const loadAboutView = () => import("./components/about-view");
const loadProjectFigures = () => import("./components/project-figures");
const loadWritingView = () => import("./components/writing-view");
const loadNoteView = () => import("./components/note-view");
const loadPlaygroundView = () => import("./components/playground-view");
const loadContactView = () => import("./components/contact-view");
const loadLegalView = () => import("./components/legal-view");

const AboutView = lazy(() => loadAboutView().then((m) => ({ default: m.AboutView })));
const ProjectFigure = lazy(() => loadProjectFigures().then((m) => ({ default: m.ProjectFigure })));
const WritingView = lazy(() => loadWritingView().then((m) => ({ default: m.WritingView })));
const NoteView = lazy(() => loadNoteView().then((m) => ({ default: m.NoteView })));
const PlaygroundView = lazy(() => loadPlaygroundView().then((m) => ({ default: m.PlaygroundView })));
const ContactView = lazy(() => loadContactView().then((m) => ({ default: m.ContactView })));
const LegalView = lazy(() => loadLegalView().then((m) => ({ default: m.LegalView })));

let teamVideoBlobUrl: string | null = null;
let teamVideoPromise: Promise<string | null> | null = null;

function warmTeamVideo(): Promise<string | null> {
  if (teamVideoBlobUrl) return Promise.resolve(teamVideoBlobUrl);
  if (teamVideoPromise) return teamVideoPromise;
  if (typeof window === "undefined") return Promise.resolve(null);
  teamVideoPromise = fetch("/team-studio.mp4")
    .then((res) => (res.ok ? res.blob() : null))
    .then((blob) => {
      if (!blob) return null;
      teamVideoBlobUrl = URL.createObjectURL(blob);
      return teamVideoBlobUrl;
    })
    .catch(() => null);
  return teamVideoPromise;
}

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

function Clock() {
  const [time, setTime] = useState<{ h: string; m: string; tz: string } | null>(() =>
    typeof window !== "undefined" ? getVisitorTimeParts() : null
  );
  const [hidden, setHidden] = useState(false);
  const location = useVisitorLocation();

  useEffect(() => {
    const tick = () => {
      setTime(getVisitorTimeParts());
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setHidden(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`about-timebar${hidden ? " is-hidden-below-hero" : ""}`}>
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
          in {location}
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

function ProjectsList({
  onOpen,
  initialSlug,
}: {
  onOpen: (slug: string) => void;
  initialSlug?: string | null;
}) {
  const isReduced = useReducedMotion();
  const initialIndex = useMemo(() => {
    if (!initialSlug) return null;
    const idx = ABOUT_PROJECTS.findIndex((p) => p.slug === initialSlug);
    return idx >= 0 ? idx : null;
  }, [initialSlug]);

  const [activeIndex, setActiveIndex] = useState<number | null>(initialIndex);
  const [lastActiveIndex, setLastActiveIndex] = useState<number>(initialIndex ?? 0);
  const [mobileIndex, setMobileIndex] = useState<number>(initialIndex ?? 0);

  useEffect(() => {
    if (activeIndex !== null) {
      setLastActiveIndex(activeIndex);
    }
  }, [activeIndex]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 220) {
        setActiveIndex(null);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const focusedProject = activeIndex !== null ? ABOUT_PROJECTS[activeIndex] : null;
  const captionProject = focusedProject ?? ABOUT_PROJECTS[lastActiveIndex] ?? ABOUT_PROJECTS[0];
  const mobileProject = ABOUT_PROJECTS[mobileIndex] ?? ABOUT_PROJECTS[0];

  return (
    <div className="project-dock-wrap">
      <div className="project-monitor">
        <div
          className="project-monitor-screen"
          data-vt-thumb=""
          style={{ viewTransitionName: isReduced ? undefined : "project-thumb" }}
        >
          <span className="project-monitor-cam" aria-hidden="true" />
          <ul
            className="project-dock-row"
            role="tablist"
            aria-label="Projects"
            onPointerLeave={() => setActiveIndex(null)}
          >
            {ABOUT_PROJECTS.map((item, idx) => {
              const isActive = activeIndex === idx;
              const isNeighbor = activeIndex !== null && Math.abs(activeIndex - idx) === 1;
              const isMobileSelected = mobileIndex === idx;
              const media = PILL_MEDIA[item.slug] ?? PILL_MEDIA.wegrewup;

              return (
                <li
                  key={item.slug}
                  className={`project-dock-item${isActive ? " is-active" : ""}${isNeighbor ? " is-neighbor" : ""}`}
                  style={{ ["--k" as string]: idx }}
                >
                  <span className="project-dock-tooltip" aria-hidden="true">
                    {item.company}
                  </span>
                  <a
                    href={`#/work/${item.slug}`}
                    role="tab"
                    aria-selected={isActive || isMobileSelected}
                    aria-label={`${item.company} — ${item.title}`}
                    className={`project-capsule${isActive ? " is-active" : ""}${isMobileSelected ? " is-mobile-active" : ""}`}
                    onPointerEnter={() => {
                      setActiveIndex(idx);
                      setMobileIndex(idx);
                    }}
                    onFocus={() => {
                      setActiveIndex(idx);
                      setMobileIndex(idx);
                    }}
                    onClick={(event) => {
                      event.preventDefault();
                      const isCompactTouch =
                        typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
                      if (isCompactTouch) {
                        if (mobileIndex !== idx) {
                          playClick();
                          setMobileIndex(idx);
                        }
                        return;
                      }
                      setActiveIndex(idx);
                      onOpen(item.slug);
                    }}
                  >
                    <img
                      src={media.src}
                      alt=""
                      className="project-capsule-img"
                      style={{ objectPosition: media.pos ?? "center" }}
                      decoding="async"
                    />
                    <span className="project-capsule-glyph">
                      <ProjectCapsuleGlyph slug={item.slug} />
                    </span>
                  </a>
                  <span className="project-dock-dot" aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        </div>
        <div className="project-monitor-stand" aria-hidden="true" />
      </div>

      {/* Tablet & Mobile clean app preview */}
      <div className="project-mobile-card">
        <div className="project-mobile-top">
          <div className="project-mobile-kicker">
            <span>{String(mobileIndex + 1).padStart(2, "0")} / {String(ABOUT_PROJECTS.length).padStart(2, "0")}</span>
            <span>{mobileProject.period || mobileProject.year}</span>
          </div>
          <h3 className="project-mobile-name">{mobileProject.company}</h3>
          <p className="project-mobile-desc">{mobileProject.title}</p>
        </div>
        <div className="project-mobile-foot">
          <button
            type="button"
            className="project-mobile-open"
            onClick={() => onOpen(mobileProject.slug)}
            aria-label={`Open ${mobileProject.company}`}
          >
            <span>Open {mobileProject.company}</span>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="project-dock-caption" aria-live="polite">
        <span className={`project-dock-caption-inner${focusedProject ? " is-visible" : ""}`}>
          <span className="project-dock-company">{captionProject.company}</span>
          <span className="project-dock-sep" aria-hidden="true" />
          <span className="project-dock-title">{captionProject.title}</span>
        </span>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- motion tokens */

const stageWidthTransition = {
  duration: 0.54,
  ease: [0.22, 1, 0.36, 1] as const,
};

const stageContentInitial = {
  opacity: 0,
  y: 10,
};

const stageContentAnimate = {
  opacity: 1,
  y: 0,
  transition: {
    duration: 0.36,
    ease: [0.22, 1, 0.36, 1] as const,
    delay: 0.04,
  },
};

const stageContentExit = {
  opacity: 0,
  y: -8,
  transition: {
    duration: 0.18,
    ease: [0.4, 0, 0.2, 1] as const,
  },
};

const stageContentReducedInitial = {
  opacity: 0,
};

const stageContentReducedAnimate = {
  opacity: 1,
  transition: {
    duration: 0.16,
  },
};

const stageContentReducedExit = {
  opacity: 0,
  transition: {
    duration: 0.14,
  },
};

const tabVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    y: dir >= 0 ? 14 : -12,
    filter: "blur(5px)",
  }),
  center: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.44,
      ease: [0.16, 1, 0.3, 1] as const,
    },
    transitionEnd: {
      filter: "none",
      transform: "none",
    },
  },
  exit: (dir: number) => ({
    opacity: 0,
    y: dir >= 0 ? -8 : 8,
    filter: "blur(4px)",
    transition: {
      duration: 0.18,
      ease: [0.4, 0, 1, 1] as const,
    },
  }),
};

const tabReducedVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};

function TiltPrismField({
  className,
  active,
}: {
  className: string;
  active: boolean;
}) {
  const prismRef = useRef<HTMLDivElement | null>(null);
  useHomeTilt(active, prismRef);

  return (
    <div ref={prismRef} className={className} aria-hidden="true">
      <span className="tilt-prism-plane tilt-prism-cool" data-prism-plane="a" />
      <span className="tilt-prism-plane tilt-prism-warm" data-prism-plane="b" />
      <span className="tilt-prism-plane tilt-prism-violet" data-prism-plane="c" />
    </div>
  );
}

const MATRIX_CONSTELLATION_ROWS = 7;
const MATRIX_CONSTELLATION_COLS = 3;

function Stage({
  children,
  bottomSlot,
  showTeamTrigger = false,
  teamOpen = false,
  onOpenTeam,
  onCloseTeam,
  onOpenApp,
}: {
  children: React.ReactNode;
  bottomSlot?: React.ReactNode;
  showTeamTrigger?: boolean;
  teamOpen?: boolean;
  onOpenTeam?: () => void;
  onCloseTeam?: () => void;
  onOpenApp?: (slug: string) => void;
}) {
  const isReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trRef = useRef<HTMLDivElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const [originSize, setOriginSize] = useState<{ w: number; h: number }>({ w: 320, h: 160 });
  const [teamSound, setTeamSound] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string>(() => teamVideoBlobUrl || "/team-studio.mp4");

  useEffect(() => {
    const el = stageRef.current;
    if (!el || isReduced || teamOpen || typeof window === "undefined") return;

    let raf = 0;
    let pendingX = 0.5;
    let pendingY = 0.45;

    const commit = () => {
      raf = 0;
      el.style.setProperty("--stage-mx", `${(pendingX * 100).toFixed(1)}%`);
      el.style.setProperty("--stage-my", `${(pendingY * 100).toFixed(1)}%`);
      if (coordRef.current) {
        const nx = (pendingX - 0.5) * 2;
        const ny = (pendingY - 0.5) * 2;
        const fx = `${nx >= 0 ? "+" : ""}${nx.toFixed(2)}`;
        const fy = `${ny >= 0 ? "+" : ""}${ny.toFixed(2)}`;
        coordRef.current.textContent = `X ${fx} · Y ${fy}`;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pendingX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pendingY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      if (!raf) raf = window.requestAnimationFrame(commit);
    };

    const onLeave = () => {
      pendingX = 0.5;
      pendingY = 0.45;
      if (!raf) raf = window.requestAnimationFrame(commit);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [isReduced, teamOpen]);

  useEffect(() => {
    if (!teamOpen) {
      setVideoReady(false);
      return;
    }
    if (teamVideoBlobUrl) {
      setVideoSrc(teamVideoBlobUrl);
    }
  }, [teamOpen]);

  const handleOpen = () => {
    const rect = trRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      setOriginSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    }
    onOpenTeam?.();
  };

  useEffect(() => {
    if (!teamOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseTeam?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [teamOpen, onCloseTeam]);

  return (
    <div ref={stageRef} data-layer="Stage" className="about-stage">
      <div className="home-hero-wallpaper" aria-hidden="true">
        <img
          src="/home-wallpaper-desktop.jpg"
          alt=""
          className="home-hero-wallpaper-img"
          decoding="sync"
          fetchPriority="high"
        />
        <span className="home-hero-wallpaper-scrim" />
      </div>
      <TiltPrismField className="home-tilt-prism" active={!teamOpen} />
      <div className="about-stage-lens" aria-hidden="true" />
      {/* Underlying 3x3 hairline grid that scales down toward the bottom-left corner when Team expands */}
      <motion.div
        className="about-stage-grid"
        animate={
          teamOpen
            ? isReduced
              ? { opacity: 0 }
              : {
                  scale: 0.84,
                  x: -28,
                  y: 24,
                  opacity: 0,
                  filter: "blur(3px)",
                }
            : isReduced
              ? { opacity: 1 }
              : {
                  scale: 1,
                  x: 0,
                  y: 0,
                  opacity: 1,
                  filter: "blur(0px)",
                }
        }
        transition={
          isReduced
            ? { duration: 0.16 }
            : teamOpen
              ? { duration: 0.58, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0.52, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
        }
        style={{
          transformOrigin: "0% 100%",
          pointerEvents: teamOpen ? "none" : "auto",
          position: "relative",
        }}
      >
        <div className="about-stage-cell-tl" aria-hidden="true">
          {showTeamTrigger ? (
            <div className="stage-meta-tl">
              <span className="stage-live-row">
                <span className="stage-live-dot" />
                <span>INDIE STUDIO · 04 APPS</span>
              </span>
              <span ref={coordRef} className="stage-coord-readout">
                X +0.00 · Y +0.00
              </span>
            </div>
          ) : null}
        </div>
        <div className="about-stage-cell-tc">
          {showTeamTrigger && onOpenApp ? (
            <div className="stage-quick-index" aria-label="Studio applications">
              {ABOUT_PROJECTS.map((item, idx) => (
                <button
                  key={item.slug}
                  type="button"
                  className="stage-quick-link"
                  onClick={() => onOpenApp(item.slug)}
                >
                  <span className="stage-quick-num">{String(idx + 1).padStart(2, "0")}</span>
                  <span>{item.company}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div ref={trRef} className="about-stage-cell-tr">
          {showTeamTrigger && !teamOpen ? (
            <button
              type="button"
              className="team-cell-trigger"
              onPointerEnter={warmTeamVideo}
              onClick={handleOpen}
              aria-label="Meet the team — Tushar Khot"
              data-cursor="Team"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span className="team-cell-label">Team</span>
            </button>
          ) : null}
        </div>
        <div className="about-stage-cell-ml" aria-hidden="true">
          {showTeamTrigger ? (
            <div className="stage-matrix-constellation">
              {Array.from({ length: MATRIX_CONSTELLATION_ROWS * MATRIX_CONSTELLATION_COLS }, (_, i) => {
                const row = Math.floor(i / MATRIX_CONSTELLATION_COLS);
                const col = i % MATRIX_CONSTELLATION_COLS;
                return (
                  <span
                    key={i}
                    className="stage-matrix-dot"
                    style={{
                      animationDelay: `${(row * 0.18 + col * 0.12).toFixed(2)}s`,
                    }}
                  />
                );
              })}
            </div>
          ) : null}
        </div>
        <div className="about-stage-cell-center">{children}</div>
        <div className="about-stage-cell-mr">
          {showTeamTrigger && onOpenApp ? (
            <button
              type="button"
              className="stage-featured-trigger"
              onClick={() => onOpenApp("dote")}
              aria-label="Explore featured app DOTe"
            >
              <span className="stage-featured-kicker">LATEST RELEASE</span>
              <span className="stage-featured-name">
                DOTe <span aria-hidden="true">↗</span>
              </span>
              <span className="stage-featured-sub">Dot-matrix files</span>
            </button>
          ) : null}
        </div>
        <div className="about-stage-cell-bl" aria-hidden="true">
          {showTeamTrigger ? (
            <span className="stage-corner-stamp">16.40°N · 74.38°E</span>
          ) : null}
        </div>
        <div className="about-stage-cell-bc">{bottomSlot}</div>
        <div className="about-stage-cell-br" aria-hidden="true">
          {showTeamTrigger ? (
            <span className="stage-corner-stamp">CRAFTED TO AGE WELL</span>
          ) : null}
        </div>
      </motion.div>

      <AnimatePresence>
        {teamOpen ? (
          <motion.div
            key="team-stage-overlay"
            className="team-stage-overlay"
            role="dialog"
            aria-modal="false"
            aria-label="Team — Tushar Khot"
            initial={
              isReduced
                ? { width: "100%", height: "100%", opacity: 0 }
                : {
                    width: originSize.w,
                    height: originSize.h,
                    opacity: 1,
                    backgroundColor: "var(--ab-plate)",
                  }
            }
            animate={{
              width: "100%",
              height: "100%",
              opacity: 1,
              backgroundColor: "#e8decb",
            }}
            exit={
              isReduced
                ? { opacity: 0 }
                : {
                    width: originSize.w,
                    height: originSize.h,
                    opacity: 0,
                    backgroundColor: "var(--ab-plate)",
                  }
            }
            transition={
              isReduced
                ? { duration: 0.16 }
                : {
                    width: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                    height: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                    backgroundColor: { duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                  }
            }
          >
            {/* Beat 2: subtle pause after rectangle finishes expanding, then calm video reveal (waits until video frame is ready) */}
            <motion.div
              className="team-stage-artwork-wrap"
              initial={
                isReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 1.035, filter: "blur(8px)" }
              }
              animate={
                videoReady
                  ? isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, scale: 1, filter: "blur(0px)" }
                  : isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.035, filter: "blur(8px)" }
              }
              exit={{
                opacity: 0,
                transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
              }}
              transition={
                isReduced
                  ? { duration: 0.2 }
                  : { duration: 0.68, delay: 0.65, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <video
                key={videoSrc}
                src={videoSrc}
                autoPlay
                loop
                muted={!teamSound}
                playsInline
                preload="auto"
                onPlaying={() => setVideoReady(true)}
                className="team-stage-artwork"
                aria-label="Tushar Khot typing on a laptop — the one-person team behind wegrewup"
              />
              <div className="team-stage-vignette" aria-hidden="true" />
            </motion.div>

            {/* Beat 3: minimal editorial typography + bare icon controls */}
            <motion.div
              className="team-stage-content"
              initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.14 } }}
              transition={{
                duration: 0.44,
                delay: isReduced ? 0 : 0.78,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="team-stage-top">
                <span className="team-stage-brand">wegrewup</span>

                <div className="team-stage-controls">
                  <button
                    type="button"
                    className="team-stage-icon-btn"
                    onClick={() => setTeamSound((s) => !s)}
                    aria-label={teamSound ? "Mute typing audio" : "Unmute typing audio"}
                    title={teamSound ? "Mute sound" : "Enable sound"}
                  >
                    {teamSound ? (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    className="team-stage-icon-btn"
                    onClick={() => {
                      setTeamSound(false);
                      onCloseTeam?.();
                    }}
                    aria-label="Close team view"
                    title="Close (Esc)"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="team-stage-hero">
                <h2 className="team-stage-title">
                  {ABOUT.name}
                  <br />
                  <span className="team-stage-title-muted">
                    is the entire
                    <br />
                    team.
                  </span>
                </h2>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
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

  // Measure active child panel height cleanly without collapsing during mode="wait" exits
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const child = el.firstElementChild as HTMLElement | null;
      if (!child) return;
      const childH = child.scrollHeight || child.offsetHeight;
      if (!childH) return;
      const computedStyle = window.getComputedStyle(el);
      const padY =
        (parseFloat(computedStyle.paddingTop) || 0) +
        (parseFloat(computedStyle.paddingBottom) || 0);
      setContentHeight(childH + padY);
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
  }, [state]);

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

  // On mobile, lock both Intro and Projects to one consistent card height so the frame never jumps on scroll.
  const mobileLockedHeight =
    isMobile && stageHeight > 0 ? Math.min(436, Math.max(368, stageHeight - 28)) : undefined;
  const reservedChromeH = isProjects ? 28 : 84;
  const maxAllowedH =
    !isUnpinnedShort && stageHeight > 0 ? Math.max(220, stageHeight - reservedChromeH) : undefined;
  const rawHeight =
    mobileLockedHeight ??
    (contentHeight > 0
      ? isProjects && !isMobile && !isUnpinnedShort
        ? Math.max(contentHeight, stageHeight - 2 * stagePad)
        : contentHeight
      : undefined);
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

  const isIntro = phase === "intro";
  const progress = Math.min(1, Math.max(0, scrollY / 140));
  const opacity = isIntro ? 1 - progress : 0;

  return (
    <div
      aria-hidden={!isIntro}
      className="about-scroll-hint-wrapper"
      style={{
        opacity: isIntro ? 1 : 0,
        pointerEvents: isIntro ? "auto" : "none",
        transition: "opacity 220ms ease",
      }}
    >
      <div style={{ opacity }} className="about-scroll-hint-inner">
        <button
          type="button"
          onClick={onScrollDown}
          tabIndex={isIntro ? 0 : -1}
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
  | { name: "apps" }
  | { name: "about" }
  | { name: "work"; slug: string }
  | { name: "writing" }
  | { name: "note"; slug: string }
  | { name: "playground" }
  | { name: "contact" }
  | { name: "privacy" }
  | { name: "terms" };

function parseHash(hash?: string): Route {
  const h = hash || (typeof window !== "undefined" ? window.location.hash : "") || "#/";
  const appsMatch = /^#\/(?:apps|work)\/(.+)$/.exec(h);
  if (appsMatch) return { name: "work", slug: appsMatch[1] };
  const noteMatch = /^#\/writing\/(.+)$/.exec(h);
  if (noteMatch) return { name: "note", slug: noteMatch[1] };
  if (h === "#/apps" || h === "#/work" || h === "#/projects") return { name: "apps" };
  if (h === "#/about" || h.startsWith("#/about")) return { name: "about" };
  if (h === "#/writing" || h.startsWith("#/writing")) return { name: "writing" };
  if (h === "#/playground" || h.startsWith("#/playground")) return { name: "playground" };
  if (h === "#/contact" || h.startsWith("#/contact")) return { name: "contact" };
  if (h === "#/privacy" || h.startsWith("#/privacy")) return { name: "privacy" };
  if (h === "#/terms" || h.startsWith("#/terms")) return { name: "terms" };
  return { name: "home" };
}

function getRouteHash(route: Route): string {
  if (route.name === "work") return `#/apps/${route.slug}`;
  if (route.name === "apps") return "#/apps";
  if (route.name === "note") return `#/writing/${route.slug}`;
  if (route.name === "about") return "#/about";
  if (route.name === "writing") return "#/writing";
  if (route.name === "playground") return "#/playground";
  if (route.name === "contact") return "#/contact";
  if (route.name === "privacy") return "#/privacy";
  if (route.name === "terms") return "#/terms";
  if (route.name === "home" && route.initialPhase === "projects") return "#/apps";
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
  const tvHero =
    document.querySelector(".prod-crt-plate") ||
    document.querySelector(".prod-hero-tv-inner") ||
    document.querySelector(".about-article-tv-hero");
  if (tvHero) {
    const rect = tvHero.getBoundingClientRect();
    if (rect.top < -220 || rect.bottom < 160) return true;
    return false;
  }
  if (typeof workScrollY === "number" && workScrollY > 240) return true;
  return window.scrollY > 240;
}

function getPageKey(route: Route): string {
  if (route.name === "home") return "home";
  if (route.name === "work") return `work:${route.slug}`;
  if (route.name === "note") return `note:${route.slug}`;
  return route.name;
}

function getTabKey(
  route: Route,
  workHostTab: "home" | "apps" = "apps",
): "home" | "apps" | "about" | "writing" | "playground" | "contact" | "privacy" | "terms" {
  if (route.name === "home") return "home";
  if (route.name === "apps") return "apps";
  if (route.name === "work") return workHostTab;
  if (route.name === "about") return "about";
  if (route.name === "writing" || route.name === "note") return "writing";
  if (route.name === "playground") return "playground";
  if (route.name === "privacy") return "privacy";
  if (route.name === "terms") return "terms";
  return "contact";
}

function getTabOrder(route: Route, phaseState?: "intro" | "projects"): number {
  if (route.name === "home") {
    return phaseState === "projects" || route.initialPhase === "projects" ? 0 : -1;
  }
  if (route.name === "apps" || route.name === "work") return 0;
  if (route.name === "about") return 1;
  if (route.name === "writing" || route.name === "note") return 2;
  if (route.name === "playground") return 3;
  if (route.name === "contact") return 4;
  if (route.name === "privacy") return 5;
  if (route.name === "terms") return 6;
  return 0;
}

function runViewTransition(options: {
  isBack?: boolean;
  isLateral?: boolean;
  isScrolled?: boolean;
  isTab?: boolean;
  tabDir?: "forward" | "backward";
  onCleanup?: () => void;
  apply: () => void;
}) {
  const { isBack, isLateral, isScrolled, isTab, tabDir = "forward", onCleanup, apply } = options;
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
    onCleanup?.();
    return;
  }

  const isCompact =
    typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;

  if (isCompact) {
    if (isLateral && !isBack) {
      document.documentElement.setAttribute("data-vt-lateral", "true");
    } else {
      document.documentElement.setAttribute("data-vt-mobile", isBack ? "back" : "forward");
    }
  } else if (isBack) {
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
    document.documentElement.removeAttribute("data-vt-mobile");
    document.documentElement.removeAttribute("data-vt-back");
    document.documentElement.removeAttribute("data-vt-back-scrolled");
    document.documentElement.removeAttribute("data-vt-lateral");
    document.documentElement.removeAttribute("data-vt-tab");
    document.documentElement.removeAttribute("data-vt-dir");
    onCleanup?.();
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
  const [crtRevealDelay, setCrtRevealDelay] = useState<number>(0);
  const [teamOpen, setTeamOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const teamOpenRef = useRef(false);
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    teamOpenRef.current = teamOpen;
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (teamOpen || mobileMenuOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [teamOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  /* Silky inertial smooth scroll (Lenis) for desktop pointers only — keep mobile 100% native */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 768px)").matches || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      autoRaf: true,
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);
  const lastWorkSlugRef = useRef<string | null>(null);
  const workHostTabRef = useRef<"home" | "apps">("apps");
  const workHostByIdxRef = useRef<Map<number, "home" | "apps">>(new Map());
  const workScrollYRef = useRef(0);
  const routeByIdxRef = useRef<Map<number, Route>>(new Map());
  const scrollByIdxRef = useRef<Map<number, number>>(new Map());
  const vtDrivenRef = useRef(false);
  const skipNextWorkScrollResetRef = useRef(false);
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

  const [isPageScrolled, setIsPageScrolled] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const onScroll = () => {
      const y = window.scrollY;
      setIsPageScrolled(y > 8);
      if (currentRouteRef.current.name === "work") {
        workScrollYRef.current = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const pendingScrollTopRef = useRef<number | null>(null);
  const hasNavigatedRef = useRef(false);
  const [tabDirNum, setTabDirNum] = useState<number>(1);

  const prevRouteName = useRef<string | null>(null);
  useEffect(() => {
    prevRouteName.current = route.name;
  }, [route]);
  const [phase, setPhase] = useState<"intro" | "projects">(() => {
    if (typeof window === "undefined") return "intro";
    return window.scrollY > 60 ? "projects" : "intro";
  });
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    setMobileMenuOpen(false);
    if (route.name !== "home" || phase !== "intro") {
      setTeamOpen(false);
    }
  }, [route.name, phase]);

  // Reset scroll to exact top (0) when opening a project directly (skip if soft Next App blur or Back/Forward scroll restoration)
  useLayoutEffect(() => {
    if (route.name !== "work") return;
    if (document.documentElement.hasAttribute("data-project-blur")) return;
    if (skipNextWorkScrollResetRef.current) {
      skipNextWorkScrollResetRef.current = false;
      return;
    }
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [route.name, route.name === "work" ? route.slug : ""]);
  const [isCompactHome, setIsCompactHome] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 768px)").matches : false,
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");
    const sync = () => setIsCompactHome(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const isReduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(() => {
    if (typeof document === "undefined") return true;
    return route.name === "home";
  });

  /* Give non-home refreshes a calm breath for web fonts to settle before revealing (prevents FOUT jump) */
  useEffect(() => {
    if (fontsReady || typeof document === "undefined") return;
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setFontsReady(true);
    };
    const cap = window.setTimeout(finish, 260);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        window.setTimeout(finish, 40);
      });
    } else {
      window.setTimeout(finish, 80);
    }
    return () => {
      cancelled = true;
      window.clearTimeout(cap);
    };
  }, [fontsReady]);
  const [copied, setCopied] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);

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
      document.documentElement.style.backgroundColor = theme === "dark" ? "#141414" : "#f4f4f4";
    }
  }, [theme]);

  const applyTheme = useCallback((next: "light" | "dark") => {
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.style.colorScheme = next;
      document.documentElement.style.backgroundColor = next === "dark" ? "#141414" : "#f4f4f4";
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

    const doc = document as unknown as {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (doc.startViewTransition && !reduced) {
      document.documentElement.setAttribute("data-vt-theme", "true");
      try {
        const vt = doc.startViewTransition(() => {
          flushSync(() => {
            applyTheme(next);
          });
        });
        vt.finished.finally(() => {
          document.documentElement.removeAttribute("data-vt-theme");
        });
        return;
      } catch {
        document.documentElement.removeAttribute("data-vt-theme");
      }
    }

    document.documentElement.classList.add("is-theme-transitioning");
    applyTheme(next);
    window.setTimeout(() => {
      document.documentElement.classList.remove("is-theme-transitioning");
    }, 260);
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

  /* Routing: industry-standard Back/Forward popstate handling with per-entry scroll restoration */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const initialRoute = parseHash(window.location.hash);
    const state = window.history.state;
    const initIdx = state && typeof state.idx === "number" ? state.idx : 0;
    if (!state || typeof state.idx !== "number") {
      window.history.replaceState({ idx: initIdx, fromApp: true }, "", window.location.hash || "#/");
    }
    historyIndexRef.current = initIdx;
    routeByIdxRef.current.set(initIdx, initialRoute);
    workHostByIdxRef.current.set(initIdx, "apps");
    scrollByIdxRef.current.set(initIdx, window.scrollY);

    const onPopState = (event: PopStateEvent) => {
      const current = currentRouteRef.current;
      const target = parseHash(window.location.hash);
      const prevIdx = historyIndexRef.current;

      // Save leaving route's scroll offset before committing target
      scrollByIdxRef.current.set(prevIdx, window.scrollY);

      let targetIdx: number;
      if (event.state && typeof event.state.idx === "number") {
        targetIdx = event.state.idx;
      } else {
        targetIdx = prevIdx + 1;
        window.history.replaceState(
          { idx: targetIdx, fromApp: true },
          "",
          window.location.hash || getRouteHash(target),
        );
      }

      historyIndexRef.current = targetIdx;
      routeByIdxRef.current.set(targetIdx, target);

      setMobileMenuOpen(false);
      setTeamOpen(false);

      if (isSameRoute(current, target)) return;

      hasNavigatedRef.current = true;
      const isHistoryBack = targetIdx < prevIdx;
      const savedScrollY = scrollByIdxRef.current.get(targetIdx) ?? 0;
      const currentHost = workHostTabRef.current;
      const nextHost =
        target.name === "home"
          ? "home"
          : target.name === "apps"
            ? "apps"
            : workHostByIdxRef.current.get(targetIdx) ?? currentHost;

      const isBackFromWork =
        current.name === "work" && (target.name === "apps" || target.name === "home");
      const isBackFromNote = current.name === "note" && target.name === "writing";
      const isCompact = window.matchMedia("(max-width: 768px)").matches;
      const isBack = isHistoryBack || isBackFromWork || isBackFromNote;
      const isScrolled = isBackFromWork
        ? checkIsScrolled(workScrollYRef.current)
        : window.scrollY > 60;

      if (isBackFromWork) {
        setReturningSlug(current.slug);
      } else {
        setReturningSlug(null);
      }
      setCrtRevealDelay(
        (current.name === "apps" || current.name === "home") && target.name === "work" && !isCompact
          ? 400
          : 0,
      );

      const currentMotionKey = getTabKey(current, currentHost);
      const targetMotionKey = getTabKey(target, nextHost);
      const isSameMotionGroup = currentMotionKey === targetMotionKey;
      const useViewTransition = isSameMotionGroup;

      setTabDirNum(
        isHistoryBack || getTabOrder(target, phaseRef.current) < getTabOrder(current, phaseRef.current)
          ? -1
          : 1,
      );

      const restoreTargetScroll = () => {
        if (target.name === "work") {
          skipNextWorkScrollResetRef.current = true;
        }
        lenisRef.current?.scrollTo(savedScrollY, { immediate: true, force: true });
        window.scrollTo({ top: savedScrollY, behavior: "instant" });
        workScrollYRef.current = target.name === "work" ? savedScrollY : 0;
      };

      const apply = () => {
        if (target.name === "work") {
          workHostTabRef.current = nextHost;
        } else if (target.name === "home" || target.name === "apps") {
          workHostTabRef.current = target.name;
        }
        setRoute(target);
        currentRouteRef.current = target;
        if (target.name === "home") {
          if (!isCompact) {
            setPhase(savedScrollY > 52 ? "projects" : "intro");
          } else {
            setPhase("intro");
          }
        }
        if (useViewTransition) {
          pendingScrollTopRef.current = null;
          restoreTargetScroll();
        } else {
          pendingScrollTopRef.current = savedScrollY;
        }
      };

      if (useViewTransition) {
        vtDrivenRef.current = true;
        wheelCooldownRef.current = performance.now() + 500;
        runViewTransition({
          isBack,
          isLateral: current.name === "work" && target.name === "work",
          isScrolled,
          onCleanup: () => {
            vtDrivenRef.current = false;
          },
          apply,
        });
      } else {
        wheelCooldownRef.current = performance.now() + 500;
        apply();
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  /* scroll-driven phase swap with clean hysteresis and zero synchronous scroll fighting (desktop/tablet only) */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (route.name !== "home" || isCompactHome) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (performance.now() < wheelCooldownRef.current || pendingScrollTopRef.current !== null) {
        return;
      }
      const y = window.scrollY;
      setPhase((curr) => {
        if (curr === "intro" && y > 52) return "projects";
        if (curr === "projects" && y < 32) return "intro";
        return curr;
      });
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [route.name, isCompactHome]);

  /* Smooth wheel intent trigger:
     1) First scroll down transitions Intro -> Projects cleanly without overshooting.
     2) While viewing Projects on desktop/tablet, scrolling down INSIDE the Projects box stays locked on Projects;
        scrolling down from OUTSIDE the Projects box scrolls smoothly into the lower editorial sections. */
  const wheelCooldownRef = useRef(0);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (route.name !== "home" || isCompactHome) return;

    const onWheel = (event: WheelEvent) => {
      if (teamOpenRef.current) return;
      const now = performance.now();
      const curr = phaseRef.current;
      const y = window.scrollY;
      const targetEl = event.target as Element | null;
      const insideProjectsBox = Boolean(targetEl?.closest('[data-layer="Stage / Container"]'));

      if (now < wheelCooldownRef.current && y <= 240) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      if (curr === "projects" && y <= 240 && event.deltaY > 0 && insideProjectsBox) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      if (Math.abs(event.deltaY) < 12) return;

      if (event.deltaY > 0 && curr === "intro") {
        event.preventDefault();
        event.stopPropagation();
        wheelCooldownRef.current = now + 650;
        setPhase("projects");
        if (lenisRef.current) {
          lenisRef.current.scrollTo(140, { duration: 0.55 });
        } else {
          window.scrollTo({ top: 140, behavior: "smooth" });
        }
      } else if (event.deltaY < 0 && curr === "projects" && y <= 185) {
        event.preventDefault();
        event.stopPropagation();
        wheelCooldownRef.current = now + 650;
        setPhase("intro");
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 0.55 });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    };

    let touchStartY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (teamOpenRef.current) return;
      const curr = phaseRef.current;
      const y = window.scrollY;
      if (curr !== "projects" || y > 240) return;
      const currentY = event.touches[0]?.clientY ?? touchStartY;
      const scrollingDown = touchStartY - currentY > 4;
      const targetEl = event.target as Element | null;
      const insideProjectsBox = Boolean(targetEl?.closest('[data-layer="Stage / Container"]'));
      if (scrollingDown && insideProjectsBox) {
        event.preventDefault();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [route.name, isCompactHome]);

  const togglePhase = useCallback(() => {
    const next = phaseRef.current === "intro" ? "projects" : "intro";
    wheelCooldownRef.current = performance.now() + 620;
    setPhase(next);
    window.scrollTo({ top: next === "projects" ? 140 : 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 90);
    return () => window.clearTimeout(timer);
  }, []);

  /* Warm lazy route chunks & Team video during browser idle so tab switches and Team open instantly */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const warmAll = () => {
      loadProjectFigures().catch(() => {});
      loadAboutView().catch(() => {});
      loadWritingView().catch(() => {});
      loadPlaygroundView().catch(() => {});
      loadContactView().catch(() => {});
      warmTeamVideo();
    };
    const timer = window.setTimeout(() => {
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
      if (typeof ric === "function") {
        ric(warmAll);
      } else {
        warmAll();
      }
    }, 1400);
    return () => window.clearTimeout(timer);
  }, []);

  const navigateTo = useCallback(
    (
      target: Route,
      options?: { replace?: boolean; targetPhase?: "intro" | "projects"; isBack?: boolean; returningSlug?: string | null },
    ) => {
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
      hasNavigatedRef.current = true;
      const hash = getRouteHash(target);
      const replace = options?.replace ?? false;
      const prevIdx = historyIndexRef.current;
      scrollByIdxRef.current.set(prevIdx, window.scrollY);

      const nextHost: "home" | "apps" =
        target.name === "home"
          ? "home"
          : target.name === "apps"
            ? "apps"
            : target.name === "work"
              ? current.name === "home"
                ? "home"
                : current.name === "work"
                  ? workHostTabRef.current
                  : "apps"
              : workHostTabRef.current;

      const nextIdx = replace ? prevIdx : prevIdx + 1;
      if (!replace) {
        for (const k of Array.from(routeByIdxRef.current.keys())) {
          if (k >= nextIdx) routeByIdxRef.current.delete(k);
        }
        for (const k of Array.from(scrollByIdxRef.current.keys())) {
          if (k >= nextIdx) scrollByIdxRef.current.delete(k);
        }
        for (const k of Array.from(workHostByIdxRef.current.keys())) {
          if (k >= nextIdx) workHostByIdxRef.current.delete(k);
        }
      }
      historyIndexRef.current = nextIdx;
      routeByIdxRef.current.set(nextIdx, target);
      workHostByIdxRef.current.set(nextIdx, nextHost);
      scrollByIdxRef.current.set(nextIdx, target.name === "home" && targetPhase === "projects" ? 120 : 0);

      if (replace) {
        window.history.replaceState({ idx: nextIdx, fromApp: true }, "", hash);
      } else {
        window.history.pushState({ idx: nextIdx, fromApp: true }, "", hash);
      }

      const isLateral = target.name === "work" && current.name === "work";
      const isSameMotionGroup =
        getTabKey(current, workHostTabRef.current) === getTabKey(target, nextHost);
      const isCompact =
        typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
      const useViewTransition =
        isSameMotionGroup || (current.name === "work" && target.name === "apps");

      setTabDirNum(
        options?.isBack || getTabOrder(target, targetPhase) < getTabOrder(current, phaseRef.current)
          ? -1
          : 1,
      );

      const apply = () => {
        workHostTabRef.current = nextHost;
        workScrollYRef.current = 0;
        if (target.name === "work") {
          setReturningSlug(null);
          setCrtRevealDelay((current.name === "apps" || current.name === "home") && !isCompact ? 400 : 0);
        } else {
          setReturningSlug(options?.returningSlug ?? null);
          setCrtRevealDelay(0);
        }
        if (target.name === "home") {
          wheelCooldownRef.current = performance.now() + 500;
          if (targetPhase === "projects") {
            setPhase("projects");
            if (!useViewTransition) {
              pendingScrollTopRef.current = 120;
            } else {
              window.scrollTo({ top: 120, behavior: "instant" });
            }
          } else {
            setPhase("intro");
            if (!useViewTransition) {
              pendingScrollTopRef.current = 0;
            } else {
              window.scrollTo({ top: 0, behavior: "instant" });
            }
          }
        } else {
          if (!useViewTransition) {
            pendingScrollTopRef.current = 0;
          } else {
            lenisRef.current?.scrollTo(0, { immediate: true, force: true });
            window.scrollTo({ top: 0, behavior: "instant" });
          }
        }
        setRoute(target);
        currentRouteRef.current = target;
      };

      if (!useViewTransition) {
        apply();
      } else {
        vtDrivenRef.current = true;
        runViewTransition({
          isBack: options?.isBack,
          isLateral,
          isScrolled: options?.isBack ? checkIsScrolled(workScrollYRef.current) : false,
          onCleanup: () => {
            vtDrivenRef.current = false;
          },
          apply,
        });
      }
    },
    [],
  );

  const goBackToProjects = useCallback(() => {
    const current = currentRouteRef.current;
    const slug = current.name === "work" ? current.slug : lastWorkSlugRef.current;
    const prevIdx = historyIndexRef.current - 1;
    const prevRoute = prevIdx >= 0 ? routeByIdxRef.current.get(prevIdx) : undefined;

    if (prevIdx >= 0 && prevRoute?.name === "apps") {
      playClick();
      window.history.back();
      return;
    }

    navigateTo({ name: "apps" }, { isBack: true, returningSlug: slug ?? null });
  }, [navigateTo]);

  const goBackToWriting = useCallback(() => {
    const prevIdx = historyIndexRef.current - 1;
    const prevRoute = prevIdx >= 0 ? routeByIdxRef.current.get(prevIdx) : undefined;

    if (prevIdx >= 0 && prevRoute?.name === "writing") {
      playClick();
      window.history.back();
      return;
    }

    navigateTo({ name: "writing" }, { isBack: true });
  }, [navigateTo]);

  const projectSwitchTimerRef = useRef<number | null>(null);
  const projectBlurEndTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (projectSwitchTimerRef.current) window.clearTimeout(projectSwitchTimerRef.current);
      if (projectBlurEndTimerRef.current) window.clearTimeout(projectBlurEndTimerRef.current);
    };
  }, []);

  const open = useCallback(
    (slug: string, options?: { replace?: boolean }) =>
      navigateTo({ name: "work", slug }, options),
    [navigateTo],
  );

  // Slow, unhurried Gaussian-blur scroll-up dissolve scoped to project details only
  const openNextProject = useCallback(
    (slug: string) => {
      playClick();
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || typeof window === "undefined") {
        open(slug, { replace: true });
        return;
      }

      if (projectSwitchTimerRef.current) window.clearTimeout(projectSwitchTimerRef.current);
      if (projectBlurEndTimerRef.current) window.clearTimeout(projectBlurEndTimerRef.current);

      const rootEl = document.documentElement;
      rootEl.setAttribute("data-project-blur", "out");

      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, {
          duration: 1.05,
          easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
        });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      projectSwitchTimerRef.current = window.setTimeout(() => {
        const nextRoute: Route = { name: "work", slug };
        const hash = getRouteHash(nextRoute);
        const prevIdx = historyIndexRef.current;
        scrollByIdxRef.current.set(prevIdx, 0);
        const nextIdx = prevIdx + 1;
        for (const k of Array.from(routeByIdxRef.current.keys())) {
          if (k >= nextIdx) routeByIdxRef.current.delete(k);
        }
        for (const k of Array.from(scrollByIdxRef.current.keys())) {
          if (k >= nextIdx) scrollByIdxRef.current.delete(k);
        }
        for (const k of Array.from(workHostByIdxRef.current.keys())) {
          if (k >= nextIdx) workHostByIdxRef.current.delete(k);
        }
        historyIndexRef.current = nextIdx;
        routeByIdxRef.current.set(nextIdx, nextRoute);
        workHostByIdxRef.current.set(nextIdx, workHostTabRef.current);
        scrollByIdxRef.current.set(nextIdx, 0);
        window.history.pushState({ idx: nextIdx, fromApp: true }, "", hash);
        workScrollYRef.current = 0;

        rootEl.setAttribute("data-project-blur", "in");
        setCrtRevealDelay(0);
        setRoute(nextRoute);
        currentRouteRef.current = nextRoute;

        projectBlurEndTimerRef.current = window.setTimeout(() => {
          rootEl.removeAttribute("data-project-blur");
        }, 980);
      }, 780);
    },
    [open],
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

  const goWork = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "apps") {
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (current.name === "work") {
      playClick();
      goBackToProjects();
      return;
    }
    navigateTo({ name: "apps" });
  }, [goBackToProjects, navigateTo]);

  const goAbout = useCallback(() => {
    const current = currentRouteRef.current;
    if (current.name === "about") {
      playClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigateTo({ name: "about" });
  }, [navigateTo]);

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

  const handleFooterNavigate = useCallback(
    (target: "home" | "work" | "about" | "writing" | "playground" | "contact" | "privacy" | "terms") => {
      if (target === "home") {
        playClick();
        goHome();
      } else if (target === "work") {
        goWork();
      } else if (target === "about") {
        goAbout();
      } else if (target === "writing") {
        goWriting();
      } else if (target === "playground") {
        goPlayground();
      } else if (target === "contact") {
        goContact();
      } else {
        navigateTo({ name: target });
      }
    },
    [goHome, goWork, goAbout, goWriting, goPlayground, goContact, navigateTo],
  );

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

  const navTabs = [
    {
      label: "Apps",
      href: "#/apps",
      active:
        route.name === "apps" ||
        route.name === "work" ||
        (route.name === "home" && !isCompactHome && phase === "projects"),
      onClick: goWork,
    },
    {
      label: "About",
      href: "#/about",
      active: route.name === "about",
      onClick: goAbout,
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
  ] as const;

  const headerVisible = Boolean(isReduced) || (route.name === "home" ? booted : fontsReady);

  return (
    <div
      className="about"
      data-theme={theme}
      data-view={route.name}
      data-boot={bootRevealing ? "in" : undefined}
    >
      {!booted && route.name === "home" ? <BootReveal onDone={handleBooted} /> : null}

      <div className="about-dot-grid" aria-hidden="true" />
      <div className="about-grain" aria-hidden="true" />

      <header
        className={`about-header${isPageScrolled ? " is-scrolled" : ""}${!headerVisible ? " is-boot-hidden" : ""}`}
      >
        <div className="about-shell about-header-row">
          <motion.button
            type="button"
            className="about-monogram"
            onClick={() => {
              playClick();
              goHome();
            }}
            whileTap={isReduced ? undefined : { scale: 0.92 }}
            aria-label="Home"
          >
            <BrandIcon size={28} />
          </motion.button>

          <div className="about-actions">
            <LayoutGroup id="navbar-tabs">
              <nav className="about-nav-tabs" aria-label="Sections">
                {navTabs.map((tab) => (
                  <a
                    key={tab.label}
                    href={tab.href}
                    className={`about-nav-link ${tab.active ? "is-active" : ""}`}
                    onPointerEnter={() => {
                      if (tab.label === "About") loadAboutView().catch(() => {});
                      else if (tab.label === "Writing") loadWritingView().catch(() => {});
                      else if (tab.label === "Playground") loadPlaygroundView().catch(() => {});
                      else if (tab.label === "Contact") loadContactView().catch(() => {});
                      else if (tab.label === "Apps") loadProjectFigures().catch(() => {});
                    }}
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

            <span className="about-divider about-nav-divider" aria-hidden="true" />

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

            <button
              type="button"
              className="mobile-menu-trigger"
              onClick={() => {
                playClick();
                setMobileMenuOpen((v) => !v);
              }}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <circle cx="4" cy="4" r="1.05" />
                  <circle cx="6" cy="6" r="1.05" />
                  <circle cx="8" cy="8" r="1.05" />
                  <circle cx="10" cy="10" r="1.05" />
                  <circle cx="12" cy="12" r="1.05" />
                  <circle cx="12" cy="4" r="1.05" />
                  <circle cx="10" cy="6" r="1.05" />
                  <circle cx="6" cy="10" r="1.05" />
                  <circle cx="4" cy="12" r="1.05" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <circle cx="3" cy="5.5" r="1.05" />
                  <circle cx="6.3" cy="5.5" r="1.05" />
                  <circle cx="9.6" cy="5.5" r="1.05" />
                  <circle cx="13" cy="5.5" r="1.05" />
                  <circle cx="3" cy="10.5" r="1.05" />
                  <circle cx="6.3" cy="10.5" r="1.05" />
                  <circle cx="9.6" cy="10.5" r="1.05" />
                  <circle cx="13" cy="10.5" r="1.05" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <ScrollMorphLoader enabled={headerVisible} />

      {/* Tablet & Mobile Floating Frosted Menu Panel (exact Nothing pure-opacity fade directly below topbar) */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            key="mobile-drawer-backdrop"
            className="mobile-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              className="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              data-lenis-prevent="true"
              initial={isReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
              animate={isReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <nav className="mobile-drawer-nav" aria-label="Mobile sections">
                {navTabs.map((tab) => (
                  <a
                    key={tab.label}
                    href={tab.href}
                    className={`mobile-drawer-link${tab.active ? " is-active" : ""}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      tab.onClick();
                    }}
                  >
                    <span>{tab.label}</span>
                    {tab.label === "Apps" ? (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                        <circle cx="4" cy="2.5" r="1" />
                        <circle cx="6.2" cy="4.2" r="1" />
                        <circle cx="8.2" cy="6" r="1" />
                        <circle cx="6.2" cy="7.8" r="1" />
                        <circle cx="4" cy="9.5" r="1" />
                      </svg>
                    ) : tab.active ? (
                      <span className="signal-sq" aria-hidden="true" />
                    ) : null}
                  </a>
                ))}
                <button
                  type="button"
                  className="mobile-drawer-link"
                  onClick={() => {
                    playClick();
                    setMobileMenuOpen(false);
                    if (route.name !== "home" || phase !== "intro") {
                      goHome();
                      window.setTimeout(() => setTeamOpen(true), 260);
                    } else {
                      setTeamOpen(true);
                    }
                  }}
                >
                  <span>Team</span>
                </button>
              </nav>

              <div className="mobile-drawer-foot">
                <button
                  type="button"
                  className="mobile-drawer-email"
                  onClick={() => {
                    playClick();
                    copyEmail();
                  }}
                >
                  {copied ? "COPIED EMAIL" : ABOUT.email.toUpperCase()}
                </button>
                <div className="mobile-drawer-legal">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleFooterNavigate("privacy");
                    }}
                  >
                    Privacy
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleFooterNavigate("terms");
                    }}
                  >
                    Terms
                  </button>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <main className="about-main">
        <AnimatePresence
          mode={vtDrivenRef.current ? "sync" : "wait"}
          custom={tabDirNum}
          onExitComplete={() => {
            if (pendingScrollTopRef.current !== null) {
              const top = pendingScrollTopRef.current;
              pendingScrollTopRef.current = null;
              if (lenisRef.current) {
                lenisRef.current.scrollTo(top, { immediate: true });
              } else {
                window.scrollTo({ top, behavior: "instant" });
              }
            }
          }}
        >
          <motion.div
            key={getTabKey(route, workHostTabRef.current)}
            custom={tabDirNum}
            variants={isReduced ? tabReducedVariants : tabVariants}
            initial={
              vtDrivenRef.current ||
              !hasNavigatedRef.current ||
              (isCompactHome && route.name === "work")
                ? false
                : "enter"
            }
            animate={fontsReady ? "center" : "enter"}
            exit={
              vtDrivenRef.current || (isCompactHome && route.name === "work")
                ? { opacity: 0, display: "none", transition: { duration: 0 } }
                : "exit"
            }
            style={{ width: "100%", minHeight: "calc(100svh - 72px)" }}
          >
            <Suspense fallback={<div style={{ minHeight: "calc(100svh - 72px)" }} aria-hidden="true" />}>
            {route.name === "work" && project ? (
          <article className="about-article is-project-page" style={{ viewTransitionName: "article-content" }}>
            <ScrollSectionNav sections={sectionItems} />
            <div className="about-article-container">
              <AppStoreShowcase
                project={project}
                onBackAll={goBackToProjects}
                onOpenContact={goContact}
                crtHero={
                  <div
                    className="prod-hero-tv-inner"
                    data-vt-thumb=""
                    style={{ viewTransitionName: isReduced ? undefined : "project-thumb" }}
                  >
                    <AppCrtHero key={project.slug} slug={project.slug} label={project.title} />
                  </div>
                }
                deepContent={
                  <>
                    <div className="about-article-body prod-deep-body">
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
                                <div className={`about-figure-frame${index === 1 ? " is-demo-pair" : ""}`}>
                                  <Suspense fallback={null}>
                                    <ProjectFigure slug={project.slug} index={index} />
                                  </Suspense>
                                </div>
                              </figure>
                            ) : null}
                          </section>
                        );
                      })}
                    </div>

                    <div className="about-project-support">
                      <p className="about-project-support-text">
                        {project.company} is built independently with zero ads or trackers.
                      </p>
                      <div className="about-project-support-actions">
                        <a
                          href={ABOUT.support.buyMeCoffeeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="about-project-support-link"
                          onClick={playClick}
                        >
                          Buy me a coffee ↗
                        </a>
                        <a
                          href={ABOUT.support.githubSponsorsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="about-project-support-link"
                          onClick={playClick}
                        >
                          Sponsor ↗
                        </a>
                      </div>
                    </div>
                  </>
                }
              />

              {others[0] ? (
                <NextProjectBanner
                  nextProject={others[0]}
                  onOpen={openNextProject}
                />
              ) : null}
            </div>
          </article>
        ) : route.name === "apps" ? (
          <AppsView
            desktopDock={<ProjectsList onOpen={open} initialSlug={returningSlug} />}
            onOpenApp={open}
            onOpenAbout={goAbout}
          />
        ) : route.name === "about" ? (
          <AboutView
            copied={copied}
            onCopyEmail={copyEmail}
            onOpenProject={(slug) => open(slug)}
            onOpenWriting={goWriting}
            onOpenPlayground={goPlayground}
            onOpenContact={goContact}
            onOpenWork={goWork}
            onPlayClick={playClick}
          />
        ) : route.name === "writing" ? (
          <WritingView onSelectNote={openNote} onOpenPlayground={goPlayground} />
        ) : route.name === "note" ? (
          <NoteView
            slug={(route as { name: "note"; slug: string }).slug}
            onBack={goBackToWriting}
            onSelectNote={(slug) => openNote(slug, { replace: true })}
          />
        ) : route.name === "playground" ? (
          <PlaygroundView onOpenContact={goContact} />
        ) : route.name === "contact" ? (
          <ContactView onOpenApps={goWork} />
        ) : route.name === "privacy" || route.name === "terms" ? (
          <LegalView
            mode={route.name}
            onBackHome={() => {
              playClick();
              goHome();
            }}
            onOpenContact={goContact}
          />
        ) : isCompactHome ? (
          <div className="mobile-home-flow" style={{ viewTransitionName: "home-content" }}>
            <section className="mobile-home-section mobile-home-intro">
              <div className="mobile-hero-backdrop" aria-hidden="true">
                <img
                  src="/mobile-hero-bg.jpg"
                  alt=""
                  className="mobile-hero-backdrop-img"
                  decoding="sync"
                  fetchPriority="high"
                />
                <TiltPrismField
                  className="mobile-hero-prism"
                  active={route.name === "home" && isCompactHome}
                />
                <span className="mobile-hero-backdrop-scrim" />
              </div>

              <div className="mobile-hero-frame" aria-hidden="true">
                <span className="mobile-hero-corner is-tl" />
                <span className="mobile-hero-corner is-tr" />
                <span className="mobile-hero-corner is-bl" />
                <span className="mobile-hero-corner is-br" />
              </div>

              <div className="mobile-hero-top-meta">
                <span className="stage-live-row">
                  <span className="stage-live-dot" />
                  <span>WEGREWUP · STUDIO</span>
                </span>
                <span className="mobile-hero-index">04 APPS · 2026</span>
              </div>

              <div className="mobile-hero-inner">
                <div className="mobile-hero-badge">
                  <span className="mobile-hero-mark-chip" aria-hidden="true">
                    <BrandIcon size={20} />
                  </span>
                  <span className="mobile-hero-brand">wegrewup.</span>
                </div>

                <h1 className="mobile-hero-statement">
                  Software you don’t <span className="font-serif-italic">outgrow</span>.
                </h1>

                <p className="mobile-hero-sub">
                  Quiet apps and tactile interfaces crafted to age well — from first screen to last.
                </p>

                <div className="mobile-hero-cta-row">
                  <button
                    type="button"
                    className="home-cta-primary"
                    onClick={goWork}
                  >
                    <span>Explore apps</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                  <button
                    type="button"
                    className="home-cta-secondary"
                    onClick={goAbout}
                  >
                    About us
                  </button>
                </div>
              </div>

              <span className="mobile-hero-coords" aria-hidden="true">
                16.40°N · 74.38°E
              </span>

              <button
                type="button"
                className="mobile-hero-scroll-pill"
                onClick={() => {
                  playClick();
                  document.getElementById("mobile-home-projects")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                aria-label="Scroll to apps"
              >
                <svg
                  className="mobile-hero-dot-matrix"
                  width="16"
                  height="22"
                  viewBox="0 0 18 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle className="dm-dot dm-r0" cx="2.4" cy="3" r="1.15" />
                  <circle className="dm-dot dm-r0" cx="15.6" cy="3" r="1.15" />
                  <circle className="dm-dot dm-r1" cx="5.7" cy="6.6" r="1.15" />
                  <circle className="dm-dot dm-r1" cx="12.3" cy="6.6" r="1.15" />
                  <circle className="dm-dot dm-r2" cx="9" cy="10.2" r="1.15" />
                  <circle className="dm-dot dm-r3" cx="2.4" cy="13.8" r="1.15" />
                  <circle className="dm-dot dm-r3" cx="15.6" cy="13.8" r="1.15" />
                  <circle className="dm-dot dm-r4" cx="5.7" cy="17.4" r="1.15" />
                  <circle className="dm-dot dm-r4" cx="12.3" cy="17.4" r="1.15" />
                  <circle className="dm-dot dm-r5" cx="9" cy="21" r="1.15" />
                </svg>
              </button>
            </section>

            <section id="mobile-home-projects" className="mobile-home-section mobile-home-projects">
              <h2 className="mobile-section-heading">
                Apps you can open and feel.
              </h2>

              <HomePerspectiveDeck
                variant="compact"
                onOpenApp={open}
                onOpenApps={goWork}
              />
            </section>

            <MobileHomeSections
              onOpenNote={(slug) => openNote(slug)}
              onOpenWriting={goWriting}
              onOpenContact={goContact}
              onCopyEmail={copyEmail}
              copied={copied}
            />
          </div>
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
                    bottomSlot={<ScrollHint phase={phase} onScrollDown={togglePhase} />}
                    showTeamTrigger={phase === "intro"}
                    teamOpen={teamOpen}
                    onOpenApp={open}
                    onOpenTeam={() => {
                      playClick();
                      setTeamOpen(true);
                    }}
                    onCloseTeam={() => {
                      playClick();
                      setTeamOpen(false);
                    }}
                  >
                    <StageContainer state={phase}>
                      <AnimatePresence mode="wait" initial={false}>
                        {phase === "intro" ? (
                          <motion.div
                            key="intro"
                            initial={
                              isInitialMount.current || vtDrivenRef.current
                                ? false
                                : isReduced
                                  ? stageContentReducedInitial
                                  : stageContentInitial
                            }
                            animate={
                              isInitialMount.current || vtDrivenRef.current
                                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                                : isReduced
                                  ? stageContentReducedAnimate
                                  : stageContentAnimate
                            }
                            exit={isReduced ? stageContentReducedExit : stageContentExit}
                            className="w-full min-w-0"
                          >
                            <div className="about-intro about-home-tagline-wrap">
                              <span className="about-home-mark about-home-mark-badge" aria-hidden="true">
                                <BrandIcon size={28} />
                              </span>

                              <h2 className="about-stage-heading about-signature-heading">
                                wegrewup.
                              </h2>

                              <p className="about-home-tagline">
                                Software you don’t{" "}
                                <span className="font-serif-italic">outgrow</span>.
                              </p>

                              <p className="about-home-subcopy">
                                We build quiet, thoughtful apps and interfaces meant to age well — made with care from the first screen to the last interaction.
                              </p>

                              <div className="home-cta-row">
                                <button
                                  type="button"
                                  className="home-cta-primary"
                                  onClick={goWork}
                                >
                                  <span>Explore apps</span>
                                  <span aria-hidden="true">↗</span>
                                </button>
                                <button
                                  type="button"
                                  className="home-cta-secondary"
                                  onClick={goAbout}
                                >
                                  About us
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="projects"
                            initial={
                              isInitialMount.current || vtDrivenRef.current
                                ? false
                                : isReduced
                                  ? stageContentReducedInitial
                                  : stageContentInitial
                            }
                            animate={
                              isInitialMount.current || vtDrivenRef.current
                                ? { opacity: 1, y: 0, transition: { duration: 0 } }
                                : isReduced
                                  ? stageContentReducedAnimate
                                  : stageContentAnimate
                            }
                            exit={isReduced ? stageContentReducedExit : stageContentExit}
                            className="w-full min-w-0"
                          >
                            <ProjectsList
                              onOpen={open}
                              initialSlug={returningSlug}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </StageContainer>
                  </Stage>
                </div>
              </div>
            </section>

            <div className="desktop-home-below">
              <HomePerspectiveDeck
                variant="desktop"
                onOpenApp={open}
                onOpenApps={goWork}
              />
              <MobileHomeSections
                onOpenNote={(slug) => openNote(slug)}
                onOpenWriting={goWriting}
                onOpenContact={goContact}
                onCopyEmail={copyEmail}
                copied={copied}
              />
            </div>
          </>
        )}
            <StudioFooter onNavigate={handleFooterNavigate} />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <AnimatePresence>
        {route.name === "home" ? (
          <motion.div
            key="home-clock"
            initial={!hasNavigatedRef.current || isReduced ? false : { opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.28, delay: hasNavigatedRef.current ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={{ opacity: 0, transition: { duration: 0.14, ease: "easeOut" } }}
          >
            <Clock />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
