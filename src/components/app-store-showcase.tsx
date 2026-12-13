import { useEffect, useRef, useState, type ReactNode } from "react";
import { ABOUT, type AboutProject } from "../content/about";
import { NextPageBanner } from "./next-page-banner";

interface AppStoreShowcaseProps {
  project: AboutProject;
  crtHero: ReactNode;
  deepContent?: ReactNode;
  onBackAll: () => void;
  onOpenContact: () => void;
}

interface NextProjectBannerProps {
  nextProject: AboutProject;
  onOpen: (slug: string) => void;
}

interface PromoSlide {
  kicker: string;
  headline: string;
  captionPosition: "top" | "bottom";
  accent: string;
  surface: string;
  ink: string;
  muted: string;
  kind: string;
  videoSrc?: string;
}

interface FeatureRow {
  title: string;
  desc: string;
}

const APP_ICON_MEDIA: Record<string, { src: string; pos?: string }> = {
  dote: { src: "/pills/dote.jpg", pos: "center 52%" },
  nto: { src: "/pills/nto.jpg", pos: "center 45%" },
  gute: { src: "/team-studio.jpg", pos: "82% 78%" },
  wegrewup: { src: "/pills/wegrewup.jpg", pos: "center 42%" },
};

const FEATURES_BY_SLUG: Record<string, FeatureRow[]> = {
  dote: [
    {
      title: "Dot-matrix clarity",
      desc: "An animated dot-matrix storage ring and monochrome categories replace cluttered dashboards.",
    },
    {
      title: "Local, network & cloud unified",
      desc: "Browse internal storage alongside Google Drive, Dropbox, FTP, SFTP, and SMB shares in one surface.",
    },
    {
      title: "Instant Room-cached tabs",
      desc: "Built natively in Kotlin with baseline profiles so multi-tab directories open without stutter.",
    },
    {
      title: "Private by default",
      desc: "On-device private vault, app lock, recycle bin, and zero ads, trackers, or noisy upsells.",
    },
  ],
  nto: [
    {
      title: "Liquid glass & halftone art",
      desc: "Custom AGSL runtime shaders turn album covers into tactile halftone textures behind frosted controls.",
    },
    {
      title: "Local library & cloud queue",
      desc: "Play lossless FLAC/MP3 tracks alongside streams straight from Google Drive and Telegram channels.",
    },
    {
      title: "Precision dot equalizer",
      desc: "Shape every frequency with a dot-matrix EQ, bass boost, surround sound, and Chromecast output.",
    },
    {
      title: "Rich artist context",
      desc: "Liner notes, discographies, and artist bios pulled seamlessly from Last.fm, Deezer, and Wikipedia.",
    },
  ],
  gute: [
    {
      title: "Interactive body map",
      desc: "Pinpoint daily digestive sensations and comfort zones in seconds without clinical checkboxes.",
    },
    {
      title: "Calm daily diary",
      desc: "Log meals, hydration rings, vitality, and supplements in an editorial interface built for rhythm.",
    },
    {
      title: "Guided protocols",
      desc: "Follow structured elimination phases and calm food reintroduction timelines with zero guesswork.",
    },
    {
      title: "Pattern insights & AI notes",
      desc: "Spot personal meal-to-symptom trends over time with quiet visual analytics and AI guidance.",
    },
  ],
  wegrewup: [
    {
      title: "48 curated craft entries",
      desc: "An annotated archival ledger organized across five tactile shelves for working designers and engineers.",
    },
    {
      title: "Real-time WebGL CRT shaders",
      desc: "Live phosphor scanlines, barrel curvature, and aperture grille textures rendered directly in code.",
    },
    {
      title: "Tactile motion & audio",
      desc: "Spring physics, hairline registration rules, and subtle synthesized chimes make browsing feel physical.",
    },
    {
      title: "Ink-and-bone theme parity",
      desc: "Unified light and dark surface tokens with smooth GPU crossfades and zero visual clutter.",
    },
  ],
};

