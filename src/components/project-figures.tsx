import { useState, type CSSProperties } from "react";

type ProjectFigureProps = {
  slug: string;
  index: number;
};

const MONO = '"IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace';
const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';
const SANS = '"Satoshi", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

/** Reusable clean studio stage wrapper inside the 4:3 figure frame */
function StudioStage({
  tone = "light",
  children,
}: {
  tone?: "light" | "dark" | "warm";
  children: React.ReactNode;
}) {
  const bg =
    tone === "dark"
      ? "#101012"
      : tone === "warm"
        ? "#f4f2ee"
        : "#f7f7f6";
  const dot =
    tone === "dark"
      ? "rgba(255,255,255,0.06)"
      : "rgba(0,0,0,0.055)";
  const fg = tone === "dark" ? "#f0f0f2" : "#18181b";

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: bg,
        backgroundImage: `radial-gradient(${dot} 1px, transparent 1px)`,
        backgroundSize: "16px 16px",
        color: fg,
        fontFamily: SANS,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        userSelect: "none",
      }}
    >
      {children}
    </div>
  );
}

/** Fine studio callout label with crisp leader line */
function Callout({
  label,
  style,
  lineHeight = 26,
  tone = "light",
}: {
  label: string;
  style: CSSProperties;
  lineHeight?: number;
  tone?: "light" | "dark";
}) {
  const color = tone === "dark" ? "rgba(255,255,255,0.52)" : "rgba(24,24,27,0.55)";
  const line = tone === "dark" ? "rgba(255,255,255,0.2)" : "rgba(24,24,27,0.22)";
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        pointerEvents: "none",
        zIndex: 4,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: MONO,
          fontSize: 9.5,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
      <span
        style={{
          width: 1,
          height: lineHeight,
          backgroundColor: line,
        }}
      />
      <span
        style={{
          width: 4,
          height: 4,
          borderRadius: 999,
          backgroundColor: color,
        }}
      />
    </div>
  );
}

