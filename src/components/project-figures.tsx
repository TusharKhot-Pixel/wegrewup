import { useState, type CSSProperties } from "react";

type ProjectFigureProps = {
  slug: string;
  index: number;
};

const MONO = '"IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace';
const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';
const SANS = '"Satoshi", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

/** Pure gallery-white canvas matching minimal editorial case-study plates */
function GalleryCanvas({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#f9f9fa",
        color: "#18181b",
        fontFamily: SANS,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        userSelect: "none",
      }}
    >
      {children}
    </div>
  );
}

/** Fine editorial leader-line callout sitting in the upper gallery margin */
function LeaderCallout({
  label,
  style,
  lineHeight = 32,
  elbowWidth = 0,
}: {
  label: string;
  style: CSSProperties;
  lineHeight?: number;
  elbowWidth?: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        alignItems: elbowWidth > 0 ? "flex-end" : "center",
        pointerEvents: "none",
        zIndex: 5,
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 9.5,
            fontWeight: 500,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: "#52525b",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
        {elbowWidth > 0 ? (
          <span style={{ width: elbowWidth, height: 1, backgroundColor: "#c8c8cf" }} />
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: elbowWidth > 0 ? -4 : 6,
          marginRight: elbowWidth > 0 ? -1.5 : 0,
        }}
      >
        <span style={{ width: 1, height: lineHeight, backgroundColor: "#c8c8cf" }} />
        <span
          style={{
            width: 3.5,
            height: 3.5,
            borderRadius: 999,
            backgroundColor: "#8e8e98",
          }}
        />
      </div>
    </div>
  );
}