const SLIDES_BY_SLUG: Record<string, PromoSlide[]> = {
  dote: [
    {
      kicker: "WALKTHROUGH",
      headline: "EVERYTHING IN ITS PLACE.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#f2f2f4",
      ink: "#161618",
      muted: "#63636c",
      kind: "dote-intro",
      videoSrc: "/demos/dote/intro.mp4",
    },
    {
      kicker: "INSIGHTS",
      headline: "LIVE STORAGE WAVE & QUICK SCAN.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#ececef",
      ink: "#161618",
      muted: "#63636c",
      kind: "dote-insights",
      videoSrc: "/demos/dote/insights.mp4",
    },
    {
      kicker: "SEARCH & LAYOUT",
      headline: "INSTANT SEARCH & CUSTOM SECTIONS.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#f2f2f4",
      ink: "#161618",
      muted: "#63636c",
      kind: "dote-search",
      videoSrc: "/demos/dote/search-home.mp4",
    },
    {
      kicker: "APPEARANCE",
      headline: "THEME, TYPE & DOT-MATRIX CONTROLS.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#ececef",
      ink: "#161618",
      muted: "#63636c",
      kind: "dote-appearance",
      videoSrc: "/demos/dote/appearance.mp4",
    },
  ],
  nto: [
    {
      kicker: "NOW PLAYING",
      headline: "HALFTONE ART & LIQUID GLASS.",
      captionPosition: "top",
      accent: "#ffc700",
      surface: "#0f1116",
      ink: "#f5f6fa",
      muted: "#9aa0ae",
      kind: "nto-player",
    },
    {
      kicker: "DOT EQ",
      headline: "SCULPT EVERY BAND WITH PRECISION.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#0d0d10",
      ink: "#f4f4f6",
      muted: "#93939e",
      kind: "nto-eq",
    },
    {
      kicker: "CLOUD QUEUE",
      headline: "LOCAL FLAC MEETS DRIVE & TELEGRAM.",
      captionPosition: "top",
      accent: "#3f8ef7",
      surface: "#f2f3f6",
      ink: "#161618",
      muted: "#61646f",
      kind: "nto-cloud",
    },
    {
      kicker: "CONTEXT & CAST",
      headline: "ARTIST LINER NOTES & CHROMECAST.",
      captionPosition: "top",
      accent: "#ffc700",
      surface: "#141312",
      ink: "#f7f5f0",
      muted: "#a8a39a",
      kind: "nto-cast",
    },
  ],
  gute: [
    {
      kicker: "BODY MAP",
      headline: "PINPOINT SENSATIONS IN SECONDS.",
      captionPosition: "top",
      accent: "#b85d3b",
      surface: "#f4eee5",
      ink: "#221d18",
      muted: "#6f6559",
      kind: "gute-body",
    },
    {
      kicker: "DAILY DIARY",
      headline: "MEALS, HYDRATION & SUPPLEMENTS.",
      captionPosition: "top",
      accent: "#4d7c5b",
      surface: "#f3f2ec",
      ink: "#1c1f1c",
      muted: "#636b63",
      kind: "gute-diary",
    },
    {
      kicker: "PROTOCOLS",
      headline: "GUIDED ELIMINATION & REINTRO.",
      captionPosition: "top",
      accent: "#b85d3b",
      surface: "#171412",
      ink: "#f5f0e8",
      muted: "#a69c90",
      kind: "gute-protocol",
    },
    {
      kicker: "INSIGHTS",
      headline: "CALM TRENDS WITH AI NOTES.",
      captionPosition: "top",
      accent: "#4d7c5b",
      surface: "#121613",
      ink: "#f0f4f1",
      muted: "#94a398",
      kind: "gute-insights",
    },
  ],
  wegrewup: [
    {
      kicker: "LEDGER",
      headline: "48 ENTRIES ACROSS 5 SHELVES.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#f3f3f1",
      ink: "#161618",
      muted: "#64646c",
      kind: "wgu-index",
    },
    {
      kicker: "CRT SPECIMEN",
      headline: "REAL-TIME WEBGL PHOSPHOR SHADERS.",
      captionPosition: "top",
      accent: "#ffc700",
      surface: "#0d0e10",
      ink: "#f4f4f6",
      muted: "#9696a0",
      kind: "wgu-crt",
    },
    {
      kicker: "PHYSICS",
      headline: "SPRING MOTION & AUDIO CHIMES.",
      captionPosition: "top",
      accent: "#3f8ef7",
      surface: "#121216",
      ink: "#f4f4f8",
      muted: "#9a9aa8",
      kind: "wgu-motion",
    },
    {
      kicker: "TOKENS",
      headline: "INK-AND-BONE LIGHT & DARK PARITY.",
      captionPosition: "top",
      accent: "#c6102e",
      surface: "#ecebe8",
      ink: "#161618",
      muted: "#615f5a",
      kind: "wgu-tokens",
    },
  ],
};

