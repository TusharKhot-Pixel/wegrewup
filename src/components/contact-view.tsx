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
        lede="A few sentences is enough. Pick what you have in mind below and send it straight to our inbox — if it's a fit, we reply within two working days."
      />

      <div className="page-body">
        <form className="contact-composer" onSubmit={handleSubmit}>
          <div className="contact-composer-block">
            <p className="contact-label">What is this about?</p>
            <div className="contact-pill-row" role="radiogroup" aria-label="Inquiry topic">
              {INQUIRY_TOPICS.map((item) => {
                const active = topic === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`contact-pill${active ? " is-active" : ""}`}
                    onClick={() => setTopic(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="contact-composer-block">
            <p className="contact-label">Engagement scope</p>
            <div className="contact-pill-row" role="radiogroup" aria-label="Engagement scope">
              {INQUIRY_SCOPES.map((item) => {
                const active = scope === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`contact-pill${active ? " is-active" : ""}`}
                    onClick={() => setScope(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="contact-fields-row">
            <label className="contact-field">
              <span className="contact-label">Name</span>
              <input
                type="text"
                className="contact-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </label>

            <label className="contact-field">
              <span className="contact-label">Email</span>
              <input
                type="email"
                className="contact-input"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </label>
          </div>

          <label className="contact-field">
            <span className="contact-label">Project brief or message</span>
            <textarea
              className="contact-input contact-textarea"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Platform (iOS / Android / Web), current stage, target launch window..."
            />
          </label>

          <div className="contact-composer-actions">
            <button type="submit" className="contact-submit" data-cursor="Email">
              Open inquiry in email app ↗
            </button>
            <button
              type="button"
              className="contact-copy"
              style={{ marginTop: 0 }}
              onClick={copyBrief}
              data-cursor="Copy"
            >
              {briefCopied ? "Brief copied" : "Copy brief"}
            </button>
            <span className="contact-composer-hint">
              Opens your default mail app pre-addressed to {ABOUT.email}
            </span>
          </div>
        </form>

        <div className="contact-grid">
          <div className="contact-card">
            <p className="contact-label">Email</p>
            <p className="contact-value">{ABOUT.email}</p>
            <p className="contact-note">Best for detailed product briefs and decks.</p>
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
              Working across time zones. The clock at the bottom is studio local time.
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