/** Minimal White Clay iPhone hardware frame — rises cleanly from bottom of the 4:3 frame */
function ClayIphone({
  screenTheme = "light",
  children,
  style,
}: {
  screenTheme?: "light" | "dark";
  children: React.ReactNode;
  style?: CSSProperties;
}) {
  const isDark = screenTheme === "dark";
  const statusColor = isDark ? "#f4f4f5" : "#18181b";

  return (
    <div
      style={{
        position: "relative",
        width: 242,
        minHeight: 378,
        marginBottom: -28,
        borderRadius: "42px 42px 0 0",
        padding: "10px 10px 0",
        background: "linear-gradient(180deg, #ffffff 0%, #f5f5f7 100%)",
        boxShadow:
          "0 24px 64px rgba(0, 0, 0, 0.085), 0 8px 22px rgba(0, 0, 0, 0.045), 0 0 0 1px rgba(0, 0, 0, 0.065), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Left clay side buttons (Silent + Vol Up + Vol Down) */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: -2.5,
          top: 64,
          width: 2.5,
          height: 18,
          borderRadius: "2px 0 0 2px",
          backgroundColor: "#e2e2e7",
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: -2.5,
          top: 96,
          width: 2.5,
          height: 32,
          borderRadius: "2px 0 0 2px",
          backgroundColor: "#e2e2e7",
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: -2.5,
          top: 136,
          width: 2.5,
          height: 32,
          borderRadius: "2px 0 0 2px",
          backgroundColor: "#e2e2e7",
        }}
      />
      {/* Right clay power button */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          right: -2.5,
          top: 108,
          width: 2.5,
          height: 46,
          borderRadius: "0 2px 2px 0",
          backgroundColor: "#e2e2e7",
        }}
      />

      {/* Inner glass screen */}
      <div
        style={{
          borderRadius: "33px 33px 0 0",
          backgroundColor: isDark ? "#0d0d0f" : "#ffffff",
          color: isDark ? "#f4f4f5" : "#18181b",
          border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)",
          borderBottom: "none",
          padding: "11px 14px 36px",
          minHeight: 368,
          overflow: "hidden",
        }}
      >
        {/* Crisp iOS status bar (9:41 + signal/wifi/battery) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
            padding: "0 2px",
            color: statusColor,
          }}
        >
          <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "-0.02em" }}>9:41</span>
          <span
            aria-hidden="true"
            style={{
              width: 52,
              height: 14,
              borderRadius: 999,
              backgroundColor: isDark ? "#000000" : "#141416",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <svg width="11" height="8" viewBox="0 0 12 9" fill={statusColor}>
              <rect x="0" y="5" width="2" height="4" rx="0.6" />
              <rect x="3" y="3.5" width="2" height="5.5" rx="0.6" />
              <rect x="6" y="2" width="2" height="7" rx="0.6" />
              <rect x="9" y="0" width="2" height="9" rx="0.6" />
            </svg>
            <svg width="15" height="8" viewBox="0 0 18 9" fill="none">
              <rect x="0.6" y="0.6" width="14" height="7.8" rx="2" stroke={statusColor} strokeOpacity="0.45" />
              <rect x="2" y="2" width="10.5" height="5" rx="1" fill={statusColor} />
              <rect x="15.5" y="2.8" width="1.6" height="3.4" rx="0.6" fill={statusColor} fillOpacity="0.5" />
            </svg>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

/* ==========================================================================
   DOTe — Fig 0: Interactive Dot-Matrix Storage Ring & Unified Cloud/Network
   ========================================================================== */
function DoteOverviewFigure() {
  const categories = [
    { name: "Images", count: "2,418", size: "31.4", pct: 64, litDots: 15, recent: "IMG_2041.jpg · 2.4 MB" },
    { name: "Video", count: "136", size: "28.2", pct: 48, litDots: 11, recent: "Studio_Cut.mp4 · 142 MB" },
    { name: "Audio", count: "904", size: "12.6", pct: 26, litDots: 6, recent: "Grow_Slow.flac · 38 MB" },
    { name: "Docs", count: "311", size: "4.1", pct: 14, litDots: 4, recent: "Spec_v2.pdf · 1.8 MB" },
    { name: "Archives", count: "27", size: "3.9", pct: 12, litDots: 3, recent: "Release_04.zip · 86 MB" },
    { name: "APKs", count: "12", size: "1.9", pct: 8, litDots: 2, recent: "DOTe-beta.apk · 9.4 MB" },
  ];

  const [selectedCat, setSelectedCat] = useState(0);
  const [mountTab, setMountTab] = useState<"Local" | "Cloud" | "Network">("Cloud");

  const activeCat = categories[selectedCat];
  const dots = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2 - Math.PI / 2;
    return {
      x: 32 + Math.cos(angle) * 24,
      y: 32 + Math.sin(angle) * 24,
      lit: i < activeCat.litDots,
    };
  });

  const mountRows = {
    Local: [
      { name: "Internal Storage", meta: "82.1 / 128 GB", tag: "ROOT" },
      { name: "DCIM / Camera", meta: "2,418 files", tag: "CACHE" },
      { name: "Downloads", meta: "184 files", tag: "LOCAL" },
      { name: "Private Vault", meta: "18 locked items", tag: "AES" },
    ],
    Cloud: [
      { name: "Google Drive", meta: "Connected · 14.2 GB", tag: "OAUTH" },
      { name: "Dropbox", meta: "Synced · 4.8 GB", tag: "CLOUD" },
      { name: "Shared Studio", meta: "32 folders cached", tag: "SYNC" },
      { name: "Offline Pins", meta: "1.2 GB on device", tag: "LOCAL" },
    ],
    Network: [
      { name: "SMB //studio-nas", meta: "192.168.1.14 · LAN", tag: "SMB3" },
      { name: "SFTP · Backup", meta: "ED25519 key auth", tag: "SSH" },
      { name: "FTP · Archive", meta: "Passive TLS", tag: "FTPS" },
      { name: "WebDAV · Notes", meta: "Connected", tag: "DAV" },
    ],
  }[mountTab];

  return (
    <GalleryCanvas>
      <LeaderCallout
        label="INTERACTIVE STORAGE RING"
        style={{ top: 24, left: "26%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />
      <LeaderCallout
        label="UNIFIED CLOUD & NETWORK"
        style={{ top: 24, left: "74%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />

      <div style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
        {/* Left Clay iPhone: DOTe Home (Interactive Categories + Ring) */}
        <ClayIphone screenTheme="dark">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 13.5, fontWeight: 600 }}>
              DOTe<span style={{ color: "#d71921" }}>.</span>
            </span>
            <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.48)" }}>TAP A TILE</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              padding: "10px 11px",
              borderRadius: 15,
              backgroundColor: "#161619",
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
                  r={d.lit ? 2.15 : 1.5}
                  fill={d.lit ? (idx === activeCat.litDots - 1 ? "#d71921" : "#f4f4f5") : "rgba(255,255,255,0.18)"}
                  style={{ transition: "fill 200ms ease" }}
                />
              ))}
              <text x="32" y="35" textAnchor="middle" fill="#f4f4f5" fontFamily={MONO} fontSize="11" fontWeight="600">
                {activeCat.pct}%
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontFamily: MONO, fontSize: 7.5, textTransform: "uppercase", color: "rgba(255,255,255,0.48)" }}>
                {activeCat.name}
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                {activeCat.size} <span style={{ fontSize: 9, opacity: 0.5, fontWeight: 400 }}>/ 128 GB</span>
              </span>
              <span style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.52)" }}>
                {activeCat.recent}
              </span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {categories.map((cat, idx) => {
              const active = idx === selectedCat;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCat(idx)}
                  style={{
                    textAlign: "left",
                    padding: "7px 9px",
                    borderRadius: 10,
                    backgroundColor: active ? "#f4f4f5" : "#161619",
                    color: active ? "#0d0d0f" : "#f4f4f5",
                    border: active ? "1px solid #f4f4f5" : "1px solid rgba(255,255,255,0.07)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    cursor: "pointer",
                    transition: "all 160ms ease",
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{cat.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: 8.5, opacity: 0.65 }}>{cat.count}</span>
                </button>
              );
            })}
          </div>
        </ClayIphone>

        {/* Right Clay iPhone: Interactive Local / Cloud / Network Tabs */}
        <ClayIphone screenTheme="dark">
          <div style={{ display: "flex", gap: 5, marginBottom: 11 }}>
            {(["Local", "Cloud", "Network"] as const).map((tab) => {
              const active = tab === mountTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMountTab(tab)}
                  style={{
                    fontFamily: MONO,
                    fontSize: 8.5,
                    padding: "4px 9px",
                    borderRadius: 999,
                    backgroundColor: active ? "#f4f4f5" : "#17171a",
                    color: active ? "#0d0d0f" : "rgba(255,255,255,0.68)",
                    border: active ? "1px solid #f4f4f5" : "1px solid rgba(255,255,255,0.08)",
                    cursor: "pointer",
                    transition: "all 160ms ease",
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div
            style={{
              fontFamily: MONO,
              fontSize: 8,
              letterSpacing: "0.08em",
              color: "rgba(255,255,255,0.44)",
              marginBottom: 8,
            }}
          >
            {mountTab.toUpperCase()} VOLUMES
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {mountRows.map((row) => (
              <div
                key={row.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 9px",
                  borderRadius: 11,
                  backgroundColor: "#161619",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 500 }}>{row.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.48)" }}>{row.meta}</span>
                </div>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 7.5,
                    padding: "2px 6px",
                    borderRadius: 5,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.75)",
                  }}
                >
                  {row.tag}
                </span>
              </div>
            ))}
          </div>
        </ClayIphone>
      </div>
    </GalleryCanvas>
  );
}

