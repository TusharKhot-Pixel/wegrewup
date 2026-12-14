import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT, ABOUT_PROJECTS } from "../content/about";

interface ShowcaseSlide {
  slug: string;
  company: string;
  tag: string;
  title: string;
  kind: "video" | "image";
  src: string;
  poster?: string;
}

const HERO_SLIDES: ShowcaseSlide[] = [
  {
    slug: "dote",
    company: "DOTe",
    tag: "FILE MANAGER",
    title: "A file manager with the soul of a dot-matrix display",
    kind: "video",
    src: "/showcase/dote/intro.mp4",
    poster: "/pills/dote.jpg",
  },
  {
    slug: "nto",
    company: "NTO",
    tag: "CLOUD AUDIO",
    title: "A music player for your library and your cloud",
    kind: "image",
    src: "/pills/nto.jpg",
  },
  {
    slug: "gute",
    company: "GUTe",
    tag: "RHYTHM LOG",
    title: "Track digestion calmly without streaks or noise",
    kind: "image",
    src: "/pills/wegrewup.jpg",
  },
  {
    slug: "wegrewup",
    company: "wegrewup",
    tag: "INTERFACE INDEX",
    title: "An annotated index of interface craft",
    kind: "image",
    src: "/showcase/wegrewup-crt.jpg",
  },
];

interface HomeHeroProps {
  isCompact: boolean;
  prismNode: ReactNode;
  teamOpen: boolean;
  teamVideoSrc: string;
  onOpenApp: (slug: string) => void;
  onExploreApps: () => void;
  onOpenAbout: () => void;
  onScrollDown: () => void;
  onOpenTeam: () => void;
  onCloseTeam: () => void;
  warmTeamVideo: () => void;
}