function AppGlyph({ slug }: { slug: string }) {
  switch (slug) {
    case "dote":
      return (
        <svg viewBox="29 31 50 46" width="24" height="22" fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            fill="currentColor"
            d="M 33.55,40.91 A 3.17,2.87 0 0 1 36.71,38.04 L 46.45,38.04 C 49.22,38.04 48.42,41.84 50.80,41.84 L 52.38,41.84 A 2.29,2.08 0 0 1 54.68,43.92 L 54.68,67.09 A 3.17,2.87 0 0 1 51.51,69.96 L 36.71,69.96 A 3.17,2.87 0 0 1 33.55,67.09 Z M 44.19,48.64 A 4.0,4.0 0 1,0 44.19,56.64 A 4.0,4.0 0 1,0 44.19,48.64 Z M 44.19,53.94 A 4.0,4.0 0 1,0 44.19,61.94 A 4.0,4.0 0 1,0 44.19,53.94 Z"
          />
          <path
            fill="currentColor"
            fillOpacity="0.62"
            d="M 55.62,43.57 A 3.17,2.87 0 0 1 58.79,40.70 L 71.27,40.70 A 3.17,2.87 0 0 1 74.44,43.57 L 74.44,51.99 A 3.17,2.87 0 0 1 71.27,54.86 L 58.79,54.86 A 3.17,2.87 0 0 1 55.62,51.99 Z"
          />
          <path
            fill="currentColor"
            fillOpacity="0.62"
            d="M 55.62,58.67 A 3.17,2.87 0 0 1 58.79,55.80 L 71.27,55.80 A 3.17,2.87 0 0 1 74.44,58.67 L 74.44,67.09 A 3.17,2.87 0 0 1 71.27,69.96 L 58.79,69.96 A 3.17,2.87 0 0 1 55.62,67.09 Z"
          />
        </svg>
      );
    case "nto":
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="6.2" r="3" />
          <circle cx="17" cy="9.2" r="3" />
          <circle cx="17" cy="14.8" r="3" />
          <circle cx="12" cy="17.8" r="3" />
          <circle cx="7" cy="14.8" r="3" />
          <circle cx="7" cy="9.2" r="3" />
          <circle cx="12" cy="12" r="2.2" fill="rgba(0,0,0,0.32)" />
        </svg>
      );
    case "gute":
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M12 3.5c-3.8 4.4-6.2 7.5-6.2 10.6a6.2 6.2 0 1 0 12.4 0c0-3.1-2.4-6.2-6.2-10.6Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <rect x="4.5" y="6" width="15" height="2.4" rx="1.2" />
          <rect x="4.5" y="10.8" width="11.5" height="2.4" rx="1.2" />
          <rect x="4.5" y="15.6" width="13.5" height="2.4" rx="1.2" />
        </svg>
      );
  }
}