/** Minimal hardware phone shell for studio previews */
function PhoneShell({
  theme = "dark",
  children,
  style,
}: {
  theme?: "dark" | "light";
  children: React.ReactNode;
  style?: CSSProperties;
}) {
  const isDark = theme === "dark";
  return (
    <div
      style={{
        width: 214,
        borderRadius: 28,
        padding: 7,
        background: isDark
          ? "linear-gradient(160deg, #2b2b2f 0%, #141416 100%)"
          : "linear-gradient(160deg, #ffffff 0%, #ececeb 100%)",
        boxShadow: isDark
          ? "0 20px 48px rgba(0,0,0,0.34), 0 0 0 1px rgba(255,255,255,0.12)"
          : "0 18px 42px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.08)",
        flexShrink: 0,
        ...style,
      }}
    >
      <div
        style={{
          borderRadius: 22,
          overflow: "hidden",
          backgroundColor: isDark ? "#0b0b0c" : "#ffffff",
          color: isDark ? "#f4f4f5" : "#18181b",
          padding: "10px 12px 12px",
          border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)",
        }}
      >
        {/* Status bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: MONO,
            fontSize: 8.5,
            opacity: 0.65,
            marginBottom: 10,
          }}
        >
          <span>17:36</span>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: isDark ? "#1d1d20" : "#e4e4e7",
              border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.08)",
            }}
          />
          <span>94%</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ==========================================================================
   DOTe — Fig 0: Dot-matrix storage ring, smart categories & cloud/network
   ========================================================================== */
function DoteOverviewFigure() {
  // 24 dots around a circle; 15 lit (~64%)
  const dots = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const x = 32 + Math.cos(angle) * 24;
    const y = 32 + Math.sin(angle) * 24;
    const lit = i < 15;
    return { x, y, lit };
  });

  const categories = [
    { name: "Images", count: "2,418", active: true },
    { name: "Video", count: "136", active: false },
    { name: "Audio", count: "904", active: false },
    { name: "Docs", count: "311", active: false },
    { name: "Archives", count: "27", active: false },
    { name: "APKs", count: "12", active: false },
  ];

  const sources = [
    { name: "Internal Storage", meta: "82.1 / 128 GB", tag: "LOCAL" },
    { name: "Google Drive", meta: "Connected · 14.2 GB", tag: "CLOUD" },
    { name: "Dropbox", meta: "Synced · 4.8 GB", tag: "CLOUD" },
    { name: "SMB //studio-nas", meta: "192.168.1.14", tag: "LAN" },
    { name: "SFTP · Backup", meta: "ED25519 key auth", tag: "SSH" },
  ];

  return (
    <StudioStage tone="light">
      <Callout label="DOT-MATRIX STORAGE RING" style={{ top: 22, left: "26%", transform: "translateX(-50%)" }} lineHeight={22} />
      <Callout label="UNIFIED CLOUD & NETWORK" style={{ top: 22, left: "74%", transform: "translateX(-50%)" }} lineHeight={22} />

      <div
        style={{
          display: "flex",
          gap: 28,
          alignItems: "flex-start",
          marginTop: 58,
          transform: "translateY(14px)",
        }}
      >
        {/* Left phone: DOTe Home */}
        <PhoneShell theme="dark">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: "0.02em" }}>
              DOTe<span style={{ color: "#d71921" }}>.</span>
            </span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 8,
                padding: "2px 6px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.16)",
                color: "rgba(255,255,255,0.7)",
              }}
            >
              SEARCH
            </span>
          </div>

          {/* Storage ring card */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: 9,
              borderRadius: 14,
              backgroundColor: "#141416",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 10,
            }}
          >
            <svg width="64" height="64" viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
              {dots.map((d, idx) => (
                <circle
                  key={idx}
                  cx={d.x}
                  cy={d.y}
                  r={d.lit ? 2.1 : 1.5}
                  fill={d.lit ? (idx === 14 ? "#d71921" : "#f4f4f5") : "rgba(255,255,255,0.18)"}
                />
              ))}
              <text
                x="32"
                y="35"
                textAnchor="middle"
                fill="#f4f4f5"
                fontFamily={MONO}
                fontSize="11"
                fontWeight="600"
              >
                64%
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <span style={{ fontFamily: MONO, fontSize: 7.5, textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>
                Internal
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                82.1 <span style={{ fontSize: 9, opacity: 0.5, fontWeight: 400 }}>/ 128 GB</span>
              </span>
              <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.55)" }}>45.9 GB free</span>
            </div>
          </div>

          {/* Smart categories grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {categories.map((cat) => (
              <div
                key={cat.name}
                style={{
                  padding: "7px 8px",
                  borderRadius: 10,
                  backgroundColor: cat.active ? "#f4f4f5" : "#151518",
                  color: cat.active ? "#0b0b0c" : "#f4f4f5",
                  border: cat.active ? "none" : "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 600 }}>{cat.name}</span>
                <span style={{ fontFamily: MONO, fontSize: 8.5, opacity: 0.65 }}>{cat.count}</span>
              </div>
            ))}
          </div>
        </PhoneShell>

        {/* Right phone: Multi-tab + Cloud & Network */}
        <PhoneShell theme="dark">
          <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
            {["DCIM", "Drive", "NAS"].map((tab, i) => (
              <span
                key={tab}
                style={{
                  fontFamily: MONO,
                  fontSize: 8.5,
                  padding: "3px 8px",
                  borderRadius: 999,
                  backgroundColor: i === 1 ? "#f4f4f5" : "#161619",
                  color: i === 1 ? "#0b0b0c" : "rgba(255,255,255,0.65)",
                  border: i === 1 ? "none" : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {tab}
              </span>
            ))}
          </div>
          <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>
            MOUNTED VOLUMES
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sources.map((s) => (
              <div
                key={s.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "7px 8px",
                  borderRadius: 10,
                  backgroundColor: "#141417",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <span style={{ fontSize: 10, fontWeight: 500 }}>{s.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.48)" }}>{s.meta}</span>
                </div>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 7.5,
                    padding: "2px 5px",
                    borderRadius: 4,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.72)",
                  }}
                >
                  {s.tag}
                </span>
              </div>
            ))}
          </div>
        </PhoneShell>
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   DOTe — Fig 1: Private vault, app lock & baseline-profiled architecture
   ========================================================================== */
