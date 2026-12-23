import { useEffect, useState } from "react";
import { ABOUT } from "../content/about";
import { getVisitorTimeParts, useVisitorLocation } from "../utils/visitor-clock";

interface StudioFooterProps {
  onNavigate: (
    target:
      | "home"
      | "work"
      | "about"
      | "writing"
      | "playground"
      | "contact"
      | "privacy"
      | "terms"
      | "refunds",
  ) => void;
}

/** Crisp 16×16 dot-matrix SVG icons built from tiny circular dot primitives */
function DotIcon({ kind }: { kind: "question" | "mail" | "pin" | "heart" | "coffee" | "check" }) {
  const dots: Record<typeof kind, Array<[number, number]>> = {
    question: [
      [6, 3], [8, 3], [10, 3],
      [4, 5], [12, 5],
      [12, 7],
      [10, 9],
      [8, 10],
      [8, 13],
    ],
    mail: [
      [2, 4], [4, 4], [6, 4], [8, 4], [10, 4], [12, 4], [14, 4],
      [2, 6], [4, 6], [12, 6], [14, 6],
      [2, 8], [6, 8], [10, 8], [14, 8],
      [2, 10], [8, 9], [14, 10],
      [2, 12], [4, 12], [6, 12], [8, 12], [10, 12], [12, 12], [14, 12],
    ],
    pin: [
      [6, 2], [8, 2], [10, 2],
      [4, 4], [12, 4],
      [4, 6], [8, 6], [12, 6],
      [4, 8], [12, 8],
      [6, 10], [10, 10],
      [8, 12],
      [8, 14],
    ],
    heart: [
      [4, 4], [6, 4], [10, 4], [12, 4],
      [2, 6], [8, 6], [14, 6],
      [2, 8], [14, 8],
      [4, 10], [12, 10],
      [6, 12], [10, 12],
      [8, 14],
    ],
    coffee: [
      [5, 2], [9, 2],
      [3, 5], [5, 5], [7, 5], [9, 5], [11, 5],
      [3, 7], [11, 7], [13, 7],
      [3, 9], [11, 9], [13, 9],
      [4, 11], [10, 11],
      [5, 13], [7, 13], [9, 13],
    ],
    check: [
      [13, 4],
      [11, 6],
      [9, 8],
      [7, 10],
      [3, 8],
      [5, 10],
    ],
  };

  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      {dots[kind].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="1.05" />
      ))}
    </svg>
  );
}

export function StudioFooter({ onNavigate }: StudioFooterProps) {
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState(() =>
    typeof window !== "undefined" ? getVisitorTimeParts() : { h: "00", m: "00", tz: "" },
  );
  const location = useVisitorLocation();

  useEffect(() => {
    const id = window.setInterval(() => setTime(getVisitorTimeParts()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const clockLabel = `${time.h}:${time.m}${time.tz ? ` ${time.tz}` : ""} · ${location.toUpperCase()}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  return (
    <footer className="studio-footer">
      <div className="about-shell">
        <div className="footer-utility-wrap">
          <div className="footer-tile-grid">
            <button
              type="button"
              className="footer-tile"
              onClick={() => onNavigate("contact")}
              data-cursor="Support"
            >
              <span>SUPPORT</span>
              <DotIcon kind="question" />
            </button>

            <a
              href={ABOUT.support.buyMeCoffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-tile"
              data-cursor="Coffee"
            >
              <span>BUY ME A COFFEE</span>
              <DotIcon kind="coffee" />
            </a>

            <a
              href={ABOUT.support.githubSponsorsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-tile"
              data-cursor="Sponsor"
            >
              <span>SPONSOR</span>
              <DotIcon kind="heart" />
            </a>

            <button
              type="button"
              className="footer-tile"
              onClick={copyEmail}
              data-cursor="Copy"
            >
              <span>{copied ? "COPIED EMAIL" : `EMAIL : ${ABOUT.email.toUpperCase()}`}</span>
              <DotIcon kind={copied ? "check" : "mail"} />
            </button>

            <button
              type="button"
              className="footer-tile"
              onClick={() => onNavigate("about")}
              data-cursor="About"
            >
              <span>STUDIO : INDIA</span>
              <DotIcon kind="pin" />
            </button>

            <button
              type="button"
              className="footer-tile"
              onClick={() => onNavigate("privacy")}
              data-cursor="Privacy"
            >
              <span>PRIVACY &amp; TERMS</span>
              <DotIcon kind="check" />
            </button>
          </div>

          <div className="footer-meta-bar">
            <span className="studio-footer-copy">© 2026 WEGREWUP</span>
            <div className="footer-meta-links">
              <a
                href="#/terms"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("terms");
                }}
              >
                TERMS
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="#/refunds"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("refunds");
                }}
              >
                REFUNDS
              </a>
              <span aria-hidden="true">·</span>
              <span className="studio-footer-clock">{clockLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