export function HomeHero({
  isCompact,
  prismNode,
  teamOpen,
  teamVideoSrc,
  onOpenApp,
  onExploreApps,
  onOpenAbout,
  onScrollDown,
  onOpenTeam,
  onCloseTeam,
  warmTeamVideo,
}: HomeHeroProps) {
  const isReduced = useReducedMotion();
  const stageRef = useRef<HTMLElement | null>(null);
  const slabRef = useRef<HTMLDivElement | null>(null);

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [pausedCycle, setPausedCycle] = useState(false);
  const [teamSound, setTeamSound] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const activeSlide = HERO_SLIDES[activeSlideIdx] ?? HERO_SLIDES[0];

  // Auto-advance calmly when idle on hero
  useEffect(() => {
    if (pausedCycle || teamOpen || isReduced) return;
    const id = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [pausedCycle, teamOpen, isReduced]);

  // Ambient stage cursor glow
  useEffect(() => {
    const el = stageRef.current;
    if (!el || isCompact || isReduced || teamOpen || typeof window === "undefined") return;
    let raf = 0;
    let nx = 0.62;
    let ny = 0.45;

    const commit = () => {
      raf = 0;
      el.style.setProperty("--h2-mx", `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty("--h2-my", `${(ny * 100).toFixed(1)}%`);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      if (!raf) raf = window.requestAnimationFrame(commit);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [isCompact, isReduced, teamOpen]);

  // Interactive 3D tilt on floating glass showcase slab
  const handleSlabMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = slabRef.current;
      if (!el || isReduced || e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - y) * 11;
      const ry = (x - 0.5) * 13;
      el.style.setProperty("--slab-rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--slab-ry", `${ry.toFixed(2)}deg`);
      el.style.setProperty("--slab-gx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--slab-gy", `${(y * 100).toFixed(1)}%`);
    },
    [isReduced]
  );

  const handleSlabLeave = useCallback(() => {
    setPausedCycle(false);
    const el = slabRef.current;
    if (!el) return;
    el.style.setProperty("--slab-rx", "0deg");
    el.style.setProperty("--slab-ry", "0deg");
    el.style.setProperty("--slab-gx", "30%");
    el.style.setProperty("--slab-gy", "25%");
  }, []);

  useEffect(() => {
    if (!teamOpen) {
      setVideoReady(false);
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTeamSound(false);
        onCloseTeam();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [teamOpen, onCloseTeam]);

  const scrollTargetId = isCompact ? "mobile-home-projects" : "desktop-home-apps";

  const triggerScrollDown = () => {
    if (!isCompact) {
      onScrollDown();
      return;
    }
    document.getElementById(scrollTargetId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (isCompact) {
    return (
      <section className="mobile-home-section mobile-home-intro hero2-mobile-stage">
        <div className="mobile-hero-backdrop" aria-hidden="true">
          <img
            src="/mobile-hero-bg.jpg"
            alt=""
            className="mobile-hero-backdrop-img"
            decoding="sync"
            fetchPriority="high"
          />
          {prismNode}
          <span className="mobile-hero-backdrop-scrim" />
        </div>

        <div className="hero2-mob-content">
          <div className="hero2-eyebrow">
            <span className="hero2-eyebrow-dot" aria-hidden="true" />
            <span>wegrewup</span>
            <span className="hero2-eyebrow-sep" aria-hidden="true">/</span>
            <span>indie studio</span>
          </div>

          <h1 className="hero2-mob-h1">
            Software
            <br />
            you don’t <span className="font-serif-italic hero2-italic-glow">outgrow</span>.
          </h1>

          <p className="hero2-mob-sub">
            Thoughtful Android apps & interfaces built to age well — without ads or noise.
          </p>

          {/* Interactive live preview glass instrument */}
          <div className="hero2-slab hero2-mob-slab">
            <button
              type="button"
              className="hero2-slab-media-btn"
              onClick={() => onOpenApp(activeSlide.slug)}
              aria-label={`Open ${activeSlide.company}`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.slug}
                  className="hero2-slab-frame"
                  initial={isReduced ? false : { opacity: 0, filter: "blur(5px)", scale: 1.02 }}
                  animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                  exit={isReduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeSlide.kind === "video" ? (
                    <video
                      src={activeSlide.src}
                      poster={activeSlide.poster}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      className="hero2-slab-asset"
                    />
                  ) : (
                    <img
                      src={activeSlide.src}
                      alt={activeSlide.company}
                      className="hero2-slab-asset"
                      decoding="async"
                    />
                  )}
                  <span className="hero2-slab-pill-tag">
                    {activeSlide.company} · {activeSlide.tag}
                  </span>
                  <span className="hero2-slab-open-badge" aria-hidden="true">↗</span>
                </motion.div>
              </AnimatePresence>
            </button>

            <div className="hero2-slab-switchers" role="tablist" aria-label="Preview showcase">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.slug}
                  type="button"
                  role="tab"
                  aria-selected={activeSlideIdx === idx}
                  className={`hero2-switcher-btn${activeSlideIdx === idx ? " is-active" : ""}`}
                  onClick={() => {
                    setPausedCycle(true);
                    setActiveSlideIdx(idx);
                  }}
                >
                  {slide.company}
                </button>
              ))}
            </div>
          </div>

          <div className="hero2-actions hero2-mob-actions">
            <button type="button" className="hero2-btn-primary" onClick={onExploreApps}>
              <span>Explore apps</span>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="hero2-btn-secondary" onClick={onOpenAbout}>
              About studio
            </button>
          </div>
        </div>

        <button
          type="button"
          className="mobile-hero-scroll-pill"
          onClick={triggerScrollDown}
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
    );
  }

  return (
    <section ref={stageRef} className="hero2-stage" aria-label="wegrewup introduction">
      <div className="home-hero-wallpaper" aria-hidden="true">
        <img
          src="/home-wallpaper-desktop.jpg"
          alt=""
          className="home-hero-wallpaper-img"
          decoding="sync"
          fetchPriority="high"
        />
        <span className="home-hero-wallpaper-scrim hero2-scrim" />
      </div>
      {prismNode}
      <div className="hero2-cursor-glow" aria-hidden="true" />

      <motion.div
        className="hero2-container"
        animate={
          teamOpen
            ? isReduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, filter: "blur(6px)" }
            : { opacity: 1, scale: 1, filter: "blur(0px)" }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: teamOpen ? "none" : "auto" }}
      >
        {/* Left Monumental Editorial Typography */}
        <div className="hero2-copy">
          <div className="hero2-eyebrow">
            <span className="hero2-eyebrow-dot" aria-hidden="true" />
            <span>wegrewup</span>
            <span className="hero2-eyebrow-sep" aria-hidden="true">/</span>
            <span>independent software studio</span>
          </div>

          <h1 className="hero2-h1">
            <span className="hero2-h1-line">Software</span>
            <span className="hero2-h1-line">you don’t</span>
            <span className="hero2-h1-line">
              <span className="font-serif-italic hero2-italic-glow">outgrow</span>.
            </span>
          </h1>

          <p className="hero2-sub">
            Thoughtful Android apps and tactile interfaces engineered without ads, noise, or bloat — built to age well from the first screen to the last.
          </p>

          <div className="hero2-actions">
            <button type="button" className="hero2-btn-primary" onClick={onExploreApps}>
              <span>Explore apps</span>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="hero2-btn-secondary" onClick={onOpenAbout}>
              About us
            </button>
            <button
              type="button"
              className="hero2-btn-ghost"
              onPointerEnter={warmTeamVideo}
              onClick={onOpenTeam}
            >
              <span className="hero2-team-dot" aria-hidden="true" />
              <span>Inside the studio</span>
            </button>
          </div>
        </div>

        {/* Right Interactive 3D Floating Frosted Showcase Instrument */}
        <div className="hero2-showcase-col">
          <div
            ref={slabRef}
            className="hero2-slab hero2-desk-slab"
            onPointerEnter={() => setPausedCycle(true)}
            onPointerMove={handleSlabMove}
            onPointerLeave={handleSlabLeave}
          >
            <div className="hero2-slab-top">
              <span className="hero2-slab-counter">
                {String(activeSlideIdx + 1).padStart(2, "0")} / {String(ABOUT_PROJECTS.length).padStart(2, "0")} · {activeSlide.tag}
              </span>
              <button
                type="button"
                className="hero2-slab-open-link"
                onClick={() => onOpenApp(activeSlide.slug)}
              >
                Open {activeSlide.company} ↗
              </button>
            </div>

            <button
              type="button"
              className="hero2-slab-media-btn"
              onClick={() => onOpenApp(activeSlide.slug)}
              aria-label={`Open ${activeSlide.company} app page`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.slug}
                  className="hero2-slab-frame"
                  initial={isReduced ? false : { opacity: 0, filter: "blur(6px)", scale: 1.03 }}
                  animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                  exit={isReduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeSlide.kind === "video" ? (
                    <video
                      src={activeSlide.src}
                      poster={activeSlide.poster}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      className="hero2-slab-asset"
                    />
                  ) : (
                    <img
                      src={activeSlide.src}
                      alt={activeSlide.company}
                      className="hero2-slab-asset"
                      decoding="async"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </button>

            <div className="hero2-slab-foot">
              <div className="hero2-slab-caption">
                <span className="hero2-slab-title">{activeSlide.company}</span>
                <span className="hero2-slab-desc">{activeSlide.title}</span>
              </div>

              <div className="hero2-slab-switchers" role="tablist" aria-label="Select featured app">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.slug}
                    type="button"
                    role="tab"
                    aria-selected={activeSlideIdx === idx}
                    className={`hero2-switcher-btn${activeSlideIdx === idx ? " is-active" : ""}`}
                    onPointerEnter={() => {
                      setPausedCycle(true);
                      setActiveSlideIdx(idx);
                    }}
                    onClick={() => {
                      setPausedCycle(true);
                      setActiveSlideIdx(idx);
                    }}
                  >
                    {slide.company}
                  </button>
                ))}
              </div>
            </div>

            <span className="hero2-slab-glare" aria-hidden="true" />
          </div>
        </div>
      </motion.div>

      <button
        type="button"
        className="hero2-scroll-cue"
        onClick={triggerScrollDown}
        aria-label="Scroll to showcase"
      >
        <span>Scroll to explore</span>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M4 6.5L8 10.5L12 6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Studio Team Video Reveal Overlay */}
      <AnimatePresence>
        {teamOpen ? (
          <motion.div
            key="team-stage-overlay"
            className="team-stage-overlay hero2-team-overlay"
            role="dialog"
            aria-modal="false"
            aria-label="Team — Tushar Khot"
            initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="team-stage-artwork-wrap"
              initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 1.03, filter: "blur(8px)" }}
              animate={
                videoReady
                  ? { opacity: 1, scale: 1, filter: "blur(0px)" }
                  : { opacity: 0, scale: 1.03, filter: "blur(8px)" }
              }
              transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <video
                key={teamVideoSrc}
                src={teamVideoSrc}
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

            <motion.div
              className="team-stage-content"
              initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.14 } }}
              transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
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
                      onCloseTeam();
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
    </section>
  );
}
