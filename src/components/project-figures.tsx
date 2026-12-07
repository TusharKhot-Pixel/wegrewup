import { useEffect, useState, type CSSProperties } from "react";

type ProjectFigureProps = {
  slug: string;
  index: number;
};

/** Helper hook that steps through a 3-stage animated UI demo and replays on demand */
function useDemoSequence(stepCount = 3, intervalMs = 1550) {
  const [step, setStep] = useState(0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    setStep(0);
    const timers: number[] = [];
    for (let i = 1; i < stepCount; i++) {
      timers.push(window.setTimeout(() => setStep(i), i * intervalMs));
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [runId, stepCount, intervalMs]);

  const replay = () => setRunId((r) => r + 1);
  return { step, setStep, replay };
}

/** Portrait 338/451 animated demo card with bottom-right circular replay button */
function DemoCard({
  onReplay,
  bg = "#101012",
  children,
}: {
  onReplay: () => void;
  bg?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="demo-card"
      style={{
        backgroundColor: bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        fontFamily: SANS,
        userSelect: "none",
      }}
    >
      {children}
      <button
        type="button"
        className="demo-replay-btn"
        onClick={onReplay}
        aria-label="Replay demo animation"
        title="Replay demo"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      </button>
    </div>
  );
}

const MONO = '"IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace';
const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';
const SANS = '"Satoshi", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

/** Pure gallery-white canvas matching minimal editorial case-study plates */
function GalleryCanvas({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="gallery-canvas-plate"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "var(--ab-figure-bg, #f9f9fa)",
        color: "var(--ab-ink, #18181b)",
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
      className="figure-leader-callout"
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
          className="figure-leader-label"
          style={{
            fontFamily: MONO,
            fontSize: 9.5,
            fontWeight: 500,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: "var(--ab-muted, #52525b)",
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

      <div className="clay-phone-pair" style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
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
   DOTe — Fig 1: 2-Up Animated Demo Cards (Vault Unlock + Storage Cleanup)
   ========================================================================== */
function DoteVaultFigure() {
  const vault = useDemoSequence(3, 1450);
  const cleanup = useDemoSequence(3, 1550);

  return (
    <div className="demo-pair-grid">
      {/* Left Demo: Biometric Vault Unlock Flow */}
      <DemoCard bg="#f6f6f7" onReplay={vault.replay}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "#71717a",
            textTransform: "uppercase",
          }}
        >
          {vault.step === 0 ? "01 · LOCKED" : vault.step === 1 ? "02 · BIOMETRIC CHECK" : "03 · UNLOCKED"}
        </div>
        <ClayIphone screenTheme="dark" style={{ width: 224, minHeight: 344, marginBottom: -20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: "rgba(255,255,255,0.58)" }}>
              PRIVATE VAULT
            </span>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                backgroundColor: vault.step === 2 ? "#34d399" : vault.step === 1 ? "#f59e0b" : "#d71921",
                transition: "background-color 260ms ease",
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => vault.setStep((s) => (s + 1) % 3)}
            style={{
              width: "100%",
              padding: "13px 10px",
              borderRadius: 14,
              backgroundColor: vault.step === 1 ? "#1f1d18" : "#161619",
              border:
                vault.step === 2
                  ? "1px solid rgba(52,211,153,0.4)"
                  : vault.step === 1
                    ? "1px solid rgba(245,158,11,0.45)"
                    : "1px solid rgba(255,255,255,0.1)",
              color: "#f4f4f5",
              textAlign: "center",
              marginBottom: 9,
              cursor: "pointer",
              transition: "all 280ms ease",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 15, marginBottom: 4 }}>
              {vault.step === 0 ? "⌘" : vault.step === 1 ? "◎" : "✓"}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600 }}>
              {vault.step === 0
                ? "18 items locked"
                : vault.step === 1
                  ? "Verifying fingerprint…"
                  : "Vault unlocked"}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.48)", marginTop: 3 }}>
              ON-DEVICE AES-256
            </div>
          </button>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {(vault.step < 2
              ? [
                  { name: "App Lock", val: "Enabled" },
                  { name: "Recycle Bin", val: "30-day hold" },
                  { name: "Private Docs", val: "••••••" },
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
                  padding: "7px 9px",
                  borderRadius: 9,
                  backgroundColor: "#141417",
                  border: "1px solid rgba(255,255,255,0.06)",
                  fontSize: 9.5,
                  transition: "all 240ms ease",
                }}
              >
                <span>{row.name}</span>
                <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.52)" }}>{row.val}</span>
              </div>
            ))}
          </div>
        </ClayIphone>
      </DemoCard>

      {/* Right Demo: Storage Cleanup Animation */}
      <DemoCard bg="#f6f6f7" onReplay={cleanup.replay}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "#71717a",
            textTransform: "uppercase",
          }}
        >
          {cleanup.step === 0 ? "01 · SCANNING" : cleanup.step === 1 ? "02 · 1.4 GB FOUND" : "03 · RECLAIMED"}
        </div>
        <ClayIphone screenTheme="dark" style={{ width: 224, minHeight: 344, marginBottom: -20 }}>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "rgba(255,255,255,0.55)", marginBottom: 9 }}>
            STORAGE CLEANUP
          </div>

          <div
            style={{
              padding: "11px",
              borderRadius: 13,
              backgroundColor: "#161619",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 9,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>
                {cleanup.step === 2 ? "47.3 GB" : "45.9 GB"}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 7.5, color: cleanup.step === 2 ? "#34d399" : "rgba(255,255,255,0.48)" }}>
                {cleanup.step === 2 ? "+1.4 GB FREE" : "FREE"}
              </span>
            </div>
            <div style={{ height: 5, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  width: cleanup.step === 2 ? "59%" : cleanup.step === 1 ? "64%" : "67%",
                  height: "100%",
                  backgroundColor: cleanup.step === 2 ? "#34d399" : "#f4f4f5",
                  transition: "width 450ms cubic-bezier(0.22,1,0.36,1), background-color 260ms ease",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 9 }}>
            {[
              { k: "Duplicate photos", v: cleanup.step === 2 ? "0 MB" : cleanup.step === 0 ? "…" : "920 MB" },
              { k: "Residual cache", v: cleanup.step === 2 ? "0 MB" : cleanup.step === 0 ? "…" : "480 MB" },
              { k: "Room cold start", v: "< 180 ms" },
            ].map((item) => (
              <div
                key={item.k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "7px 9px",
                  borderRadius: 9,
                  backgroundColor: "#141417",
                  fontSize: 9.5,
                }}
              >
                <span>{item.k}</span>
                <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.52)" }}>{item.v}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => cleanup.setStep((s) => (s + 1) % 3)}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 10,
              border: "none",
              backgroundColor: cleanup.step === 2 ? "#1e2e26" : "#f4f4f5",
              color: cleanup.step === 2 ? "#34d399" : "#0d0d0f",
              fontFamily: MONO,
              fontSize: 8.5,
              fontWeight: 600,
              letterSpacing: "0.06em",
              cursor: "pointer",
              transition: "all 240ms ease",
            }}
          >
            {cleanup.step === 0 ? "SCANNING STORAGE…" : cleanup.step === 1 ? "CLEAN 1.4 GB" : "✓ CLEANED"}
          </button>
        </ClayIphone>
      </DemoCard>
    </div>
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

      <div className="clay-phone-pair" style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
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
   NTO — Fig 1: 2-Up Animated Demo Cards (Cloud Queue + Chromecast / Context)
   ========================================================================== */
