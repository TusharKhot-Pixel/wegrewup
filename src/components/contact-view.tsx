import { useState } from "react";
import { ABOUT } from "../content/about";
import { PageHead } from "./page-head";

export function ContactView() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  return (
    <div className="about-shell page-shell">
      <PageHead
        eyebrow="Contact"
        title="Tell me what you're building."
        lede="A few sentences is enough. If it's a fit I'll reply within two working days with questions and an honest read on whether I'm the right person."
      />

      <div className="page-body">
        <div className="contact-grid">
          <div className="contact-card">
            <p className="contact-label">Email</p>
            <p className="contact-value">{ABOUT.email}</p>
            <p className="contact-note">Best for anything longer than a paragraph.</p>
            <button type="button" className="contact-copy" onClick={copy} data-cursor="Copy">
              {copied ? "Copied" : "Copy address"}
            </button>
          </div>

          <div className="contact-card">
            <p className="contact-label">Availability</p>
            <p className="contact-value">{ABOUT.status}</p>
            <p className="contact-note">
              Typical engagements run four to twelve weeks, solo or embedded.
            </p>
          </div>

          <div className="contact-card">
            <p className="contact-label">Based in</p>
            <p className="contact-value">{ABOUT.location}</p>
            <p className="contact-note">
              Working across time zones. The clock at the bottom is my local time.
            </p>
          </div>

          <div className="contact-card">
            <p className="contact-label">Elsewhere</p>
            <p className="contact-value">
              <a
                className="contact-link"
                href="https://x.com/tusharkhot"
                target="_blank"
                rel="noreferrer"
              >
                Twitter
              </a>{" "}
              /{" "}
              <a
                className="contact-link"
                href="https://www.linkedin.com/in/tusharkhot/"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            </p>
            <p className="contact-note">Short messages welcome on both.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
