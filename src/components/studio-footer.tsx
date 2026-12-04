import { useEffect, useState } from "react";
import { ABOUT } from "../content/about";
import { BrandIcon } from "./brand-icon";

interface StudioFooterProps {
  onNavigate: (
    target: "home" | "work" | "about" | "writing" | "playground" | "contact" | "privacy" | "terms",
  ) => void;
}

function getMumbaiTime(): string {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: ABOUT.cityTimeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());
    const h = parts.find((p) => p.type === "hour")?.value ?? "00";
    const m = parts.find((p) => p.type === "minute")?.value ?? "00";
    return `${h}:${m} IST · ${ABOUT.city.toUpperCase()}`;
  } catch {
    return ABOUT.city.toUpperCase();
  }
}

export function StudioFooter({ onNavigate }: StudioFooterProps) {
  const [copied, setCopied] = useState(false);
  const [clockLabel, setClockLabel] = useState<string>(() =>
    typeof window !== "undefined" ? getMumbaiTime() : ABOUT.city.toUpperCase(),
  );

  useEffect(() => {
    const id = window.setInterval(() => setClockLabel(getMumbaiTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  const links: Array<{
    num: string;
    label: string;
    target: "home" | "work" | "about" | "writing" | "playground" | "contact";
    href: string;
  }> = [
    { num: "01", label: "Home", target: "home", href: "#/" },
    { num: "02", label: "Work", target: "work", href: "#/work" },
    { num: "03", label: "About", target: "about", href: "#/about" },
    { num: "04", label: "Writing", target: "writing", href: "#/writing" },
    { num: "05", label: "Playground", target: "playground", href: "#/playground" },
    { num: "06", label: "Contact", target: "contact", href: "#/contact" },
  ];

  return (
    <footer className="studio-footer">
      <div className="about-shell">
        <div className="studio-footer-frame">
          <div className="studio-footer-grid">
            {/* Column 1: Identity & direct contact */}
            <div className="studio-footer-cell studio-footer-identity">
              <div className="studio-footer-head">
                <BrandIcon size={20} />
                <span className="studio-footer-wordmark">wegrewup.</span>
              </div>
              <p className="studio-footer-tagline">
                Software you don’t <span className="font-serif-italic">outgrow</span>.
              </p>
              <div className="studio-footer-actions">
                <button
                  type="button"
                  className="studio-footer-email-btn"
                  onClick={copyEmail}
                  data-cursor="Copy"
                >
                  <span>{copied ? "Copied email" : ABOUT.email}</span>
                </button>
                <button
                  type="button"
                  className="studio-footer-brief-btn"
                  onClick={() => onNavigate("contact")}
                  data-cursor="Contact"
                >
                  Start a brief ↗
                </button>
              </div>
            </div>

            {/* Column 2: 2x3 numbered directory */}
            <div className="studio-footer-cell">
              <p className="contact-label">Index</p>
              <ul className="studio-footer-index-grid">
                {links.map((item) => (
                  <li key={item.target}>
                    <a
                      href={item.href}
                      className="studio-footer-index-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.target);
                      }}
                    >
                      <span className="studio-footer-idx">{item.num}</span>
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Status, channels & legal */}
            <div className="studio-footer-cell studio-footer-meta-cell">
              <div>
                <p className="contact-label">Availability</p>
                <p className="studio-footer-status">
                  <span className="studio-footer-dot" aria-hidden="true" />
                  <span>{ABOUT.status}</span>
                </p>
              </div>

              <div className="studio-footer-subrow">
                <div>
                  <p className="contact-label">Channels</p>
                  <div className="studio-footer-inline-links">
                    {ABOUT.socials.map((s) => (
                      <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                        {s.label} ↗
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="contact-label">Legal</p>
                  <div className="studio-footer-inline-links">
                    <a
                      href="#/privacy"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate("privacy");
                      }}
                    >
                      Privacy
                    </a>
                    <a
                      href="#/terms"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate("terms");
                      }}
                    >
                      Terms
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="studio-footer-bar">
            <span className="studio-footer-copy">© 2026 WEGREWUP</span>
            <span className="studio-footer-clock">{clockLabel}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
