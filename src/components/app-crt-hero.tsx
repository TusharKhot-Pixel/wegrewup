import { BrandIcon } from "./brand-icon";

interface AppCrtHeroProps {
  slug: string;
  label?: string;
}

export function AppCrtHero({ slug, label }: AppCrtHeroProps) {
  const normalized = slug.toLowerCase();
  const themeClass =
    normalized === "dote"
      ? "is-dote"
      : normalized === "nto"
        ? "is-nto"
        : normalized === "gute"
          ? "is-gute"
          : "is-wegrewup";

  return (
    <div
      className={`app-crt-shell ${themeClass}`}
      role="img"
      aria-label={label ? `${label} CRT display` : "App CRT display"}
    >
      <div className="app-crt-bezel">
        <div className="app-crt-gasket">
          <div className="app-crt-glass">
            {normalized === "dote" ? (
              <div className="crt-scene crt-scene-dote">
                <div className="crt-scene-bar">
                  <span>DOTE // STORAGE</span>
                  <span>82.4 / 128 GB</span>
                </div>
                <div className="crt-dote-body">
                  <div className="crt-dote-ring-wrap">
                    <svg viewBox="0 0 120 120" className="crt-dote-ring" aria-hidden="true">
                      <circle cx="60" cy="60" r="46" stroke="rgba(16, 185, 129, 0.16)" strokeWidth="6" fill="none" />
                      <circle
                        cx="60"
                        cy="60"
                        r="46"
                        stroke="#22c58b"
                        strokeWidth="6"
                        strokeDasharray="190 290"
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                        fill="none"
                      />
                    </svg>
                    <div className="crt-dote-ring-readout">
                      <strong>64%</strong>
                      <span>USED</span>
                    </div>
                  </div>
                  <div className="crt-dote-rows">
                    <div className="crt-dote-row is-active">
                      <span>Internal Storage</span>
                      <span>45.6 GB</span>
                    </div>
                    <div className="crt-dote-row">
                      <span>Studio NAS · SMB</span>
                      <span>MOUNTED</span>
                    </div>
                    <div className="crt-dote-row">
                      <span>Google Drive</span>
                      <span>SYNCED</span>
                    </div>
                    <div className="crt-dote-row">
                      <span>Private Vault</span>
                      <span>AES-256</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : normalized === "nto" ? (
              <div className="crt-scene crt-scene-nto">
                <div className="crt-scene-bar">
                  <span>NTO V2 // PLAYER</span>
                  <span>FLAC 24-BIT · 96KHZ</span>
                </div>
                <div className="crt-nto-body">
                  <div className="crt-nto-sleeve">
                    <div className="crt-nto-art">
                      <span className="crt-nto-flower" />
                    </div>
                    <div className="crt-nto-track">
                      <strong>Midnight Static</strong>
                      <span>Hiroshi Yoshimura · 1986</span>
                    </div>
                  </div>
                  <div className="crt-nto-eq-panel">
                    <div className="crt-nto-bars" aria-hidden="true">
                      {[42, 68, 54, 86, 64, 92, 58, 76, 48, 62].map((pct, i) => (
                        <span key={i} className="crt-nto-bar">
                          <i
                            style={{
                              height: `${pct}%`,
                              animationDelay: `${i * 110}ms`,
                            }}
                          />
                        </span>
                      ))}
                    </div>
                    <div className="crt-nto-progress">
                      <span>02:14</span>
                      <div className="crt-nto-scrubber">
                        <i />
                      </div>
                      <span>04:38</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : normalized === "gute" ? (
              <div className="crt-scene crt-scene-gute">
                <div className="crt-scene-bar">
                  <span>GUTE // RHYTHM</span>
                  <span>VITALITY 85 / 100</span>
                </div>
                <div className="crt-gute-body">
                  <div className="crt-gute-map">
                    <svg viewBox="0 0 110 130" width="84" height="98" fill="none" aria-hidden="true">
                      <path
                        d="M55 18c15 0 26 9 29 24l4 32c1 10-5 20-14 25-8 5-19 5-19 5s-11 0-19-5c-9-5-15-15-14-25l4-32c3-15 14-24 29-24Z"
                        stroke="rgba(246, 232, 218, 0.28)"
                        strokeWidth="2"
                      />
                      <circle cx="55" cy="64" r="14" stroke="rgba(232, 132, 90, 0.42)" strokeWidth="1.5" />
                      <circle cx="55" cy="64" r="6" fill="#e8845a" />
                    </svg>
                    <span>MID ABDOMEN · CALM</span>
                  </div>
                  <div className="crt-gute-diary">
                    <div className="crt-gute-entry is-active">
                      <span>08:15</span>
                      <strong>Oats, chia & berries</strong>
                    </div>
                    <div className="crt-gute-entry">
                      <span>13:05</span>
                      <strong>Warm broth & greens</strong>
                    </div>
                    <div className="crt-gute-entry">
                      <span>19:40</span>
                      <strong>Ginger tea · Rested</strong>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="crt-scene crt-scene-wegrewup">
                <div className="crt-scene-bar">
                  <span>WEGREWUP // ARCHIVE</span>
                  <span>INDEX 01 — 04</span>
                </div>
                <div className="crt-wg-stage">
                  <div className="crt-wg-center">
                    <BrandIcon size={24} />
                    <strong>Software you don’t outgrow.</strong>
                    <span>Tactile interfaces · Typography · Motion</span>
                  </div>
                </div>
              </div>
            )}

            <span className="app-crt-scanlines" aria-hidden="true" />
            <span className="app-crt-reflection" aria-hidden="true" />
            <span className="app-crt-depth" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
