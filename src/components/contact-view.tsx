import { useState, type FormEvent } from "react";
import { ABOUT } from "../content/about";
import { PageHead } from "./page-head";

const INQUIRY_TOPICS = [
  "Mobile App",
  "Web Product",
  "AI Feature",
  "Design System",
  "Collaboration",
  "Bug / Feedback",
] as const;

const INQUIRY_SCOPES = [
  "MVP · 4–6 wks",
  "Full Build · 8–12 wks",
  "Advisory Sprint",
  "General Note",
] as const;

export function ContactView() {
  const [copied, setCopied] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [topic, setTopic] = useState<(typeof INQUIRY_TOPICS)[number]>("Mobile App");
  const [scope, setScope] = useState<(typeof INQUIRY_SCOPES)[number]>("Full Build · 8–12 wks");
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  const buildBriefText = () =>
    [
      `Topic: ${topic}`,
      `Scope: ${scope}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      senderEmail.trim() ? `Reply email: ${senderEmail.trim()}` : null,
      "",
      message.trim() || "Hi wegrewup — I'd like to talk about building a product together.",
    ]
      .filter((line) => line !== null)
      .join("\n");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `[wegrewup] ${topic} — ${scope}`;
    const body = buildBriefText();
    window.location.href = `mailto:${ABOUT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const copyBrief = async () => {
    const text = `To: ${ABOUT.email}\nSubject: [wegrewup] ${topic} — ${scope}\n\n${buildBriefText()}`;
    try {
      await navigator.clipboard.writeText(text);
      setBriefCopied(true);
      window.setTimeout(() => setBriefCopied(false), 1800);
    } catch {
      setBriefCopied(false);
    }
  };

  return (
    <div className="about-shell page-shell">
      <PageHead
        eyebrow="Contact"
        title={
          <>
            Tell us what you’re{" "}
            <span className="font-serif-italic">building</span>.
          </>
        }
        lede="A few sentences is enough. Pick what you have in mind and send it straight to our inbox — if it's a fit, we reply within two working days."
      />

      <div className="page-body">
        <div className="contact-layout">
          <form className="contact-ledger" onSubmit={handleSubmit}>
            <div className="contact-ledger-row">
              <div className="contact-row-head">
                <span className="studio-step-pill">01</span>
                <p className="contact-label" style={{ margin: 0 }}>What is this about?</p>
              </div>
              <div className="contact-pill-row" role="radiogroup" aria-label="Inquiry topic">
                {INQUIRY_TOPICS.map((item) => {
                  const active = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`contact-chip${active ? " is-active" : ""}`}
                      onClick={() => setTopic(item)}
                    >
                      <span className="contact-chip-dot" aria-hidden="true" />
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="contact-ledger-row">
              <div className="contact-row-head">
                <span className="studio-step-pill">02</span>
                <p className="contact-label" style={{ margin: 0 }}>Engagement scope</p>
              </div>
              <div className="contact-pill-row" role="radiogroup" aria-label="Engagement scope">
                {INQUIRY_SCOPES.map((item) => {
                  const active = scope === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`contact-chip${active ? " is-active" : ""}`}
                      onClick={() => setScope(item)}
                    >
                      <span className="contact-chip-dot" aria-hidden="true" />
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="contact-ledger-split">
              <label className="contact-ledger-cell">
                <span className="contact-label">03 · Your name</span>
                <input
                  type="text"
                  className="contact-line-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                />
              </label>

              <label className="contact-ledger-cell">
                <span className="contact-label">04 · Reply email</span>
                <input
                  type="email"
                  className="contact-line-input"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="alex@company.com"
                />
              </label>
            </div>

            <label className="contact-ledger-row contact-ledger-textarea-row">
              <span className="contact-label">05 · Project notes</span>
              <textarea
                className="contact-line-input contact-line-textarea"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Platform (iOS, Android, Web), stage, target timeline, or link to what exists today..."
              />
            </label>

            <div className="contact-ledger-foot">
              <div className="contact-ledger-actions">
                <button type="submit" className="contact-submit-btn" data-cursor="Send">
                  Send via email app ↗
                </button>
                <button
                  type="button"
                  className="contact-ghost-btn"
                  onClick={copyBrief}
                  data-cursor="Copy"
                >
                  {briefCopied ? "Copied brief" : "Copy brief text"}
                </button>
              </div>
              <span className="contact-composer-hint">{ABOUT.email}</span>
            </div>
          </form>

          <aside className="contact-rail" aria-label="Direct studio details">
            <div className="contact-rail-card">
              <p className="contact-label">Direct email</p>
              <p className="contact-value">{ABOUT.email}</p>
              <p className="contact-note">Best for decks, product briefs, and longer notes.</p>
              <button type="button" className="contact-copy" onClick={copy} data-cursor="Copy">
                {copied ? "Copied" : "Copy address"}
              </button>
            </div>

            <div className="contact-rail-card">
              <p className="contact-label">Availability</p>
              <p className="contact-value">{ABOUT.status}</p>
              <p className="contact-note">
                Typical engagements run four to twelve weeks, solo or embedded.
              </p>
            </div>

            <div className="contact-rail-card">
              <p className="contact-label">Based in</p>
              <p className="contact-value">{ABOUT.location}</p>
              <p className="contact-note">
                Working across US, EU, and APAC time zones. Live studio clock at the foot.
              </p>
            </div>

            <div className="contact-rail-card">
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
          </aside>
        </div>
      </div>
    </div>
  );
}
