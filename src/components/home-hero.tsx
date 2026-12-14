import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT } from "../content/about";
import { ProjectCapsuleGlyph } from "./pill-media";

interface HeroAppSlide {
  slug: string;
  company: string;
  tag: string;
  title: string;
  kind: "video" | "image";
  src: string;
  poster?: string;
}

const HERO_APPS: HeroAppSlide[] = [
  {
    slug: "dote",
    company: "DOTe",
    tag: "FILE MANAGER",
    title: "A file manager with the soul of a dot-matrix display.",
    kind: "video",
    src: "/showcase/dote/intro.mp4",
    poster: "/pills/dote.jpg",
  },
  {
    slug: "nto",
    company: "NTO",
    tag: "CLOUD AUDIO",
    title: "A music player for your local library and cloud drives.",
    kind: "image",
    src: "/pills/nto.jpg",
  },
  {
    slug: "gute",
    company: "GUTe",
    tag: "RHYTHM LOG",
    title: "Track daily digestion calmly without streaks or noise.",
    kind: "image",
    src: "/pills/wegrewup.jpg",
  },
  {
    slug: "wegrewup",
    company: "wegrewup",
    tag: "INTERFACE INDEX",
    title: "An annotated study of enduring software craft.",
    kind: "image",
    src: "/showcase/wegrewup-crt.jpg",
  },
];

function MonolithNotches() {
  // Symmetrical 20px die-cut hardware shoulder notches mirrored cleanly at all 4 corners (>=768px)
  const d =
    "M 0 0 L 63 0 A 20 20 0 0 0 43 20 L 43 23 A 20 20 0 0 1 23 43 L 20 43 A 20 20 0 0 0 0 63 Z";
  return (
    <div className="rb-notches" aria-hidden="true">
      <svg className="rb-notch rb-notch-tl" viewBox="0 0 64 64">
        <path d={d} fill="currentColor" />
      </svg>
      <svg className="rb-notch rb-notch-tr" viewBox="0 0 64 64">
        <path d={d} fill="currentColor" />
      </svg>
      <svg className="rb-notch rb-notch-bl" viewBox="0 0 64 64">
        <path d={d} fill="currentColor" />
      </svg>
      <svg className="rb-notch rb-notch-br" viewBox="0 0 64 64">
        <path d={d} fill="currentColor" />
      </svg>
    </div>
  );
}

export function WireConnector({ withSplit = true }: { withSplit?: boolean }) {
  return (
    <div className="rb-wire-connector" aria-hidden="true">
      <svg viewBox="0 0 240 56" width="240" height="56" fill="none">
        <line x1="120" y1="0" x2="120" y2={withSplit ? 26 : 56} stroke="currentColor" strokeWidth="1" />
        {withSplit ? (
          <>
            <path d="M 120 26 Q 120 40 104 40 L 20 40 Q 8 40 8 56" stroke="currentColor" strokeWidth="1" />
            <path d="M 120 26 Q 120 40 136 40 L 220 40 Q 232 40 232 56" stroke="currentColor" strokeWidth="1" />
          </>
        ) : null}
      </svg>
    </div>
  );
}