function DoteVaultFigure() {
  return (
    <StudioStage tone="dark">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "0 24px",
        }}
      >
        <PhoneShell theme="dark" style={{ width: 224 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.08em", color: "rgba(255,255,255,0.55)" }}>
              PRIVATE VAULT
            </span>
            <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: "#d71921" }} />
          </div>

          <div
            style={{
              padding: "14px 12px",
              borderRadius: 14,
              backgroundColor: "#151518",
              border: "1px solid rgba(255,255,255,0.09)",
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                margin: "0 auto 8px",
                border: "1px solid rgba(255,255,255,0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 11,
              }}
            >
              ⌘
            </div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>18 items encrypted</div>
            <div style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.5)", marginTop: 3 }}>
              ON-DEVICE · BIOMETRIC LOCK
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              { label: "App Lock", val: "Enabled" },
              { label: "Recycle Bin", val: "30 days" },
              { label: "Duplicate Scan", val: "1.4 GB reclaimable" },
              { label: "Text Editor", val: "Built-in" },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "7px 9px",
                  borderRadius: 9,
                  backgroundColor: "#131316",
                  border: "1px solid rgba(255,255,255,0.06)",
                  fontSize: 10,
                }}
              >
                <span>{row.label}</span>
                <span style={{ fontFamily: MONO, fontSize: 8.5, color: "rgba(255,255,255,0.55)" }}>{row.val}</span>
              </div>
            ))}
          </div>
        </PhoneShell>

        {/* Architecture specs column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 230 }}>
          {[
            { k: "COLD START", v: "< 180 ms", note: "Baseline-profiled AOT paths" },
            { k: "DIRECTORY CACHE", v: "Room SQLite", note: "Instant multi-tab switching" },
            { k: "PRIVACY POSTURE", v: "0 Ad SDKs", note: "Local vault, zero telemetry" },
          ].map((m) => (
            <div
              key={m.k}
              style={{
                padding: "11px 14px",
                borderRadius: 12,
                backgroundColor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(255,255,255,0.45)" }}>
                {m.k}
              </div>
              <div style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, marginTop: 2 }}>{m.v}</div>
              <div style={{ fontFamily: MONO, fontSize: 8.5, color: "rgba(255,255,255,0.55)", marginTop: 2 }}>
                {m.note}
              </div>
            </div>
          ))}
        </div>
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   NTO — Fig 0: Now Playing halftone live art, play flower & Dot EQ
   ========================================================================== */
function NtoNowPlayingFigure() {
  const [playing, setPlaying] = useState(true);
  const eqBands = [
    { label: "60", levels: [1, 1, 1, 1, 0] },
    { label: "230", levels: [1, 1, 1, 0, 0] },
    { label: "910", levels: [1, 1, 0, 0, 0] },
    { label: "3.6k", levels: [1, 1, 1, 1, 0] },
    { label: "14k", levels: [1, 1, 1, 1, 1] },
  ];

  return (
    <StudioStage tone="dark">
      <Callout
        tone="dark"
        label="HALFTONE ART + PLAY FLOWER"
        style={{ top: 20, left: "28%", transform: "translateX(-50%)" }}
        lineHeight={20}
      />
      <Callout
        tone="dark"
        label="AGSL LIQUID GLASS & DOT EQ"
        style={{ top: 20, left: "73%", transform: "translateX(-50%)" }}
        lineHeight={20}
      />

      <div style={{ display: "flex", gap: 26, alignItems: "flex-start", marginTop: 54, transform: "translateY(12px)" }}>
        {/* Left Phone: Now Playing */}
        <PhoneShell theme="dark">
          <div
            style={{
              position: "relative",
              height: 122,
              borderRadius: 14,
              overflow: "hidden",
              marginBottom: 10,
              background:
                "radial-gradient(circle at 30% 30%, #d71921 0%, #52141a 46%, #141418 100%)",
              backgroundSize: "100% 100%",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            {/* Halftone dot overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "radial-gradient(rgba(255,255,255,0.34) 1.15px, transparent 1.15px)",
                backgroundSize: "6px 6px",
                opacity: 0.55,
              }}
            />
            <span
              style={{
                position: "absolute",
                top: 8,
                left: 8,
                fontFamily: MONO,
                fontSize: 7.5,
                padding: "2px 6px",
                borderRadius: 999,
                backgroundColor: "rgba(0,0,0,0.55)",
                border: "1px solid rgba(255,255,255,0.16)",
              }}
            >
              LOCAL · FLAC
            </span>
            <div
              style={{
                position: "absolute",
                left: 8,
                right: 8,
                bottom: 8,
                padding: "4px 8px",
                borderRadius: 9,
                backgroundColor: "rgba(255,255,255,0.12)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.18)",
                display: "flex",
                justifyContent: "space-between",
                fontFamily: MONO,
                fontSize: 7.5,
              }}
            >
              <span>Liquid glass</span>
              <span>{playing ? "● Playing" : "○ Paused"}</span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>Grow Slow</div>
              <div style={{ fontSize: 9, opacity: 0.55 }}>wegrewup sessions</div>
            </div>
            <span style={{ color: "#d71921", fontSize: 13 }}>♥</span>
          </div>

          {/* Dotted progress bar */}
          <div style={{ display: "flex", gap: 3, marginBottom: 10 }}>
            {Array.from({ length: 24 }, (_, i) => (
              <span
                key={i}
                style={{
                  flex: 1,
                  height: 3,
                  borderRadius: 99,
                  backgroundColor: i < 10 ? "#f4f4f5" : "rgba(255,255,255,0.18)",
                }}
              />
            ))}
          </div>

          {/* Play flower button */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, opacity: 0.55 }}>◁◁</span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label="Toggle NTO play flower preview"
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                border: "none",
                backgroundColor: "#f4f4f5",
                color: "#0b0b0c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {playing ? (
                <svg width="22" height="22" viewBox="-12 -12 24 24">
                  <g fill="#0b0b0c">
                    {[0, 60, 120, 180, 240, 300].map((deg) => (
                      <ellipse key={deg} rx="3.2" ry="5.1" cy="-5.2" transform={`rotate(${deg})`} />
                    ))}
                  </g>
                  <circle r="2.2" fill="#f4f4f5" />
                </svg>
              ) : (
                <span style={{ fontSize: 12, marginLeft: 2 }}>▶</span>
              )}
            </button>
            <span style={{ fontFamily: MONO, fontSize: 10, opacity: 0.55 }}>▷▷</span>
          </div>
        </PhoneShell>

        {/* Right Phone: Dot EQ & AGSL DSP */}
        <PhoneShell theme="dark">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(255,255,255,0.55)" }}>
              DOT EQUALIZER
            </span>
            <span style={{ fontFamily: MONO, fontSize: 8, color: "#d71921" }}>ACTIVE</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              padding: "14px 10px 10px",
              borderRadius: 14,
              backgroundColor: "#141418",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 10,
            }}
          >
            {eqBands.map((band) => (
              <div key={band.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ display: "flex", flexDirection: "column-reverse", gap: 4 }}>
                  {band.levels.map((on, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 999,
                        backgroundColor: on
                          ? idx === 4
                            ? "#d71921"
                            : "#f4f4f5"
                          : "rgba(255,255,255,0.14)",
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>
                  {band.label}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              { name: "Bass Boost", val: "+4.0 dB" },
              { name: "Surround Sound", val: "Spatial On" },
              { name: "AGSL Surface", val: "60 fps shader" },
            ].map((row) => (
              <div
                key={row.name}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "7px 9px",
                  borderRadius: 9,
                  backgroundColor: "#141417",
                  border: "1px solid rgba(255,255,255,0.06)",
                  fontSize: 9.5,
                }}
              >
                <span>{row.name}</span>
                <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.58)" }}>{row.val}</span>
              </div>
            ))}
          </div>
        </PhoneShell>
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   NTO — Fig 1: Unified local library, Google Drive, Telegram & Chromecast
   ========================================================================== */