function NtoLibraryFigure() {
  const queueDemo = useDemoSequence(3, 1500);
  const castDemo = useDemoSequence(3, 1600);

  const sources = ["LOCAL", "DRIVE", "TELEGRAM"];
  const tracks = [
    { title: "Morning Tape", src: "LOCAL · FLAC", dur: "4:12" },
    { title: "Monsoon Study", src: "DRIVE · 24-BIT", dur: "3:48" },
    { title: "Live Demo #09", src: "TELEGRAM · OPUS", dur: "5:04" },
  ];

  const metaTabs = [
    { name: "Last.fm", sub: "42.8K LISTENERS", body: "Scrobbling active. Similar artists and tag cloud synced locally." },
    { name: "Deezer", sub: "HI-RES ART · 1400PX", body: "Lossless album artwork and track credits cached via Room." },
    { name: "Wikipedia", sub: "LINER NOTES", body: "Clean editorial artist biography and discography without ads." },
  ];

  return (
    <div className="demo-pair-grid">
      {/* Left Demo: Unified Local + Cloud Queue */}
      <DemoCard bg="#f6f6f7" onReplay={queueDemo.replay}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "#71717a",
            textTransform: "uppercase",
          }}
        >
          SOURCE · {sources[queueDemo.step]}
        </div>
        <ClayIphone screenTheme="dark" style={{ width: 224, minHeight: 344, marginBottom: -20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 9 }}>
            <span style={{ fontFamily: MONO, fontSize: 8.5, color: "rgba(255,255,255,0.58)" }}>UNIFIED QUEUE</span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 7.5,
                padding: "2px 6px",
                borderRadius: 999,
                backgroundColor: "rgba(215,25,33,0.22)",
                color: "#ff7b80",
              }}
            >
              ● CASTING
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {tracks.map((t, i) => {
              const active = i === queueDemo.step;
              return (
                <button
                  key={t.title}
                  type="button"
                  onClick={() => queueDemo.setStep(i)}
                  style={{
                    textAlign: "left",
                    padding: "9px 10px",
                    borderRadius: 11,
                    backgroundColor: active ? "#222227" : "#141417",
                    border: active ? "1px solid rgba(255,255,255,0.24)" : "1px solid rgba(255,255,255,0.06)",
                    color: "#f4f4f5",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    transform: active ? "scale(1.02)" : "scale(1)",
                    transition: "all 240ms ease",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 600 }}>{t.title}</div>
                    <div style={{ fontFamily: MONO, fontSize: 7.5, color: "rgba(255,255,255,0.48)", marginTop: 2 }}>
                      {t.src}
                    </div>
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 8, color: active ? "#ff7b80" : "rgba(255,255,255,0.45)" }}>
                    {active ? "▶" : t.dur}
                  </span>
                </button>
              );
            })}
          </div>
        </ClayIphone>
      </DemoCard>

      {/* Right Demo: Artist Context Morph */}
      <DemoCard bg="#f6f6f7" onReplay={castDemo.replay}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "#71717a",
            textTransform: "uppercase",
          }}
        >
          CONTEXT · {metaTabs[castDemo.step].name}
        </div>
        <ClayIphone screenTheme="light" style={{ width: 224, minHeight: 344, marginBottom: -20 }}>
          <div style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500, marginBottom: 9 }}>wegrewup sessions</div>
          <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
            {metaTabs.map((tab, i) => (
              <button
                key={tab.name}
                type="button"
                onClick={() => castDemo.setStep(i)}
                style={{
                  fontFamily: MONO,
                  fontSize: 7.5,
                  padding: "3px 7px",
                  borderRadius: 999,
                  border: "1px solid rgba(0,0,0,0.08)",
                  backgroundColor: castDemo.step === i ? "#18181b" : "#f4f4f5",
                  color: castDemo.step === i ? "#ffffff" : "#52525b",
                  cursor: "pointer",
                  transition: "all 200ms ease",
                }}
              >
                {tab.name}
              </button>
            ))}
          </div>
          <div
            style={{
              padding: "11px",
              borderRadius: 12,
              backgroundColor: "#f7f7f8",
              border: "1px solid rgba(0,0,0,0.06)",
              marginBottom: 10,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a", marginBottom: 5 }}>
              {metaTabs[castDemo.step].sub}
            </div>
            <p style={{ margin: 0, fontSize: 10, lineHeight: 1.5, color: "#27272a" }}>
              {metaTabs[castDemo.step].body}
            </p>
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
              fontSize: 7.5,
            }}
          >
            <span>CHROMECAST</span>
            <span>LIVING ROOM</span>
          </div>
        </ClayIphone>
      </DemoCard>
    </div>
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

      <div className="clay-phone-pair" style={{ display: "flex", gap: 30, alignItems: "flex-end", padding: "0 18px" }}>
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
   GUTe — Fig 1: 2-Up Animated Demo Cards (Reintroduction + AI Pattern Insights)
   ========================================================================== */