/* ==========================================================================
   DOTe — Fig 1: Interactive Private Vault & Storage Cleanup
   ========================================================================== */
function DoteVaultFigure() {
  const [locked, setLocked] = useState(true);
  const [cleaned, setCleaned] = useState(false);

  return (
    <GalleryCanvas>
      <LeaderCallout
        label="TAP TO UNLOCK VAULT"
        style={{ top: 24, left: "26%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />
      <LeaderCallout
        label="STORAGE CLEANUP & ROOM CACHE"
        style={{ top: 24, left: "74%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />

      <div style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
        {/* Left Clay iPhone: Private Vault */}
        <ClayIphone screenTheme="dark">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 11 }}>
            <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.08em", color: "rgba(255,255,255,0.6)" }}>
              PRIVATE VAULT
            </span>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                backgroundColor: locked ? "#d71921" : "#34d399",
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setLocked((v) => !v)}
            style={{
              width: "100%",
              padding: "14px 12px",
              borderRadius: 15,
              backgroundColor: "#161619",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#f4f4f5",
              textAlign: "center",
              marginBottom: 10,
              cursor: "pointer",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 16, marginBottom: 4 }}>{locked ? "⌘" : "✓"}</div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>
              {locked ? "18 items locked" : "Vault unlocked"}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.5)", marginTop: 3 }}>
              {locked ? "TAP FOR BIOMETRIC UNLOCK" : "TAP TO RE-LOCK"}
            </div>
          </button>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {(locked
              ? [
                  { name: "App Lock", val: "Biometric" },
                  { name: "Recycle Bin", val: "30-day hold" },
                  { name: "Encryption", val: "On-device" },
                ]
              : [
                  { name: "ID_Passports/", val: "6 files" },
                  { name: "Tax_2026.pdf", val: "420 KB" },
                  { name: "Recovery_Keys.txt", val: "12 KB" },
                ]
            ).map((row) => (
              <div
                key={row.name}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: 10,
                  backgroundColor: "#141417",
                  border: "1px solid rgba(255,255,255,0.06)",
                  fontSize: 10,
                }}
              >
                <span>{row.name}</span>
                <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.5)" }}>{row.val}</span>
              </div>
            ))}
          </div>
        </ClayIphone>

        {/* Right Clay iPhone: Interactive Cleanup */}
        <ClayIphone screenTheme="dark">
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: "rgba(255,255,255,0.55)", marginBottom: 10 }}>
            STORAGE HEALTH
          </div>

          <div
            style={{
              padding: "12px",
              borderRadius: 14,
              backgroundColor: "#161619",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>{cleaned ? "47.3 GB" : "45.9 GB"}</span>
              <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.5)" }}>FREE</span>
            </div>
            <div style={{ height: 5, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  width: cleaned ? "61%" : "64%",
                  height: "100%",
                  backgroundColor: "#f4f4f5",
                  transition: "width 280ms ease",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {[
              { k: "Duplicate files", v: cleaned ? "0 MB" : "920 MB" },
              { k: "Residual cache", v: cleaned ? "0 MB" : "480 MB" },
              { k: "Cold start", v: "< 180 ms" },
            ].map((item) => (
              <div
                key={item.k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "7px 9px",
                  borderRadius: 9,
                  backgroundColor: "#141417",
                  fontSize: 10,
                }}
              >
                <span>{item.k}</span>
                <span style={{ fontFamily: MONO, fontSize: 8.5, color: "rgba(255,255,255,0.55)" }}>{item.v}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCleaned((c) => !c)}
            style={{
              width: "100%",
              padding: "9px 10px",
              borderRadius: 11,
              border: "none",
              backgroundColor: cleaned ? "#27272a" : "#f4f4f5",
              color: cleaned ? "#f4f4f5" : "#0d0d0f",
              fontFamily: MONO,
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: "0.06em",
              cursor: "pointer",
            }}
          >
            {cleaned ? "✓ 1.4 GB RECLAIMED (RESET)" : "CLEAN 1.4 GB NOW"}
          </button>
        </ClayIphone>
      </div>
    </GalleryCanvas>
  );
}

/* ==========================================================================
   NTO — Fig 0: Interactive Now Playing + Blooming Play Flower + 5-Band Dot EQ
   ========================================================================== */
function NtoNowPlayingFigure() {
  const tracks = [
    { title: "Grow Slow", artist: "wegrewup sessions", badge: "LOCAL · FLAC", grad: "radial-gradient(circle at 30% 28%, #d71921 0%, #5e151d 48%, #151519 100%)" },
    { title: "Monsoon Tape", artist: "Studio Masters", badge: "DRIVE · 24-BIT", grad: "radial-gradient(circle at 30% 28%, #2563eb 0%, #1e3a5f 48%, #151519 100%)" },
    { title: "Night Bus", artist: "Live Demos", badge: "TELEGRAM · FLAC", grad: "radial-gradient(circle at 30% 28%, #d97706 0%, #5c3317 48%, #151519 100%)" },
  ];

  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [liked, setLiked] = useState(true);
  const [progress, setProgress] = useState(11);
  const [eqLevels, setEqLevels] = useState([4, 3, 2, 4, 5]);
  const [bassBoost, setBassBoost] = useState(true);
  const [surround, setSurround] = useState(true);

  const track = tracks[trackIdx];
  const bandLabels = ["60", "230", "910", "3.6k", "14k"];

  return (
    <GalleryCanvas>
      <LeaderCallout
        label="PLAY FLOWER & HALFTONE ART"
        style={{ top: 24, left: "26%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />
      <LeaderCallout
        label="INTERACTIVE 5-BAND DOT EQ"
        style={{ top: 24, left: "74%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />

      <div style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
        {/* Left Clay iPhone: Interactive Now Playing */}
        <ClayIphone screenTheme="dark">
          <div
            style={{
              position: "relative",
              height: 126,
              borderRadius: 15,
              overflow: "hidden",
              marginBottom: 10,
              background: track.grad,
              border: "1px solid rgba(255,255,255,0.1)",
              transition: "background 280ms ease",
            }}
          >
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
              {track.badge}
            </span>
            <div
              style={{
                position: "absolute",
                left: 8,
                right: 8,
                bottom: 8,
                padding: "4px 8px",
                borderRadius: 9,
                backgroundColor: "rgba(255,255,255,0.13)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.2)",
                display: "flex",
                justifyContent: "space-between",
                fontFamily: MONO,
                fontSize: 7.5,
              }}
            >
              <span>AGSL Glass</span>
              <span>{playing ? "● Playing" : "○ Paused"}</span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 9 }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>{track.title}</div>
              <div style={{ fontSize: 9.5, opacity: 0.55 }}>{track.artist}</div>
            </div>
            <button
              type="button"
              onClick={() => setLiked((l) => !l)}
              aria-label="Toggle favorite"
              style={{
                background: "none",
                border: "none",
                color: liked ? "#d71921" : "rgba(255,255,255,0.35)",
                fontSize: 14,
                cursor: "pointer",
                padding: 2,
              }}
            >
              ♥
            </button>
          </div>

          {/* Interactive scrubbable dotted bar */}
          <div style={{ display: "flex", gap: 3, marginBottom: 12 }}>
            {Array.from({ length: 22 }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Seek to step ${i + 1}`}
                onClick={() => setProgress(i + 1)}
                style={{
                  flex: 1,
                  height: 4,
                  padding: 0,
                  border: "none",
                  borderRadius: 99,
                  backgroundColor: i < progress ? "#f4f4f5" : "rgba(255,255,255,0.18)",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>

          {/* Controls */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
            <button
              type="button"
              onClick={() => setTrackIdx((i) => (i + tracks.length - 1) % tracks.length)}
              style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontFamily: MONO, fontSize: 11, cursor: "pointer" }}
            >
              ◁◁
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label="Toggle play flower"
              style={{
                width: 42,
                height: 42,
                borderRadius: 999,
                border: "none",
                backgroundColor: "#f4f4f5",
                color: "#0d0d0f",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {playing ? (
                <svg width="22" height="22" viewBox="-12 -12 24 24">
                  <g fill="#0d0d0f">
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
            <button
              type="button"
              onClick={() => setTrackIdx((i) => (i + 1) % tracks.length)}
              style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontFamily: MONO, fontSize: 11, cursor: "pointer" }}
            >
              ▷▷
            </button>
          </div>
        </ClayIphone>

        {/* Right Clay iPhone: Interactive Dot EQ */}
        <ClayIphone screenTheme="dark">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(255,255,255,0.58)" }}>
              DOT EQUALIZER
            </span>
            <span style={{ fontFamily: MONO, fontSize: 7.5, color: "#d71921" }}>TAP BANDS</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "14px 10px 10px",
              borderRadius: 15,
              backgroundColor: "#16161a",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 10,
            }}
          >
            {bandLabels.map((label, bandIdx) => {
              const level = eqLevels[bandIdx];
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() =>
                    setEqLevels((prev) =>
                      prev.map((v, i) => (i === bandIdx ? (v >= 5 ? 1 : v + 1) : v)),
                    )
                  }
                  style={{
                    background: "none",
                    border: "none",
                    padding: "2px 4px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column-reverse", gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((dotLevel) => (
                      <span
                        key={dotLevel}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor:
                            dotLevel <= level
                              ? dotLevel === 5
                                ? "#d71921"
                                : "#f4f4f5"
                              : "rgba(255,255,255,0.14)",
                          transition: "background-color 140ms ease",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <button
              type="button"
              onClick={() => setBassBoost((b) => !b)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 10px",
                borderRadius: 10,
                backgroundColor: "#161619",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#f4f4f5",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              <span>Bass Boost</span>
              <span style={{ fontFamily: MONO, fontSize: 8.5, color: bassBoost ? "#34d399" : "rgba(255,255,255,0.4)" }}>
                {bassBoost ? "+4.0 dB · ON" : "OFF"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSurround((s) => !s)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 10px",
                borderRadius: 10,
                backgroundColor: "#161619",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#f4f4f5",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              <span>Surround Sound</span>
              <span style={{ fontFamily: MONO, fontSize: 8.5, color: surround ? "#34d399" : "rgba(255,255,255,0.4)" }}>
                {surround ? "SPATIAL · ON" : "OFF"}
              </span>
            </button>
          </div>
        </ClayIphone>
      </div>
    </GalleryCanvas>
  );
}

/* ==========================================================================
   NTO — Fig 1: Interactive Unified Queue + Artist Context
   ========================================================================== */
function NtoLibraryFigure() {
  const [sourceFilter, setSourceFilter] = useState<"All" | "Local" | "Drive" | "Telegram">("All");
  const [casting, setCasting] = useState(true);
  const [metaTab, setMetaTab] = useState<"Last.fm" | "Deezer" | "Wiki">("Last.fm");

  const allTracks = [
    { title: "Morning Tape", src: "Local", fmt: "FLAC", dur: "4:12" },
    { title: "Monsoon Study", src: "Drive", fmt: "24-bit", dur: "3:48" },
    { title: "Live Demo #09", src: "Telegram", fmt: "OPUS", dur: "5:04" },
    { title: "Night Bus", src: "Local", fmt: "ALAC", dur: "3:29" },
  ];
  const filtered = sourceFilter === "All" ? allTracks : allTracks.filter((t) => t.src === sourceFilter);

  const metaCopy = {
    "Last.fm": { sub: "42.8K LISTENERS · AMBIENT", body: "Scrobbling enabled. Top similar artists and tag cloud synced locally." },
    Deezer: { sub: "HI-RES ARTWORK · 1400PX", body: "Lossless album covers, track credits, and BPM metadata cached via Room." },
    Wiki: { sub: "BIOGRAPHY · DISCOGRAPHY", body: "Editorial liner notes and release history fetched cleanly without ads." },
  }[metaTab];

  return (
    <GalleryCanvas>
      <LeaderCallout
        label="FILTER LOCAL & CLOUD QUEUE"
        style={{ top: 24, left: "26%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />
      <LeaderCallout
        label="LIVE ARTIST CONTEXT"
        style={{ top: 24, left: "74%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />

      <div style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
        <ClayIphone screenTheme="dark">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 9 }}>
            <span style={{ fontFamily: MONO, fontSize: 9, color: "rgba(255,255,255,0.58)" }}>QUEUE</span>
            <button
              type="button"
              onClick={() => setCasting((c) => !c)}
              style={{
                fontFamily: MONO,
                fontSize: 7.5,
                padding: "2px 7px",
                borderRadius: 999,
                border: "none",
                backgroundColor: casting ? "rgba(215,25,33,0.22)" : "rgba(255,255,255,0.1)",
                color: casting ? "#ff7b80" : "rgba(255,255,255,0.65)",
                cursor: "pointer",
              }}
            >
              {casting ? "● CASTING" : "PHONE"}
            </button>
          </div>

          <div style={{ display: "flex", gap: 4, marginBottom: 9, flexWrap: "wrap" }}>
            {(["All", "Local", "Drive", "Telegram"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSourceFilter(f)}
                style={{
                  fontFamily: MONO,
                  fontSize: 7.5,
                  padding: "3px 7px",
                  borderRadius: 999,
                  border: "none",
                  backgroundColor: sourceFilter === f ? "#f4f4f5" : "#18181c",
                  color: sourceFilter === f ? "#0d0d0f" : "rgba(255,255,255,0.65)",
                  cursor: "pointer",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {filtered.map((t) => (
              <div
                key={t.title}
                style={{
                  padding: "8px 9px",
                  borderRadius: 10,
                  backgroundColor: "#16161a",
                  border: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 10, fontWeight: 500 }}>{t.title}</div>
                  <div style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.45)", marginTop: 1 }}>
                    {t.src.toUpperCase()} · {t.fmt}
                  </div>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.5)" }}>{t.dur}</span>
              </div>
            ))}
          </div>
        </ClayIphone>

        <ClayIphone screenTheme="light">
          <div style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500, marginBottom: 8 }}>wegrewup sessions</div>
          <div style={{ display: "flex", gap: 5, marginBottom: 10 }}>
            {(["Last.fm", "Deezer", "Wiki"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMetaTab(tab)}
                style={{
                  fontFamily: MONO,
                  fontSize: 8,
                  padding: "3px 8px",
                  borderRadius: 999,
                  border: "1px solid rgba(0,0,0,0.09)",
                  backgroundColor: metaTab === tab ? "#18181b" : "#f4f4f5",
                  color: metaTab === tab ? "#ffffff" : "#52525b",
                  cursor: "pointer",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: "11px 12px",
              borderRadius: 13,
              backgroundColor: "#f7f7f8",
              border: "1px solid rgba(0,0,0,0.06)",
              marginBottom: 10,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a", marginBottom: 5 }}>{metaCopy.sub}</div>
            <p style={{ margin: 0, fontSize: 10.5, lineHeight: 1.5, color: "#27272a" }}>{metaCopy.body}</p>
          </div>

          <div
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              backgroundColor: "#18181b",
              color: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: 8,
            }}
          >
            <span>ROOM INDEX</span>
            <span>SYNCED</span>
          </div>
        </ClayIphone>
      </div>
    </GalleryCanvas>
  );
}

/* ==========================================================================
   GUTe — Fig 0: Interactive Body Map + Food Diary & Hydration
   ========================================================================== */
function GuteBodyMapFigure() {
  const [zone, setZone] = useState<"upper" | "mid" | "lower">("mid");
  const [waterMl, setWaterMl] = useState(2000);
  const [suppDone, setSuppDone] = useState(true);

  const zoneInfo = {
    upper: { title: "Upper abdomen", state: "Calm · 1/5" },
    mid: { title: "Mid abdomen", state: "Mild bloating · 2/5" },
    lower: { title: "Lower abdomen", state: "Settled · 1/5" },
  }[zone];

  return (
    <GalleryCanvas>
      <LeaderCallout
        label="INTERACTIVE BODY MAP"
        style={{ top: 24, left: "26%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />
      <LeaderCallout
        label="FAST DAILY LOGGING"
        style={{ top: 24, left: "74%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />

      <div style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
        <ClayIphone screenTheme="light">
          <div style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500, marginBottom: 2 }}>How does it feel?</div>
          <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a", marginBottom: 9 }}>TAP A REGION TO PIN</div>

          <div
            style={{
              height: 146,
              borderRadius: 15,
              backgroundColor: "#f6f4ef",
              border: "1px solid rgba(24,24,27,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 9,
            }}
          >
            <svg width="92" height="128" viewBox="0 0 88 122" fill="none">
              <path
                d="M28 16 C28 10 60 10 60 16 L66 44 C67 56 62 72 62 92 L60 112 L28 112 L26 92 C26 72 21 56 22 44 Z"
                stroke="#18181b"
                strokeOpacity="0.24"
                strokeWidth="1.4"
                fill="#ffffff"
              />
              {(
                [
                  { id: "upper", cy: 42, color: "#4d7c5f" },
                  { id: "mid", cy: 66, color: "#c97a40" },
                  { id: "lower", cy: 90, color: "#4d7c5f" },
                ] as const
              ).map((pt) => (
                <circle
                  key={pt.id}
                  cx="44"
                  cy={pt.cy}
                  r={zone === pt.id ? 10 : 6.5}
                  fill={pt.color}
                  fillOpacity={zone === pt.id ? 0.92 : 0.28}
                  style={{ cursor: "pointer", transition: "all 180ms ease" }}
                  onClick={() => setZone(pt.id)}
                />
              ))}
            </svg>
          </div>

          <div
            style={{
              padding: "8px 10px",
              borderRadius: 11,
              backgroundColor: "#f6f4ef",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 10,
            }}
          >
            <span style={{ fontWeight: 600 }}>{zoneInfo.title}</span>
            <span style={{ fontFamily: MONO, fontSize: 8, color: "#52525b" }}>{zoneInfo.state}</span>
          </div>
        </ClayIphone>

        <ClayIphone screenTheme="light">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 9 }}>
            <span style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500 }}>Today</span>
            <button
              type="button"
              onClick={() => setWaterMl((w) => (w >= 2750 ? 1500 : w + 250))}
              style={{
                fontFamily: MONO,
                fontSize: 8,
                padding: "3px 7px",
                borderRadius: 999,
                border: "1px solid rgba(0,0,0,0.1)",
                backgroundColor: "#ffffff",
                cursor: "pointer",
              }}
            >
              +250ml ({(waterMl / 1000).toFixed(2)}L)
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 9 }}>
            {[
              { time: "08:15", meal: "Oats, chia & berries", tag: "Low-FODMAP" },
              { time: "13:05", meal: "Sourdough & greens", tag: "Logged" },
            ].map((entry) => (
              <div
                key={entry.time}
                style={{
                  padding: "8px 9px",
                  borderRadius: 11,
                  backgroundColor: "#f6f4ef",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 7.5, color: "#71717a" }}>
                  <span>{entry.time}</span>
                  <span>{entry.tag}</span>
                </div>
                <div style={{ fontSize: 10, fontWeight: 500, marginTop: 2 }}>{entry.meal}</div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setSuppDone((s) => !s)}
              style={{
                textAlign: "left",
                padding: "8px 9px",
                borderRadius: 11,
                backgroundColor: suppDone ? "#edf5ef" : "#f6f4ef",
                border: "1px solid rgba(0,0,0,0.06)",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 10,
              }}
            >
              <span>Magnesium + Ginger</span>
              <span style={{ fontFamily: MONO, fontSize: 8.5 }}>{suppDone ? "✓ DONE" : "LOG"}</span>
            </button>
          </div>

          <div
            style={{
              padding: "8px 10px",
              borderRadius: 11,
              backgroundColor: "#18181b",
              color: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: 8.5,
            }}
          >
            <span>VITALITY</span>
            <span>{suppDone ? Math.min(98, 80 + Math.round((waterMl - 1500) / 100)) : 74} / 100</span>
          </div>
        </ClayIphone>
      </div>
    </GalleryCanvas>
  );
}

/* ==========================================================================
   GUTe — Fig 1: Interactive Elimination Protocol & AI Pattern Insights
   ========================================================================== */
function GuteProtocolFigure() {
  const [dayIdx, setDayIdx] = useState(3);
  const [range, setRange] = useState<"7D" | "30D">("7D");

  const dayNotes = [
    "Baseline · Clear",
    "Small yogurt · Calm",
    "Kefir 120ml · Calm",
    "Aged cheese · Mild lag",
    "Rest day · Scheduled",
    "Rest day · Scheduled",
    "Summary · Pending",
  ];

  return (
    <GalleryCanvas>
      <LeaderCallout
        label="REINTRODUCTION TIMELINE"
        style={{ top: 24, left: "26%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />
      <LeaderCallout
        label="TREND ANALYTICS & AI"
        style={{ top: 24, left: "74%", transform: "translateX(-50%)" }}
        lineHeight={26}
      />

      <div style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
        <ClayIphone screenTheme="light">
          <div style={{ fontFamily: MONO, fontSize: 8, color: "#71717a", marginBottom: 4 }}>PHASE 02 · DAIRY</div>
          <div style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500, marginBottom: 10 }}>Reintroduction log</div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 10 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setDayIdx(idx)}
                style={{
                  padding: "7px 0",
                  borderRadius: 8,
                  border: "none",
                  fontFamily: MONO,
                  fontSize: 9,
                  backgroundColor: idx === dayIdx ? "#18181b" : idx < 4 ? "#e4e4e7" : "#f4f4f5",
                  color: idx === dayIdx ? "#ffffff" : "#27272a",
                  cursor: "pointer",
                }}
              >
                {d}
              </button>
            ))}
          </div>

          <div style={{ padding: "10px 11px", borderRadius: 12, backgroundColor: "#f6f4ef", marginBottom: 8 }}>
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a" }}>DAY 0{dayIdx + 1} NOTE</div>
            <div style={{ fontSize: 11, fontWeight: 500, marginTop: 3 }}>{dayNotes[dayIdx]}</div>
          </div>

          <div style={{ fontFamily: MONO, fontSize: 8, color: "#4d7c5f" }}>● TOLERANCE SCORE: 82%</div>
        </ClayIphone>

        <ClayIphone screenTheme="light">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500 }}>Patterns</span>
            <div style={{ display: "flex", gap: 4 }}>
              {(["7D", "30D"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  style={{
                    fontFamily: MONO,
                    fontSize: 8,
                    padding: "2px 7px",
                    borderRadius: 999,
                    border: "none",
                    backgroundColor: range === r ? "#18181b" : "#f4f4f5",
                    color: range === r ? "#ffffff" : "#52525b",
                    cursor: "pointer",
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: "11px", borderRadius: 13, backgroundColor: "#f6f4ef", marginBottom: 9 }}>
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a", marginBottom: 6 }}>
              COMFORT INDEX ({range})
            </div>
            <svg width="100%" height="46" viewBox="0 0 180 46" fill="none">
              <path
                d={
                  range === "7D"
                    ? "M4 34 C 32 30, 52 22, 78 24 C 106 26, 128 12, 152 10 L 176 8"
                    : "M4 38 C 28 36, 48 16, 80 20 C 110 24, 134 14, 156 12 L 176 6"
                }
                stroke="#4d7c5f"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="176" cy={range === "7D" ? 8 : 6} r="3.5" fill="#4d7c5f" />
            </svg>
          </div>

          <div style={{ padding: "10px 11px", borderRadius: 12, backgroundColor: "#18181b", color: "#f6f4ef" }}>
            <div style={{ fontFamily: MONO, fontSize: 7.5, opacity: 0.58, marginBottom: 4 }}>AI ASSISTANT</div>
            <div style={{ fontFamily: SERIF, fontSize: 12, lineHeight: 1.45 }}>
              {range === "7D"
                ? "Late espresso after 16:00 preceded 3 of 4 mild evening logs."
                : "Fermented oats + 2.2L hydration consistently marked your calmest weeks."}
            </div>
          </div>
        </ClayIphone>
      </div>
    </GalleryCanvas>
  );
}

/* ==========================================================================
   wegrewup — Fig 0 & Fig 1: Interactive Archive Ledger & CRT Calibration
   ========================================================================== */
function WegrewupLedgerFigure() {
  const [shelf, setShelf] = useState<"All" | "Motion" | "Shaders">("All");
  const rows = [
    { id: "01", shelf: "Motion", title: "Spring detent scrubbers", year: "2026" },
    { id: "14", shelf: "Shaders", title: "Liquid glass AGSL refraction", year: "2026" },
    { id: "27", shelf: "Motion", title: "Shared-element CRT morph", year: "2026" },
    { id: "48", shelf: "Shaders", title: "Phosphor aperture matrix", year: "2026" },
  ];
  const visible = shelf === "All" ? rows : rows.filter((r) => r.shelf === shelf);

  return (
    <GalleryCanvas>
      <div
        style={{
          width: "86%",
          maxWidth: 510,
          margin: "auto",
          borderRadius: 14,
          backgroundColor: "#ffffff",
          border: "1px solid rgba(24,24,27,0.08)",
          boxShadow: "0 18px 44px rgba(0,0,0,0.06)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "11px 16px",
            borderBottom: "1px solid rgba(24,24,27,0.07)",
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: "#71717a" }}>
            WEGREWUP · ARCHIVE INDEX
          </span>
          <div style={{ display: "flex", gap: 5 }}>
            {(["All", "Motion", "Shaders"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShelf(s)}
                style={{
                  fontFamily: MONO,
                  fontSize: 8.5,
                  padding: "3px 8px",
                  borderRadius: 999,
                  border: "none",
                  backgroundColor: shelf === s ? "#18181b" : "#f4f4f5",
                  color: shelf === s ? "#ffffff" : "#52525b",
                  cursor: "pointer",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        {visible.map((r) => (
          <div
            key={r.id}
            style={{
              display: "grid",
              gridTemplateColumns: "36px 86px 1fr 42px",
              alignItems: "baseline",
              padding: "11px 16px",
              borderBottom: "1px solid rgba(24,24,27,0.05)",
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 9.5, color: "#a1a1aa" }}>#{r.id}</span>
            <span style={{ fontFamily: MONO, fontSize: 9, textTransform: "uppercase", color: "#71717a" }}>
              {r.shelf}
            </span>
            <span style={{ fontFamily: SERIF, fontSize: 15 }}>{r.title}</span>
            <span style={{ fontFamily: MONO, fontSize: 9.5, textAlign: "right", color: "#a1a1aa" }}>{r.year}</span>
          </div>
        ))}
      </div>
    </GalleryCanvas>
  );
}

function WegrewupShaderFigure() {
  const [chroma, setChroma] = useState<"single" | "rgbSplit" | "spectrum">("rgbSplit");
  const shadow =
    chroma === "rgbSplit"
      ? "-2px 0 rgba(255,68,88,0.75), 2px 0 rgba(64,165,255,0.75)"
      : chroma === "spectrum"
        ? "-2px 0 rgba(52,211,153,0.7), 2px 0 rgba(168,85,247,0.7)"
        : "0 0 12px rgba(52,211,153,0.45)";

  return (
    <GalleryCanvas>
      <div style={{ width: "86%", maxWidth: 490, margin: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            padding: "22px 24px",
            borderRadius: 16,
            backgroundColor: "#0c0c0e",
            boxShadow: "0 18px 46px rgba(0,0,0,0.14)",
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 4px)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.1em", color: "rgba(255,255,255,0.45)" }}>
              WEBGL2 PHOSPHOR APERTURE
            </span>
            <div style={{ display: "flex", gap: 5 }}>
              {(["single", "rgbSplit", "spectrum"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setChroma(mode)}
                  style={{
                    fontFamily: MONO,
                    fontSize: 8,
                    padding: "3px 8px",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.16)",
                    backgroundColor: chroma === mode ? "#f4f4f5" : "transparent",
                    color: chroma === mode ? "#0c0c0e" : "rgba(255,255,255,0.7)",
                    cursor: "pointer",
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textAlign: "center",
              padding: "16px 0",
              color: "#f4f4f6",
              textShadow: shadow,
              transition: "text-shadow 180ms ease",
            }}
          >
            WEGREWUP
          </div>
        </div>
      </div>
    </GalleryCanvas>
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