export function HomeManifesto() {
  return (
    <section className="rb-manifesto-wrap" aria-label="Studio Manifesto">
      <WireConnector withSplit />

      <div className="rb-manifesto-card-shell">
        <div className="rb-folder-tab" aria-hidden="true">
          <span className="rb-folder-tab-label">MANIFESTO</span>
          <span className="rb-folder-tab-line" />
          <svg className="rb-folder-tab-glyphs" viewBox="0 0 92 14" width="92" height="14" fill="none">
            <path d="M7 1V13M1 7H13M2.8 2.8L11.2 11.2M11.2 2.8L2.8 11.2" stroke="currentColor" strokeWidth="1.2" />
            <rect x="22" y="2" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.15" />
            <circle cx="27" cy="7" r="2.2" fill="currentColor" />
            <rect x="38" y="2" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.15" />
            <rect x="40.8" y="4.8" width="4.4" height="4.4" fill="currentColor" />
            <path d="M58 2L63 7L58 12L53 7Z" stroke="currentColor" strokeWidth="1.15" />
            <circle cx="58" cy="7" r="1.4" fill="currentColor" />
            <circle cx="74" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.15" />
            <circle cx="80" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.15" />
          </svg>
        </div>

        <div className="rb-manifesto-body">
          <p className="rb-manifesto-stanza">
            <strong>Most software today chases noisier feeds,</strong>{" "}
            <span>turning calm tools into notification engines built for engagement rather than utility.</span>
          </p>

          <p className="rb-manifesto-stanza">
            <strong>Clarity is the missing craft.</strong>{" "}
            <span>When details are considered down to every gesture, pixel, and silence, tools stop competing for attention.</span>
          </p>

          <p className="rb-manifesto-stanza is-final">
            <strong>wegrewup builds software meant to endure.</strong>
          </p>
        </div>
      </div>

      <WireConnector withSplit />
    </section>
  );
}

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
  onOpenTeam,
  onCloseTeam,
  warmTeamVideo,
}: HomeHeroProps) {
  const isReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [pausedCycle, setPausedCycle] = useState(false);
  const [teamSound, setTeamSound] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const activeApp = HERO_APPS[activeIdx] ?? HERO_APPS[0];

  useEffect(() => {
    if (pausedCycle || teamOpen || isReduced) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_APPS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [pausedCycle, teamOpen, isReduced]);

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

  return (
    <section className={`rb-hero-outer${isCompact ? " is-compact" : ""}`} aria-label="wegrewup introduction">
      <div className="rb-hero-monolith">
        <MonolithNotches />

        {/* Subtle woven vertical grid micro-texture + warm cobalt/coral edge aurora glow */}
        <div className="rb-hero-bg-layer" aria-hidden="true">
          <div className="rb-hero-weave" />
          <div className="rb-hero-aurora">
            <img
              src={isCompact ? "/mobile-hero-bg.jpg" : "/home-wallpaper-desktop.jpg"}
              alt=""
              className="rb-hero-aurora-img"
              decoding="sync"
              fetchPriority="high"
            />
            {prismNode}
          </div>
          <div className="rb-hero-aurora-mask" />
        </div>

        <motion.div
          className="rb-hero-grid"
          animate={
            teamOpen
              ? isReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, filter: "blur(6px)" }
              : { opacity: 1, scale: 1, filter: "blur(0px)" }
          }
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ pointerEvents: teamOpen ? "none" : "auto" }}
        >
          {/* Top / Left Editorial Content */}
          <div className="rb-hero-left">
            <button
              type="button"
              className="rb-micro-badge"
              onClick={onOpenAbout}
            >
              <span className="rb-badge-chip" aria-hidden="true">W</span>
              <span>INDEPENDENT STUDIO · NIPANI ↗</span>
            </button>

            <h1 className="rb-hero-h1">
              Software you
              <br />
              don’t <span className="font-serif-italic">outgrow</span>.
            </h1>

            <p className="rb-hero-sub">
              Thoughtful Android apps and interfaces engineered with care — fast, private, and free of bloat.
            </p>

            <div className="rb-hero-apps-block">
              <span className="rb-micro-label">APPS CRAFTED AT WEGREWUP</span>
              <div className="rb-logo-strip" role="tablist" aria-label="Studio applications">
                {HERO_APPS.map((item, idx) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={activeIdx === idx}
                    className={`rb-logo-item${activeIdx === idx ? " is-active" : ""}`}
                    onPointerEnter={() => {
                      setPausedCycle(true);
                      setActiveIdx(idx);
                    }}
                    onClick={() => {
                      setPausedCycle(true);
                      setActiveIdx(idx);
                    }}
                  >
                    <span className="rb-logo-glyph" aria-hidden="true">
                      <ProjectCapsuleGlyph slug={item.slug} />
                    </span>
                    <span className="rb-logo-word">{item.company}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rb-hero-inline-actions">
              <button type="button" className="rb-pill-light" onClick={onExploreApps}>
                <span>Explore all apps</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="rb-link-ghost"
                onPointerEnter={warmTeamVideo}
                onClick={onOpenTeam}
              >
                Inside the studio ↗
              </button>
            </div>
          </div>

          {/* Right / Inset Crisp White Showcase Card (echoing Rainbrand's inset white card) */}
          <div
            className="rb-inset-card"
            onPointerEnter={() => setPausedCycle(true)}
            onPointerLeave={() => setPausedCycle(false)}
          >
            <div className="rb-inset-head">
              <div>
                <h2 className="rb-inset-title">{activeApp.company}</h2>
                <p className="rb-inset-desc">{activeApp.title}</p>
              </div>
              <span className="rb-inset-index">
                {String(activeIdx + 1).padStart(2, "0")} / {String(HERO_APPS.length).padStart(2, "0")}
              </span>
            </div>

            <button
              type="button"
              className="rb-inset-preview"
              onClick={() => onOpenApp(activeApp.slug)}
              aria-label={`Open ${activeApp.company}`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeApp.slug}
                  className="rb-inset-frame"
                  initial={isReduced ? false : { opacity: 0, filter: "blur(5px)", scale: 1.02 }}
                  animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                  exit={isReduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeApp.kind === "video" ? (
                    <video
                      src={activeApp.src}
                      poster={activeApp.poster}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      className="rb-inset-asset"
                    />
                  ) : (
                    <img
                      src={activeApp.src}
                      alt={activeApp.company}
                      className="rb-inset-asset"
                      decoding="async"
                    />
                  )}
                  <span className="rb-inset-tag">{activeApp.tag}</span>
                </motion.div>
              </AnimatePresence>
            </button>

            <div className="rb-inset-foot">
              <button
                type="button"
                className="rb-pill-black"
                onClick={() => onOpenApp(activeApp.slug)}
              >
                <span>Open {activeApp.company}</span>
                <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                className="rb-inset-alt-link"
                onClick={onExploreApps}
              >
                Or view showcase ↗
              </button>
            </div>
          </div>
        </motion.div>

        {/* Full-Stage Team Video Reveal Overlay */}
        <AnimatePresence>
          {teamOpen ? (
            <motion.div
              key="team-stage-overlay"
              className="team-stage-overlay rb-team-overlay"
              role="dialog"
              aria-modal="false"
              aria-label="Team — Tushar Khot"
              initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, filter: "blur(6px)" }}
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
      </div>
    </section>
  );
}