function SlideScreen({ slide }: { slide: PromoSlide }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [spinCount, setSpinCount] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (vid && vid.readyState >= 2) {
      setVideoReady(true);
    } else {
      setVideoReady(false);
    }
  }, [slide.videoSrc]);

  if (slide.videoSrc) {
    const handleRewind = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const vid = videoRef.current;
      if (vid) {
        vid.currentTime = 0;
        void vid.play();
      }
      setSpinCount((c) => c + 1);
    };

    return (
      <>
        <div className="appstore-phone-shell has-video">
          <span className="n4ap-btn n4ap-vol-up" aria-hidden="true" />
          <span className="n4ap-btn n4ap-vol-down" aria-hidden="true" />
          <span className="n4ap-btn n4ap-essential" aria-hidden="true" />
          <span className="n4ap-btn n4ap-power" aria-hidden="true" />
          <div className="appstore-phone-video-screen">
            <span className="appstore-phone-punchhole" aria-hidden="true" />
            <div
              className={`appstore-phone-video-glow${videoReady ? " is-ready" : ""}`}
              aria-hidden="true"
            />
            <video
              ref={videoRef}
              src={slide.videoSrc}
              className={`appstore-phone-video${videoReady ? " is-ready" : ""}`}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
            />
          </div>
        </div>
        <button
          type="button"
          className="appstore-video-rewind"
          onClick={handleRewind}
          aria-label="Rewind video"
          title="Rewind video"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{
              transform: `rotate(${spinCount * -360}deg)`,
              transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      </>
    );
  }

  const isLight = slide.surface.startsWith("#f") || slide.surface.startsWith("#e");
  const phoneBg = isLight ? "#ffffff" : "#151518";
  const phoneBorder = isLight ? "rgba(0,0,0,0.16)" : "rgba(255,255,255,0.18)";
  const chipBg = isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.07)";
  const hair = isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.09)";

  return (
    <div
      className={`appstore-phone-shell${slide.captionPosition === "bottom" ? " is-top-edge" : ""}`}
      style={{
        backgroundColor: phoneBg,
        borderColor: phoneBorder,
        color: slide.ink,
      }}
    >
      <div className="appstore-phone-notch" style={{ backgroundColor: isLight ? "#161618" : "#070709" }} />

      {slide.kind === "dote-ring" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">STORAGE</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>64%</span>
          </div>
          <div className="appstore-ring-wrap">
            <svg viewBox="0 0 120 120" width="108" height="108" aria-hidden="true">
              {Array.from({ length: 20 }).map((_, i) => {
                const angle = (i / 20) * Math.PI * 2 - Math.PI / 2;
                const x = 60 + Math.cos(angle) * 42;
                const y = 60 + Math.sin(angle) * 42;
                const active = i < 13;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={active ? 3.2 : 2.1}
                    fill={active ? (i === 12 ? slide.accent : slide.ink) : slide.muted}
                    opacity={active ? 1 : 0.35}
                  />
                );
              })}
              <text x="60" y="58" textAnchor="middle" fill={slide.ink} fontSize="14" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                82.4
              </text>
              <text x="60" y="72" textAnchor="middle" fill={slide.muted} fontSize="7" fontFamily="IBM Plex Mono, monospace">
                GB OF 128 GB
              </text>
            </svg>
          </div>
          <div className="appstore-chip-grid">
            {["Images", "Video", "Audio", "Docs", "Archives", "APKs"].map((cat) => (
              <span key={cat} className="appstore-mini-chip" style={{ backgroundColor: chipBg }}>
                {cat}
              </span>
            ))}
          </div>
        </div>
      )}

      {slide.kind === "dote-drives" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">LOCATIONS</span>
            <span className="appstore-ui-mono" style={{ color: slide.muted }}>4 MOUNTED</span>
          </div>
          {[
            { name: "Internal Storage", sub: "45.6 GB free", pct: "64%" },
            { name: "Google Drive", sub: "11.2 GB / 15 GB", pct: "74%" },
            { name: "Studio NAS · SMB", sub: "192.168.1.14", pct: "41%" },
            { name: "Dropbox Archive", sub: "Synced · 2m ago", pct: "28%" },
          ].map((row) => (
            <div key={row.name} className="appstore-list-row" style={{ borderBottomColor: hair }}>
              <div className="appstore-list-head">
                <span className="appstore-list-title">{row.name}</span>
                <span className="appstore-ui-mono" style={{ color: slide.muted }}>{row.pct}</span>
              </div>
              <span className="appstore-list-sub" style={{ color: slide.muted }}>{row.sub}</span>
              <div className="appstore-bar-track" style={{ backgroundColor: chipBg }}>
                <div className="appstore-bar-fill" style={{ width: row.pct, backgroundColor: slide.ink }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {slide.kind === "dote-tabs" && (
        <div className="appstore-ui-col">
          <div className="appstore-tab-strip" style={{ borderBottomColor: hair }}>
            <span className="appstore-tab-pill is-on" style={{ backgroundColor: chipBg }}>Downloads</span>
            <span className="appstore-tab-pill" style={{ color: slide.muted }}>DCIM</span>
            <span className="appstore-tab-pill" style={{ color: slide.muted }}>Vault</span>
          </div>
          {[
            { name: "field-recording.flac", meta: "48.2 MB · Today" },
            { name: "dote-v2.4-release.apk", meta: "14.8 MB · Yesterday" },
            { name: "grid-spec-sheet.pdf", meta: "2.1 MB · 3d ago" },
            { name: "archive-2026.zip", meta: "112 MB · Apr 12" },
            { name: "camera-rolls/", meta: "318 items" },
          ].map((f) => (
            <div key={f.name} className="appstore-file-row" style={{ borderBottomColor: hair }}>
              <span className="appstore-dot-sq" style={{ backgroundColor: slide.accent }} />
              <div className="appstore-file-meta">
                <span className="appstore-list-title">{f.name}</span>
                <span className="appstore-list-sub" style={{ color: slide.muted }}>{f.meta}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {slide.kind === "dote-vault" && (
        <div className="appstore-ui-col appstore-ui-center">
          <span className="appstore-ui-mono" style={{ color: slide.muted }}>PRIVATE VAULT</span>
          <div className="appstore-pin-dots">
            {[0, 1, 2, 3].map((d) => (
              <span
                key={d}
                className="appstore-pin-dot"
                style={{
                  backgroundColor: d < 3 ? slide.ink : "transparent",
                  borderColor: slide.muted,
                }}
              />
            ))}
          </div>
          <div className="appstore-keypad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => (
              <span key={k} className="appstore-key" style={{ backgroundColor: chipBg }}>
                {k}
              </span>
            ))}
          </div>
          <span className="appstore-ui-mono" style={{ color: slide.muted, fontSize: "0.52rem" }}>
            AES-256 · ON-DEVICE ONLY
          </span>
        </div>
      )}

      {slide.kind === "nto-player" && (
        <div className="appstore-ui-col">
          <div className="appstore-art-box">
            <div className="appstore-halftone" />
            <span className="appstore-art-badge">FLAC · 24-BIT</span>
          </div>
          <div className="appstore-track-meta">
            <span className="appstore-list-title">Midnight Static</span>
            <span className="appstore-list-sub" style={{ color: slide.muted }}>Hiroshi Yoshimura · Green</span>
          </div>
          <div className="appstore-bar-track" style={{ backgroundColor: chipBg }}>
            <div className="appstore-bar-fill" style={{ width: "58%", backgroundColor: slide.accent }} />
          </div>
          <div className="appstore-transport">
            <span style={{ color: slide.muted }}>⏮</span>
            <span className="appstore-play-flower" style={{ backgroundColor: slide.ink, color: phoneBg }}>▶</span>
            <span style={{ color: slide.muted }}>⏭</span>
          </div>
        </div>
      )}

      {slide.kind === "nto-eq" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">DOT EQ</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>WARM STUDIO</span>
          </div>
          <div className="appstore-eq-grid">
            {[6, 8, 5, 4, 7, 9, 6].map((level, col) => (
              <div key={col} className="appstore-eq-col">
                {Array.from({ length: 10 }).map((_, row) => {
                  const lit = 10 - row <= level;
                  return (
                    <span
                      key={row}
                      className="appstore-eq-dot"
                      style={{
                        backgroundColor: lit ? (row === 10 - level ? slide.accent : slide.ink) : chipBg,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="appstore-chip-grid">
            <span className="appstore-mini-chip" style={{ backgroundColor: chipBg }}>Bass +4 dB</span>
            <span className="appstore-mini-chip" style={{ backgroundColor: chipBg }}>Surround On</span>
          </div>
        </div>
      )}

      {slide.kind === "nto-cloud" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">UNIFIED QUEUE</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>STREAMING</span>
          </div>
          {[
            { name: "Ambient Works II", src: "LOCAL FLAC", dur: "4:18" },
            { name: "Tokyo Rain Tape", src: "GOOGLE DRIVE", dur: "6:02" },
            { name: "Late Night Dubs", src: "TELEGRAM", dur: "3:49" },
            { name: "Modular Sketches", src: "LOCAL MP3", dur: "5:11" },
          ].map((t) => (
            <div key={t.name} className="appstore-list-row" style={{ borderBottomColor: hair }}>
              <div className="appstore-list-head">
                <span className="appstore-list-title">{t.name}</span>
                <span className="appstore-ui-mono" style={{ color: slide.muted }}>{t.dur}</span>
              </div>
              <span className="appstore-ui-mono" style={{ color: slide.accent, fontSize: "0.5rem" }}>{t.src}</span>
            </div>
          ))}
        </div>
      )}

      {slide.kind === "nto-cast" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">CAST OUTPUT</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>CONNECTED</span>
          </div>
          <div className="appstore-card-inset" style={{ backgroundColor: chipBg }}>
            <span className="appstore-list-title">Studio Monitors</span>
            <span className="appstore-list-sub" style={{ color: slide.muted }}>Chromecast Audio · 96 kHz</span>
          </div>
          <div className="appstore-card-inset" style={{ backgroundColor: chipBg }}>
            <span className="appstore-ui-mono" style={{ color: slide.muted, fontSize: "0.5rem" }}>ARTIST CONTEXT</span>
            <span className="appstore-list-sub" style={{ color: slide.ink, marginTop: 4 }}>
              Pioneering Japanese ambient composer known for environmental music for architecture.
            </span>
          </div>
        </div>
      )}

      {slide.kind === "gute-body" && (
        <div className="appstore-ui-col appstore-ui-center">
          <div className="appstore-ui-top" style={{ width: "100%" }}>
            <span className="appstore-ui-mono">BODY MAP</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>CALM</span>
          </div>
          <svg viewBox="0 0 100 130" width="88" height="114" aria-hidden="true">
            <circle cx="50" cy="20" r="11" fill="none" stroke={slide.muted} strokeWidth="1.2" />
            <path
              d="M32 40 C32 34, 68 34, 68 40 L72 86 C72 96, 64 114, 58 120 L42 120 C36 114, 28 96, 28 86 Z"
              fill="none"
              stroke={slide.muted}
              strokeWidth="1.2"
            />
            <circle cx="50" cy="72" r="10" fill={slide.accent} opacity="0.2" />
            <circle cx="50" cy="72" r="4.5" fill={slide.accent} />
            <circle cx="40" cy="60" r="3" fill={slide.ink} opacity="0.35" />
          </svg>
          <span className="appstore-mini-chip" style={{ backgroundColor: chipBg }}>
            Mild bloating · 14:20
          </span>
        </div>
      )}

      {slide.kind === "gute-diary" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">TODAY</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>1.8 / 2.2 L</span>
          </div>
          {[
            { time: "08:30", meal: "Sourdough & avocado", tag: "Comfort 5/5" },
            { time: "13:15", meal: "Warm miso & rice bowl", tag: "Comfort 5/5" },
            { time: "16:00", meal: "Ginger tea + Magnesium", tag: "Supplement" },
          ].map((m) => (
            <div key={m.time} className="appstore-list-row" style={{ borderBottomColor: hair }}>
              <div className="appstore-list-head">
                <span className="appstore-list-title">{m.meal}</span>
                <span className="appstore-ui-mono" style={{ color: slide.muted }}>{m.time}</span>
              </div>
              <span className="appstore-list-sub" style={{ color: slide.accent }}>{m.tag}</span>
            </div>
          ))}
        </div>
      )}

      {slide.kind === "gute-protocol" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">PROTOCOL</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>DAY 09 / 14</span>
          </div>
          <div className="appstore-card-inset" style={{ backgroundColor: chipBg }}>
            <span className="appstore-list-title">Phase 2 · Reintroduction</span>
            <span className="appstore-list-sub" style={{ color: slide.muted }}>Testing fermented dairy · low dose</span>
          </div>
          <div className="appstore-step-dots">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="appstore-step-sq"
                style={{ backgroundColor: i < 9 ? slide.accent : chipBg }}
              />
            ))}
          </div>
          <span className="appstore-list-sub" style={{ color: slide.muted }}>
            Zero flare-ups logged over the last 72 hours.
          </span>
        </div>
      )}

      {slide.kind === "gute-insights" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">7-DAY TREND</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>+18% CALM</span>
          </div>
          <svg viewBox="0 0 160 64" width="100%" height="62" aria-hidden="true">
            <polyline
              fill="none"
              stroke={slide.accent}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points="6,48 32,42 58,44 84,28 110,24 136,16 154,12"
            />
            {[6, 32, 58, 84, 110, 136, 154].map((x, idx) => {
              const ys = [48, 42, 44, 28, 24, 16, 12];
              return <circle key={x} cx={x} cy={ys[idx]} r="2.6" fill={slide.ink} />;
            })}
          </svg>
          <div className="appstore-card-inset" style={{ backgroundColor: chipBg }}>
            <span className="appstore-ui-mono" style={{ color: slide.accent, fontSize: "0.5rem" }}>PATTERN NOTE</span>
            <span className="appstore-list-sub" style={{ color: slide.ink, marginTop: 3 }}>
              Evening comfort peaks on days with early dinners before 19:30.
            </span>
          </div>
        </div>
      )}

      {slide.kind === "wgu-index" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">LEDGER</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>48 ENTRIES</span>
          </div>
          {[
            { num: "01", name: "Tactile Springs", cat: "MOTION" },
            { num: "14", name: "Aperture Grille", cat: "SHADER" },
            { num: "27", name: "Hairline Rules", cat: "LAYOUT" },
            { num: "42", name: "Mechanical Chime", cat: "AUDIO" },
          ].map((e) => (
            <div key={e.num} className="appstore-list-row" style={{ borderBottomColor: hair }}>
              <div className="appstore-list-head">
                <span className="appstore-list-title">
                  <span style={{ color: slide.muted, marginRight: 6 }}>{e.num}</span>
                  {e.name}
                </span>
                <span className="appstore-ui-mono" style={{ color: slide.muted, fontSize: "0.5rem" }}>{e.cat}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {slide.kind === "wgu-crt" && (
        <div className="appstore-ui-col appstore-ui-center">
          <div className="appstore-crt-mini">
            <div className="appstore-crt-scan" />
            <span className="appstore-ui-mono" style={{ color: slide.accent, position: "relative", zIndex: 2 }}>
              CH 03 · 60HZ
            </span>
          </div>
          <span className="appstore-list-sub" style={{ color: slide.muted, textAlign: "center" }}>
            Barrel distortion, phosphor bloom & RGB mask in GLSL.
          </span>
        </div>
      )}

      {slide.kind === "wgu-motion" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">SPRING CURVE</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>ζ = 0.78</span>
          </div>
          <svg viewBox="0 0 160 72" width="100%" height="68" aria-hidden="true">
            <path
              d="M6 62 C 32 62, 42 10, 68 16 C 92 22, 108 18, 154 18"
              fill="none"
              stroke={slide.accent}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="appstore-chip-grid">
            <span className="appstore-mini-chip" style={{ backgroundColor: chipBg }}>Stiffness 320</span>
            <span className="appstore-mini-chip" style={{ backgroundColor: chipBg }}>Damping 28</span>
          </div>
        </div>
      )}

      {slide.kind === "wgu-tokens" && (
        <div className="appstore-ui-col">
          <div className="appstore-ui-top">
            <span className="appstore-ui-mono">SURFACE PARITY</span>
            <span className="appstore-ui-mono" style={{ color: slide.accent }}>2 THEMES</span>
          </div>
          <div className="appstore-swatch-grid">
            <div className="appstore-swatch" style={{ backgroundColor: "#f4f4f4", color: "#161618" }}>#F4F4F4</div>
            <div className="appstore-swatch" style={{ backgroundColor: "#161618", color: "#f4f4f4" }}>#161618</div>
            <div className="appstore-swatch" style={{ backgroundColor: "#c6102e", color: "#ffffff" }}>#C6102E</div>
            <div className="appstore-swatch" style={{ backgroundColor: "#ffc700", color: "#161618" }}>#FFC700</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppStoreShowcase({
  project,
  crtHero,
  deepContent,
  onBackAll,
  onOpenContact,
}: AppStoreShowcaseProps) {
  const slides = SLIDES_BY_SLUG[project.slug] ?? SLIDES_BY_SLUG.wegrewup;
  const features = FEATURES_BY_SLUG[project.slug] ?? [];
  const media = APP_ICON_MEDIA[project.slug] ?? APP_ICON_MEDIA.wegrewup;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragState = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  const totalSlides = slides.length;

  const updateActiveSlide = () => {
    const el = trackRef.current;
    if (!el) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".prod-media-slide.is-poster"));
    if (cards.length === 0) return;
    const viewportCenter = el.scrollLeft + el.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Number.POSITIVE_INFINITY;
    cards.forEach((card, idx) => {
      const center = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(center - viewportCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });
    setActiveSlide(closestIdx);
  };

  useEffect(() => {
    setLightboxIdx(null);
    setActiveSlide(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "instant" as ScrollBehavior });
    }
    const frame = window.requestAnimationFrame(updateActiveSlide);
    window.addEventListener("resize", updateActiveSlide);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateActiveSlide);
    };
  }, [project.slug]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % slides.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? null : (i - 1 + slides.length) % slides.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, slides.length]);

  const scrollToSlide = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>(".prod-media-slide.is-poster");
    const target = cards[idx];
    if (!target) return;
    const left = target.offsetLeft - (el.clientWidth - target.offsetWidth) / 2;
    el.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    if (typeof window !== "undefined" && window.innerWidth > 1024) return;
    const el = trackRef.current;
    if (!el) return;
    dragState.current = { down: true, startX: e.clientX, scrollLeft: el.scrollLeft, moved: false };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.down) return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const onPointerUp = () => {
    dragState.current.down = false;
    setDragging(false);
  };

  const primaryPlatform = project.platforms?.[0] ?? "Android";
  const isStudioArchive = project.slug === "wegrewup";

  return (
    <section className="appstore-showcase" aria-label={`${project.company} product overview`}>
      <div className="prod-split-shell">
        {/* Tablet & Mobile compact utility bar */}
        <div className="prod-m-bar">
          <button
            type="button"
            className="prod-circle-back"
            onClick={onBackAll}
            aria-label="Back to Apps"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M12.5 8h-9m0 0L7 4.5M3.5 8 7 11.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="prod-m-bar-meta">
            <span className="prod-m-bar-title">{project.company}</span>
          </div>
        </div>

        {/* Fullscreen CRT Hero TV Stage (Desktop Top-Left / Tablet & Mobile Top) */}
        <div className="prod-crt-stage">
          <div className="prod-crt-plate">{crtHero}</div>
        </div>

        {/* App Store Preview Posters (Desktop 2x2 Grid / Tablet & Mobile Carousel after CTA) */}
        <div className="prod-media-wrap">
          <div
            ref={trackRef}
            className={`prod-media-track${dragging ? " is-dragging" : ""}`}
            onScroll={updateActiveSlide}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerLeave={onPointerUp}
            role="region"
            aria-label={`${project.company} app previews`}
          >
            {slides.map((slide, idx) => {
              const isLight = slide.surface.startsWith("#f") || slide.surface.startsWith("#e");
              return (
                <div
                  key={slide.kind}
                  role="button"
                  tabIndex={0}
                  className={`prod-media-slide is-poster appstore-slide-card${slide.captionPosition === "bottom" ? " is-caption-bottom" : ""}${isLight ? " is-light-poster" : " is-dark-poster"}${slide.videoSrc ? " has-video-slide" : ""}`}
                  style={{
                    backgroundColor: slide.surface,
                    color: slide.ink,
                  }}
                  onClick={() => {
                    if (dragState.current.moved) return;
                    setLightboxIdx(idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightboxIdx(idx);
                    }
                  }}
                  aria-label={`Inspect ${project.company} preview ${idx + 1}: ${slide.headline}`}
                >
                  {slide.captionPosition === "top" ? (
                    <>
                      <div className="appstore-slide-copy">
                        <span className="appstore-slide-headline">{slide.headline}</span>
                      </div>
                      <SlideScreen slide={slide} />
                    </>
                  ) : (
                    <>
                      <SlideScreen slide={slide} />
                      <div className="appstore-slide-copy is-bottom">
                        <span className="appstore-slide-headline">{slide.headline}</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="prod-m-dots" role="tablist" aria-label="Gallery slides">
            {Array.from({ length: totalSlides }, (_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={activeSlide === idx}
                aria-label={`Slide ${idx + 1}`}
                className={`prod-m-dot${activeSlide === idx ? " is-active" : ""}`}
                onClick={() => scrollToSlide(idx)}
              />
            ))}
          </div>
        </div>

        {/* Sticky Details Inspector (Desktop Right Column) / Editorial Stack (Tablet & Mobile) */}
        <aside className="prod-split-details" aria-label={`${project.company} details`}>
          <div className="prod-inspector-top">
            <div className="prod-inspector-back-group">
              <button
                type="button"
                className="prod-circle-back"
                onClick={onBackAll}
                aria-label="Back to Apps"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M12.5 8h-9m0 0L7 4.5M3.5 8 7 11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div className="prod-crumb">
                <button type="button" className="prod-crumb-link" onClick={onBackAll}>
                  APPS
                </button>
                <span aria-hidden="true">/</span>
                <span>{project.company.toUpperCase()}</span>
              </div>
            </div>

            <span className="prod-platform-pill">{primaryPlatform}</span>
          </div>

          <div className="prod-head">
            <div className="prod-brand-lockup">
              <div className={`appstore-icon-tile${project.slug === "dote" ? " is-native-icon" : ""}`}>
                {project.slug === "dote" ? (
                  <img
                    src="/icons/dote-icon.svg"
                    alt=""
                    className="appstore-icon-img is-native"
                  />
                ) : (
                  <>
                    <img
                      src={media.src}
                      alt=""
                      className="appstore-icon-img"
                      style={{ objectPosition: media.pos ?? "center" }}
                    />
                    <span className="appstore-icon-glyph">
                      <AppGlyph slug={project.slug} />
                    </span>
                  </>
                )}
              </div>
              <div className="prod-title-meta">
                <h1 className="prod-display-title">{project.company}</h1>
                {project.status ? (
                  <span className="prod-status-pill">{project.status}</span>
                ) : null}
              </div>
            </div>

            <p className="prod-tagline">{project.title}.</p>
          </div>

          <p className="prod-overview-text">{project.intro[0]}</p>

          <div className="prod-cta-dock">
            <button
              type="button"
              className="prod-primary-cta"
              onClick={isStudioArchive ? onBackAll : onOpenContact}
            >
              <span>{isStudioArchive ? "Explore all studio apps" : "Request early access"}</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="prod-secondary-links">
              <a
                href={ABOUT.support.githubSponsorsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="prod-secondary-link"
              >
                Sponsor ↗
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={ABOUT.support.buyMeCoffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="prod-secondary-link"
              >
                Buy me a coffee ↗
              </a>
              <span aria-hidden="true">·</span>
              <button type="button" className="prod-secondary-link" onClick={onBackAll}>
                All apps
              </button>
            </div>
          </div>

          {features.length > 0 ? (
            <ol className="prod-feature-list">
              {features.map((feat, idx) => (
                <li key={feat.title} className="prod-feature-row">
                  <span className="prod-feature-num">{String(idx + 1).padStart(2, "0")}</span>
                  <div className="prod-feature-copy">
                    <strong className="prod-feature-title">{feat.title}</strong>
                    <p className="prod-feature-desc">{feat.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </aside>

        {/* Engineering Deep-Dive & Live Interactive Figures */}
        {deepContent ? <div className="prod-deep-sections">{deepContent}</div> : null}
      </div>

      {/* Fullscreen Screenshot Lightbox */}
      {lightboxIdx !== null ? (
        <div
          className="appstore-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.company} screenshot preview`}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="appstore-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="appstore-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close preview"
            >
              ×
            </button>
            <div
              className={`appstore-slide-card is-zoomed${slides[lightboxIdx].captionPosition === "bottom" ? " is-caption-bottom" : ""}${slides[lightboxIdx].videoSrc ? " has-video-slide" : ""}`}
              style={{
                backgroundColor: slides[lightboxIdx].surface,
                color: slides[lightboxIdx].ink,
              }}
            >
              {slides[lightboxIdx].captionPosition === "top" ? (
                <>
                  <div className="appstore-slide-copy">
                    <span className="appstore-slide-headline">{slides[lightboxIdx].headline}</span>
                  </div>
                  <SlideScreen slide={slides[lightboxIdx]} />
                </>
              ) : (
                <>
                  <SlideScreen slide={slides[lightboxIdx]} />
                  <div className="appstore-slide-copy is-bottom">
                    <span className="appstore-slide-headline">{slides[lightboxIdx].headline}</span>
                  </div>
                </>
              )}
            </div>
            <div className="appstore-lightbox-controls">
              <button
                type="button"
                className="appstore-nav-btn"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + slides.length) % slides.length)}
                aria-label="Previous screenshot"
              >
                ←
              </button>
              <span className="appstore-lightbox-count">
                {String(lightboxIdx + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="appstore-nav-btn"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % slides.length)}
                aria-label="Next screenshot"
              >
                →
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function NextProjectBanner({ nextProject, onOpen }: NextProjectBannerProps) {
  const media = APP_ICON_MEDIA[nextProject.slug] ?? APP_ICON_MEDIA.wegrewup;

  return (
    <NextPageBanner
      href={`#/apps/${nextProject.slug}`}
      kicker="NEXT APP"
      title={nextProject.company}
      iconSlot={
        <span className="prod-next-pill">
          <img
            src={media.src}
            alt=""
            style={{ objectPosition: media.pos ?? "center" }}
          />
          <span className="prod-next-pill-glyph">
            <AppGlyph slug={nextProject.slug} />
          </span>
        </span>
      }
      onNavigate={() => onOpen(nextProject.slug)}
    />
  );
}