function NtoLibraryFigure() {
  const queue = [
    { title: "01. Morning Tape (FLAC)", src: "LOCAL", dur: "4:12" },
    { title: "02. Monsoon Study (24-bit)", src: "DRIVE", dur: "3:48" },
    { title: "03. Live Demo — Channel", src: "TELEGRAM", dur: "5:04" },
    { title: "04. Night Bus (ALAC)", src: "LOCAL", dur: "3:29" },
  ];

  return (
    <StudioStage tone="light">
      <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "0 24px" }}>
        <PhoneShell theme="dark" style={{ width: 236 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: "rgba(255,255,255,0.55)" }}>
              UNIFIED QUEUE
            </span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 7.5,
                padding: "2px 6px",
                borderRadius: 999,
                backgroundColor: "rgba(215,25,33,0.18)",
                color: "#ff6b70",
              }}
            >
              CAST · LIVING ROOM
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {queue.map((item, i) => (
              <div
                key={item.title}
                style={{
                  padding: "8px 9px",
                  borderRadius: 10,
                  backgroundColor: i === 0 ? "#1c1c20" : "#121215",
                  border: i === 0 ? "1px solid rgba(255,255,255,0.16)" : "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 9.5, fontWeight: 500 }}>{item.title}</div>
                  <div style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.48)", marginTop: 2 }}>
                    {item.src}
                  </div>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.5)" }}>{item.dur}</span>
              </div>
            ))}
          </div>
        </PhoneShell>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 220 }}>
          <div
            style={{
              padding: "13px 15px",
              borderRadius: 12,
              backgroundColor: "#ffffff",
              border: "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(24,24,27,0.48)" }}>
              ARTIST CONTEXT
            </div>
            <div style={{ fontFamily: SERIF, fontSize: 16, fontWeight: 500, marginTop: 4 }}>
              Last.fm · Deezer · Wikipedia
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 11, lineHeight: 1.45, color: "rgba(24,24,27,0.68)" }}>
              Automatic discography, artist notes, and genre tags resolved seamlessly alongside Room-cached local files.
            </p>
          </div>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              backgroundColor: "#ffffff",
              border: "1px solid rgba(0,0,0,0.08)",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: 9,
              color: "rgba(24,24,27,0.7)",
            }}
          >
            <span>CHROMECAST</span>
            <span>READY</span>
          </div>
        </div>
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   GUTe — Fig 0: Interactive body map & fast daily logging
   ========================================================================== */