function GuteProtocolFigure() {
  const protoDemo = useDemoSequence(3, 1500);
  const aiDemo = useDemoSequence(3, 1600);

  const dayMap = [1, 2, 3];
  const dayLabels = ["DAY 02 · KEFIR", "DAY 03 · YOGURT", "DAY 04 · SUMMARY"];
  const dayBodies = ["Kefir 120ml · Calm digestion", "Fermented yogurt · No symptoms", "Tolerance confirmed · 86%"];

  return (
    <div className="demo-pair-grid">
      <DemoCard bg="#f6f5f2" onReplay={protoDemo.replay}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "#71717a",
          }}
        >
          {dayLabels[protoDemo.step]}
        </div>
        <ClayIphone screenTheme="light" style={{ width: 224, minHeight: 344, marginBottom: -20 }}>
          <div style={{ fontFamily: MONO, fontSize: 8, color: "#71717a", marginBottom: 3 }}>PHASE 02 · DAIRY</div>
          <div style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500, marginBottom: 10 }}>Reintroduction log</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 10 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => protoDemo.setStep(idx % 3)}
                style={{
                  padding: "6px 0",
                  borderRadius: 7,
                  border: "none",
                  fontFamily: MONO,
                  fontSize: 8.5,
                  backgroundColor: idx === dayMap[protoDemo.step] ? "#18181b" : idx < dayMap[protoDemo.step] ? "#d4d4d8" : "#f4f4f5",
                  color: idx === dayMap[protoDemo.step] ? "#ffffff" : "#27272a",
                  cursor: "pointer",
                  transition: "all 220ms ease",
                }}
              >
                {d}
              </button>
            ))}
          </div>
          <div style={{ padding: "10px", borderRadius: 11, backgroundColor: "#f6f4ef", marginBottom: 8 }}>
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a" }}>CHECK-IN</div>
            <div style={{ fontSize: 10.5, fontWeight: 500, marginTop: 3 }}>{dayBodies[protoDemo.step]}</div>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 8, color: "#4d7c5f" }}>● PROTOCOL ON TRACK</div>
        </ClayIphone>
      </DemoCard>

      <DemoCard bg="#f6f5f2" onReplay={aiDemo.replay}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 18,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.08em",
            color: "#71717a",
          }}
        >
          {aiDemo.step === 0 ? "SCANNING LOGS" : aiDemo.step === 1 ? "TREND DETECTED" : "AI INSIGHT READY"}
        </div>
        <ClayIphone screenTheme="light" style={{ width: 224, minHeight: 344, marginBottom: -20 }}>
          <div style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 500, marginBottom: 10 }}>Patterns</div>
          <div style={{ padding: "10px", borderRadius: 12, backgroundColor: "#f6f4ef", marginBottom: 9 }}>
            <div style={{ fontFamily: MONO, fontSize: 7.5, color: "#71717a", marginBottom: 6 }}>7-DAY COMFORT</div>
            <svg width="100%" height="44" viewBox="0 0 180 44" fill="none">
              <path
                d="M4 34 C 32 30, 52 22, 78 24 C 106 26, 128 12, 152 10 L 176 8"
                stroke="#4d7c5f"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray="220"
                strokeDashoffset={aiDemo.step === 0 ? 180 : aiDemo.step === 1 ? 60 : 0}
                style={{ transition: "stroke-dashoffset 600ms ease" }}
              />
            </svg>
          </div>
          <div
            style={{
              padding: "10px 11px",
              borderRadius: 12,
              backgroundColor: "#18181b",
              color: "#f6f4ef",
              opacity: aiDemo.step === 0 ? 0.55 : 1,
              transform: aiDemo.step === 2 ? "translateY(0)" : "translateY(3px)",
              transition: "all 300ms ease",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 7.5, opacity: 0.58, marginBottom: 4 }}>AI ASSISTANT</div>
            <div style={{ fontFamily: SERIF, fontSize: 11.5, lineHeight: 1.45 }}>
              {aiDemo.step === 2
                ? "Late espresso after 16:00 preceded 3 of 4 mild evening logs."
                : "Correlating meals, hydration, and body map pins…"}
            </div>
          </div>
        </ClayIphone>
      </DemoCard>
    </div>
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
  const chromaDemo = useDemoSequence(3, 1400);
  const springDemo = useDemoSequence(3, 1400);
  const modes = ["single", "rgbSplit", "spectrum"] as const;
  const mode = modes[chromaDemo.step];
  const shadow =
    mode === "rgbSplit"
      ? "-2px 0 rgba(255,68,88,0.78), 2px 0 rgba(64,165,255,0.78)"
      : mode === "spectrum"
        ? "-2px 0 rgba(52,211,153,0.75), 2px 0 rgba(168,85,247,0.75)"
        : "0 0 12px rgba(52,211,153,0.45)";

  return (
    <div className="demo-pair-grid">
      <DemoCard bg="#0c0c0e" onReplay={chromaDemo.replay}>
        <div
          style={{
            margin: "auto",
            padding: "0 20px",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.1em", color: "rgba(255,255,255,0.45)", marginBottom: 14 }}>
            CHROMA · {mode.toUpperCase()}
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: "#f4f4f6",
              textShadow: shadow,
              transition: "text-shadow 240ms ease",
            }}
          >
            WEGREWUP
          </div>
        </div>
      </DemoCard>

      <DemoCard bg="#f6f6f7" onReplay={springDemo.replay}>
        <div style={{ margin: "auto", width: "80%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: "#71717a" }}>
            SPRING DETENT · STEP 0{springDemo.step + 1}
          </div>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                backgroundColor: springDemo.step === i ? "#18181b" : "#ffffff",
                color: springDemo.step === i ? "#ffffff" : "#18181b",
                border: "1px solid rgba(0,0,0,0.08)",
                fontFamily: MONO,
                fontSize: 9,
                transform: springDemo.step === i ? "translateX(6px)" : "translateX(0)",
                transition: "all 280ms cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              {i === 0 ? "01 · CRT SCANLINE" : i === 1 ? "02 · SHARED MORPH" : "03 · MICRO-CLICK"}
            </div>
          ))}
        </div>
      </DemoCard>
    </div>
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