function GuteBodyMapFigure() {
  const [zone, setZone] = useState<"upper" | "mid" | "lower">("mid");
  const zoneMeta = {
    upper: { label: "Upper", status: "Calm · 1/5" },
    mid: { label: "Mid abdomen", status: "Mild bloating · 2/5" },
    lower: { label: "Lower", status: "Settled · 1/5" },
  }[zone];

  return (
    <StudioStage tone="warm">
      <Callout label="INTERACTIVE BODY MAP" style={{ top: 20, left: "27%", transform: "translateX(-50%)" }} lineHeight={20} />
      <Callout label="FOOD DIARY & VITALITY" style={{ top: 20, left: "73%", transform: "translateX(-50%)" }} lineHeight={20} />

      <div style={{ display: "flex", gap: 26, alignItems: "flex-start", marginTop: 54, transform: "translateY(12px)" }}>
        {/* Left phone: Interactive body map */}
        <PhoneShell theme="light">
          <div style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 500, marginBottom: 4 }}>How does it feel?</div>
          <div style={{ fontFamily: MONO, fontSize: 8, color: "rgba(24,24,27,0.5)", marginBottom: 8 }}>
            TAP A REGION TO LOG
          </div>

          <div
            style={{
              position: "relative",
              height: 138,
              borderRadius: 14,
              backgroundColor: "#f7f5f0",
              border: "1px solid rgba(24,24,27,0.07)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 8,
            }}
          >
            {/* Minimal editorial torso outline */}
            <svg width="88" height="122" viewBox="0 0 88 122" fill="none">
              <path
                d="M28 16 C28 10 60 10 60 16 L66 44 C67 56 62 72 62 92 L60 112 L28 112 L26 92 C26 72 21 56 22 44 Z"
                stroke="#18181b"
                strokeOpacity="0.28"
                strokeWidth="1.4"
                fill="#ffffff"
              />
              <circle
                cx="44"
                cy="42"
                r={zone === "upper" ? 9 : 6}
                fill={zone === "upper" ? "#5f8c6e" : "rgba(95,140,110,0.28)"}
                style={{ cursor: "pointer" }}
                onClick={() => setZone("upper")}
              />
              <circle
                cx="44"
                cy="66"
                r={zone === "mid" ? 10 : 6}
                fill={zone === "mid" ? "#c97a40" : "rgba(201,122,64,0.28)"}
                style={{ cursor: "pointer" }}
                onClick={() => setZone("mid")}
              />
              <circle
                cx="44"
                cy="90"
                r={zone === "lower" ? 9 : 6}
                fill={zone === "lower" ? "#5f8c6e" : "rgba(95,140,110,0.28)"}
                style={{ cursor: "pointer" }}
                onClick={() => setZone("lower")}
              />
            </svg>
          </div>

          <div
            style={{
              padding: "7px 9px",
              borderRadius: 10,
              backgroundColor: "#f7f5f0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 9.5,
            }}
          >
            <span style={{ fontWeight: 600 }}>{zoneMeta.label}</span>
            <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(24,24,27,0.58)" }}>{zoneMeta.status}</span>
          </div>
        </PhoneShell>

        {/* Right phone: Food diary & hydration */}
        <PhoneShell theme="light">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
            <span style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 500 }}>Today</span>
            <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(24,24,27,0.48)" }}>2.1 / 2.5 L</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {[
              { time: "08:15", meal: "Oats, chia & berries", tag: "Low-FODMAP" },
              { time: "13:05", meal: "Sourdough & roasted greens", tag: "Logged" },
              { time: "16:30", meal: "Ginger tea + Magnesium", tag: "Supplement" },
            ].map((entry) => (
              <div
                key={entry.time}
                style={{
                  padding: "7px 8px",
                  borderRadius: 10,
                  backgroundColor: "#f7f5f0",
                  border: "1px solid rgba(24,24,27,0.06)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 7.5, opacity: 0.55 }}>
                  <span>{entry.time}</span>
                  <span>{entry.tag}</span>
                </div>
                <div style={{ fontSize: 9.5, fontWeight: 500, marginTop: 2 }}>{entry.meal}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              padding: "7px 9px",
              borderRadius: 10,
              backgroundColor: "#18181b",
              color: "#f7f5f0",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: 8,
            }}
          >
            <span>VITALITY SCORE</span>
            <span>84 / 100</span>
          </div>
        </PhoneShell>
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   GUTe — Fig 1: Elimination protocol, reintroduction & AI pattern insights
   ========================================================================== */
function GuteProtocolFigure() {
  return (
    <StudioStage tone="warm">
      <div style={{ width: "86%", maxWidth: 480, display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            padding: "16px 18px",
            borderRadius: 14,
            backgroundColor: "#ffffff",
            border: "1px solid rgba(24,24,27,0.08)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: "rgba(24,24,27,0.5)" }}>
              PHASE 02 · REINTRODUCTION
            </span>
            <span style={{ fontFamily: MONO, fontSize: 9, color: "#5f8c6e" }}>DAY 04 / 14</span>
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 18, fontWeight: 500, marginBottom: 10 }}>
            Fermented dairy challenge
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
              <div
                key={idx}
                style={{
                  padding: "7px 0",
                  borderRadius: 8,
                  textAlign: "center",
                  fontFamily: MONO,
                  fontSize: 9,
                  backgroundColor: idx < 4 ? "#18181b" : "#f4f2ee",
                  color: idx < 4 ? "#ffffff" : "rgba(24,24,27,0.5)",
                }}
              >
                {d}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 14,
              backgroundColor: "#ffffff",
              border: "1px solid rgba(24,24,27,0.08)",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(24,24,27,0.48)", marginBottom: 8 }}>
              7-DAY COMFORT TREND
            </div>
            <svg width="100%" height="44" viewBox="0 0 180 44" fill="none">
              <path
                d="M4 34 C 30 30, 48 22, 74 24 C 102 26, 124 12, 150 10 L 176 8"
                stroke="#5f8c6e"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="176" cy="8" r="3.5" fill="#5f8c6e" />
            </svg>
          </div>

          <div
            style={{
              padding: "14px 16px",
              borderRadius: 14,
              backgroundColor: "#18181b",
              color: "#f4f2ee",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(244,242,238,0.55)", marginBottom: 6 }}>
              AI PATTERN SIGNAL
            </div>
            <div style={{ fontFamily: SERIF, fontSize: 13.5, lineHeight: 1.45 }}>
              Mild evening symptoms correlated 3× with espresso after 16:00.
            </div>
          </div>
        </div>
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   wegrewup — Fig 0: Archive catalog & shelf ledger
   ========================================================================== */
function WegrewupLedgerFigure() {
  const rows = [
    { id: "01", shelf: "Motion", title: "Spring detent scrubbers", year: "2026" },
    { id: "14", shelf: "Surfaces", title: "Liquid glass AGSL refraction", year: "2026" },
    { id: "27", shelf: "Typography", title: "Optical book serif rhythm", year: "2025" },
    { id: "39", shelf: "Audio", title: "Sub-30ms micro-click chimes", year: "2026" },
    { id: "48", shelf: "Shaders", title: "Phosphor CRT scanline matrix", year: "2026" },
  ];

  return (
    <StudioStage tone="light">
      <div
        style={{
          width: "86%",
          maxWidth: 500,
          borderRadius: 12,
          backgroundColor: "#ffffff",
          border: "1px solid rgba(24,24,27,0.1)",
          boxShadow: "0 12px 32px rgba(0,0,0,0.06)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px 14px",
            borderBottom: "1px solid rgba(24,24,27,0.08)",
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "rgba(24,24,27,0.5)",
          }}
        >
          <span>WEGREWUP · ARCHIVE INDEX</span>
          <span>48 ENTRIES / 5 SHELVES</span>
        </div>
        {rows.map((r) => (
          <div
            key={r.id}
            style={{
              display: "grid",
              gridTemplateColumns: "36px 86px 1fr 42px",
              alignItems: "baseline",
              padding: "10px 14px",
              borderBottom: "1px solid rgba(24,24,27,0.06)",
              fontSize: 12.5,
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 9.5, color: "rgba(24,24,27,0.42)" }}>#{r.id}</span>
            <span style={{ fontFamily: MONO, fontSize: 9, textTransform: "uppercase", color: "rgba(24,24,27,0.55)" }}>
              {r.shelf}
            </span>
            <span style={{ fontFamily: SERIF, fontSize: 14 }}>{r.title}</span>
            <span style={{ fontFamily: MONO, fontSize: 9.5, textAlign: "right", color: "rgba(24,24,27,0.42)" }}>
              {r.year}
            </span>
          </div>
        ))}
      </div>
    </StudioStage>
  );
}

/* ==========================================================================
   wegrewup — Fig 1: WebGL2 CRT shader & tactile specimen calibration
   ========================================================================== */
function WegrewupShaderFigure() {
  return (
    <StudioStage tone="dark">
      <div style={{ width: "86%", maxWidth: 480, display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            padding: "18px 20px",
            borderRadius: 14,
            backgroundColor: "#0a0a0c",
            border: "1px solid rgba(255,255,255,0.12)",
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>
            WEBGL2 PHOSPHOR APERTURE · RGB SPLIT
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.16em",
              textAlign: "center",
              padding: "14px 0",
              color: "#f4f4f6",
              textShadow: "-2px 0 rgba(255,70,85,0.65), 2px 0 rgba(64,165,255,0.65)",
            }}
          >
            WEGREWUP
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {[
            { k: "CHROMA τ", v: "55 ms" },
            { k: "SCANLINE", v: "2.0 px" },
            { k: "SPRING", v: "260 / 28" },
          ].map((spec) => (
            <div
              key={spec.k}
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                backgroundColor: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.45)" }}>{spec.k}</div>
              <div style={{ fontFamily: MONO, fontSize: 13, marginTop: 4 }}>{spec.v}</div>
            </div>
          ))}
        </div>
      </div>
    </StudioStage>
  );
}

export function ProjectFigure({ slug, index }: ProjectFigureProps) {
  if (slug === "dote") {
    return index === 0 ? <DoteOverviewFigure /> : <DoteVaultFigure />;
  }
  if (slug === "nto") {
    return index === 0 ? <NtoNowPlayingFigure /> : <NtoLibraryFigure />;
  }
  if (slug === "gute") {
    return index === 0 ? <GuteBodyMapFigure /> : <GuteProtocolFigure />;
  }
  return index === 0 ? <WegrewupLedgerFigure /> : <WegrewupShaderFigure />;
}
