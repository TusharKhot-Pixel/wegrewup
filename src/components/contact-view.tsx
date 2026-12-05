import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ABOUT } from "../content/about";

type IntroTab = "call" | "write";

type DeckCard = {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  year: string;
  bg: string;
  edge: string;
  fg: string;
  accent: string;
  motif: "archive" | "fintech" | "shield" | "notes" | "reader" | "sound";
};

const DECK_CARDS: DeckCard[] = [
  {
    id: "wegrewup",
    tag: "WEGREWUP",
    title: "Software you don’t outgrow.",
    subtitle: "We build quiet, thoughtful apps and interfaces meant to age well.",
    year: "2026",
    bg: "linear-gradient(145deg, #d85732 0%, #c44422 100%)",
    edge: "#e56a44",
    fg: "#fff8f4",
    accent: "rgba(255, 248, 244, 0.22)",
    motif: "archive",
  },
  {
    id: "aspora",
    tag: "ASPORA",
    title: "Building an identity through design",
    subtitle: "Cross-border transfers, cards, and multi-platform design tokens.",
    year: "2026",
    bg: "linear-gradient(145deg, #f3a6d8 0%, #e5835f 100%)",
    edge: "#f09cd0",
    fg: "#1c1319",
    accent: "rgba(28, 19, 25, 0.14)",
    motif: "fintech",
  },
  {
    id: "cred",
    tag: "CRED",
    title: "Rewarding good financial behavior",
    subtitle: "Bill-pay, cards, and tactile micro-interactions at consumer scale.",
    year: "2025",
    bg: "linear-gradient(145deg, #1b2230 0%, #0f131b 100%)",
    edge: "#33415c",
    fg: "#f4f6fa",
    accent: "rgba(244, 246, 250, 0.16)",
    motif: "shield",
  },
  {
    id: "pocket",
    tag: "POCKET",
    title: "Designing a thought companion",
    subtitle: "Calm capture, voice transcripts, and spatial memory for daily thinking.",
    year: "2025",
    bg: "linear-gradient(145deg, #2d6f76 0%, #1d4e55 100%)",
    edge: "#418f97",
    fg: "#f2fafb",
    accent: "rgba(242, 250, 251, 0.18)",
    motif: "notes",
  },
  {
    id: "reader",
    tag: "READER",
    title: "A reading app that gets out of the way",
    subtitle: "Optical margins, quiet pagination, and zero clutter for long-form essays.",
    year: "2026",
    bg: "linear-gradient(145deg, #c6dcd2 0%, #a4c7b8 100%)",
    edge: "#8ab8a4",
    fg: "#17211d",
    accent: "rgba(23, 33, 29, 0.14)",
    motif: "reader",
  },
  {
    id: "city-noise",
    tag: "DATA",
    title: "Mapping a city’s noise, hour by hour",
    subtitle: "Acoustic telemetry turned into a readable visual atlas of urban rhythm.",
    year: "2025",
    bg: "linear-gradient(145deg, #25193a 0%, #140d21 100%)",
    edge: "#6e47b8",
    fg: "#f3eeff",
    accent: "rgba(243, 238, 255, 0.18)",
    motif: "sound",
  },
];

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

const CALL_TIMES = [
  "10:00 AM",
  "11:30 AM",
  "2:00 PM",
  "4:30 PM",
  "7:00 PM",
  "9:00 PM",
] as const;

function getUpcomingWeekdays(count: number) {
  const days: { id: string; dayName: string; dateLabel: string; full: string }[] = [];
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (days.length < count) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) {
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      const dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const full = d.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
      days.push({ id: d.toISOString().slice(0, 10), dayName, dateLabel, full });
    }
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function DeckCardVisual({ card }: { card: DeckCard }) {
  return (
    <div className="intro-deck-canvas" style={{ background: card.bg, color: card.fg }}>
      <div className="intro-deck-top">
        <span className="intro-deck-tag">{card.tag}</span>
        <span className="intro-deck-year">{card.year}</span>
      </div>

      <div className="intro-deck-middle">
        <p className="intro-deck-card-title">{card.title}</p>
        <p className="intro-deck-card-sub">{card.subtitle}</p>
      </div>

      <div className="intro-deck-preview" style={{ borderColor: card.accent }}>
        {card.motif === "sound" ? (
          <div className="intro-deck-bars" aria-hidden="true">
            {[36, 68, 92, 54, 84, 100, 72, 46, 88, 62, 40, 76].map((h, i) => (
              <span
                key={i}
                style={{
                  height: `${h}%`,
                  background: card.fg,
                  opacity: 0.45 + (i % 3) * 0.18,
                }}
              />
            ))}
          </div>
        ) : card.motif === "reader" ? (
          <div className="intro-deck-lines" aria-hidden="true">
            <span style={{ width: "62%", background: card.fg, opacity: 0.8 }} />
            <span style={{ width: "92%", background: card.fg, opacity: 0.35 }} />
            <span style={{ width: "86%", background: card.fg, opacity: 0.35 }} />
            <span style={{ width: "74%", background: card.fg, opacity: 0.35 }} />
          </div>
        ) : (
          <div className="intro-deck-wire" aria-hidden="true">
            <div className="intro-deck-wire-bar" style={{ background: card.accent }}>
              <span style={{ background: card.fg }} />
              <span style={{ background: card.fg }} />
              <span style={{ background: card.fg }} />
            </div>
            <div className="intro-deck-wire-grid">
              <div style={{ background: card.accent }} />
              <div style={{ background: card.accent }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ContactView() {
  const [activeTab, setActiveTab] = useState<IntroTab>("write");
  const [deckIndex, setDeckIndex] = useState(0);
  const [deckPaused, setDeckPaused] = useState(false);

  // Original wegrewup form state
  const [topic, setTopic] = useState<(typeof INQUIRY_TOPICS)[number]>("Mobile App");
  const [scope, setScope] = useState<(typeof INQUIRY_SCOPES)[number]>("Full Build · 8–12 wks");
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [writeError, setWriteError] = useState("");
  const [writeSent, setWriteSent] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [copied, setCopied] = useState(false);

  // Book a call state
  const upcomingDays = useMemo(() => getUpcomingWeekdays(6), []);
  const [selectedDay, setSelectedDay] = useState(() => upcomingDays[0]?.id ?? "");
  const [selectedTime, setSelectedTime] = useState<(typeof CALL_TIMES)[number]>("4:30 PM");
  const [callName, setCallName] = useState("");
  const [callEmail, setCallEmail] = useState("");
  const [callError, setCallError] = useState("");
  const [callSent, setCallSent] = useState(false);

  useEffect(() => {
    if (deckPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setDeckIndex((prev) => (prev + 1) % DECK_CARDS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [deckPaused]);

  const orderedDeck = useMemo(() => {
    return DECK_CARDS.map((_, offset) => {
      const idx = (deckIndex + offset) % DECK_CARDS.length;
      return { card: DECK_CARDS[idx], offset };
    });
  }, [deckIndex]);

  const buildBriefText = () =>
    [
      `Topic: ${topic}`,
      `Scope: ${scope}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      senderEmail.trim() ? `Reply email: ${senderEmail.trim()}` : null,
      "",
      message.trim() || "Hi wegrewup — I'd like to talk about building a product together.",
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

  const handleWriteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !senderEmail.trim()) {
      setWriteError("Please enter your name and reply email.");
      return;
    }
    setWriteError("");
    const subject = `[wegrewup] ${topic} — ${scope}`;
    const body = buildBriefText();
    window.location.href = `mailto:${ABOUT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setWriteSent(true);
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

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  const handleCallSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!callName.trim() || !callEmail.trim()) {
      setCallError("Please enter your name and reply email.");
      return;
    }
    setCallError("");
    const dayObj = upcomingDays.find((d) => d.id === selectedDay);
    const slotText = `${dayObj?.full ?? selectedDay} at ${selectedTime} IST`;
    const subject = `[wegrewup] Intro call — ${slotText}`;
    const body = [
      `Hi wegrewup,`,
      "",
      `Slot: ${slotText}`,
      `Name: ${callName.trim()}`,
      `Reply email: ${callEmail.trim()}`,
    ].join("\n");
    window.location.href = `mailto:${ABOUT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setCallSent(true);
  };

  return (
    <div className="about-shell intro-shell">
      <section className="intro-page" aria-label="Contact wegrewup">
        <div className="intro-left">
          <div className="intro-head-block">
            <h1 className="intro-title">
              Tell us what you’re <span className="font-serif-italic">building</span>.
            </h1>
            <p className="intro-lede">
              A few sentences is enough — if it’s a fit, we reply within two working days.
            </p>
          </div>

          <div
            className="intro-deck-wrap"
            onMouseEnter={() => setDeckPaused(true)}
            onMouseLeave={() => setDeckPaused(false)}
          >
            <button
              type="button"
              className="intro-deck"
              onClick={() => setDeckIndex((prev) => (prev + 1) % DECK_CARDS.length)}
              aria-label="Cycle featured project stack"
              data-cursor="Next"
            >
              {orderedDeck
                .slice(0, 6)
                .reverse()
                .map(({ card, offset }) => {
                  const depth = offset;
                  const scale = 1 - depth * 0.042;
                  const translateY = -depth * 13;
                  return (
                    <div
                      key={card.id}
                      className={`intro-deck-card${depth === 0 ? " is-front" : ""}`}
                      style={{
                        zIndex: DECK_CARDS.length - depth,
                        transform: `translateY(${translateY}px) scale(${scale})`,
                        opacity: depth > 4 ? 0.6 : 1,
                        borderTopColor: card.edge,
                      }}
                    >
                      <DeckCardVisual card={card} />
                    </div>
                  );
                })}
            </button>
          </div>

          <div className="intro-studio-details" aria-label="Direct studio details">
            <div className="intro-detail-item">
              <p className="intro-detail-label">Direct email</p>
              <div className="intro-detail-inline">
                <span className="intro-detail-value">{ABOUT.email}</span>
                <button
                  type="button"
                  className="intro-direct-copy"
                  onClick={copyAddress}
                  data-cursor="Copy"
                >
                  {copied ? "Copied" : "Copy address"}
                </button>
              </div>
              <p className="intro-detail-note">Best for decks, product briefs, and longer notes.</p>
            </div>

            <div className="intro-detail-grid">
              <div className="intro-detail-item">
                <p className="intro-detail-label">Availability</p>
                <p className="intro-detail-value">{ABOUT.status}</p>
                <p className="intro-detail-note">
                  Typical engagements run four to twelve weeks, solo or embedded.
                </p>
              </div>

              <div className="intro-detail-item">
                <p className="intro-detail-label">Based in</p>
                <p className="intro-detail-value">{ABOUT.location}</p>
                <p className="intro-detail-note">
                  Working across US, EU, and APAC time zones.
                </p>
              </div>
            </div>

            <div className="intro-detail-item">
              <p className="intro-detail-label">Elsewhere</p>
              <p className="intro-detail-value">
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
              <p className="intro-detail-note">Short messages welcome on both.</p>
            </div>
          </div>
        </div>

        <div className="intro-right">
          <div className="intro-tabs" role="tablist" aria-label="Contact mode">
            <button
              id="tab-call"
              type="button"
              role="tab"
              aria-selected={activeTab === "call"}
              aria-controls="panel-call"
              className={`intro-tab${activeTab === "call" ? " is-active" : ""}`}
              onClick={() => setActiveTab("call")}
            >
              Book a call
            </button>
            <button
              id="tab-write"
              type="button"
              role="tab"
              aria-selected={activeTab === "write"}
              aria-controls="panel-write"
              className={`intro-tab${activeTab === "write" ? " is-active" : ""}`}
              onClick={() => setActiveTab("write")}
            >
              Write to us
            </button>
          </div>

          <section
            id="panel-write"
            role="tabpanel"
            aria-labelledby="tab-write"
            hidden={activeTab !== "write"}
            className="intro-panel"
          >
            {writeSent ? (
              <div className="intro-thanks">
                <p className="intro-thanks-1">Your email draft is ready.</p>
                <p className="intro-thanks-2">
                  Send it straight to <strong>{ABOUT.email}</strong> — if it’s a fit, we reply
                  within two working days.
                </p>
                <div className="intro-thanks-actions">
                  <button
                    type="button"
                    className="intro-thanks-btn"
                    onClick={() => setWriteSent(false)}
                  >
                    Write another note
                  </button>
                  <button type="button" className="intro-thanks-ghost" onClick={copyBrief}>
                    {briefCopied ? "Copied brief" : "Copy brief text"}
                  </button>
                </div>
              </div>
            ) : (
              <form className="intro-form" onSubmit={handleWriteSubmit} noValidate>
                <label className="intro-label" htmlFor="f-topic">
                  What is this about?
                </label>
                <div className="intro-select-wrap">
                  <select
                    id="f-topic"
                    className="intro-input intro-select"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as (typeof INQUIRY_TOPICS)[number])}
                  >
                    {INQUIRY_TOPICS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="intro-label" htmlFor="f-scope">
                  Engagement scope
                </label>
                <div className="intro-select-wrap">
                  <select
                    id="f-scope"
                    className="intro-input intro-select"
                    value={scope}
                    onChange={(e) => setScope(e.target.value as (typeof INQUIRY_SCOPES)[number])}
                  >
                    {INQUIRY_SCOPES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="intro-label" htmlFor="f-name">
                  Your name
                </label>
                <input
                  id="f-name"
                  type="text"
                  className="intro-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />

                <label className="intro-label" htmlFor="f-email">
                  Reply email
                </label>
                <input
                  id="f-email"
                  type="email"
                  className="intro-input"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                />

                <label className="intro-label" htmlFor="f-notes">
                  Project notes
                </label>
                <textarea
                  id="f-notes"
                  rows={5}
                  className="intro-input intro-textarea"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Platform (iOS, Android, Web), stage, target timeline, or link to what exists today..."
                />

                {writeError ? <p className="intro-error">{writeError}</p> : null}

                <div className="intro-submit-row">
                  <button type="submit" className="intro-submit" data-cursor="Send">
                    Send via email app ↗
                  </button>
                  <button
                    type="button"
                    className="intro-copy-brief"
                    onClick={copyBrief}
                    data-cursor="Copy"
                  >
                    {briefCopied ? "Copied brief" : "Copy brief text"}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section
            id="panel-call"
            role="tabpanel"
            aria-labelledby="tab-call"
            hidden={activeTab !== "call"}
            className="intro-panel"
          >
            {callSent ? (
              <div className="intro-thanks">
                <p className="intro-thanks-1">Call request drafted.</p>
                <p className="intro-thanks-2">
                  Send it from your email app and we’ll follow up from{" "}
                  <strong>{ABOUT.email}</strong>.
                </p>
                <div className="intro-thanks-actions">
                  <button
                    type="button"
                    className="intro-thanks-btn"
                    onClick={() => setCallSent(false)}
                  >
                    Pick another time
                  </button>
                </div>
              </div>
            ) : (
              <form className="intro-form intro-booking" onSubmit={handleCallSubmit} noValidate>
                <div className="intro-booking-head">
                  <div>
                    <p className="intro-booking-title">Intro call</p>
                    <p className="intro-booking-meta">
                      {ABOUT.location} · {ABOUT.status}
                    </p>
                  </div>
                </div>

                <p className="intro-label">Select a day</p>
                <div className="intro-day-grid" role="radiogroup" aria-label="Select a day">
                  {upcomingDays.map((day) => {
                    const active = selectedDay === day.id;
                    return (
                      <button
                        key={day.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`intro-slot-btn${active ? " is-active" : ""}`}
                        onClick={() => setSelectedDay(day.id)}
                      >
                        <span className="intro-slot-day">{day.dayName}</span>
                        <span className="intro-slot-date">{day.dateLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="intro-label">Select a time (IST)</p>
                <div className="intro-time-grid" role="radiogroup" aria-label="Select a time">
                  {CALL_TIMES.map((time) => {
                    const active = selectedTime === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`intro-slot-btn intro-time-btn${active ? " is-active" : ""}`}
                        onClick={() => setSelectedTime(time)}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>

                <label className="intro-label" htmlFor="c-name">
                  Your name
                </label>
                <input
                  id="c-name"
                  type="text"
                  className="intro-input"
                  value={callName}
                  onChange={(e) => setCallName(e.target.value)}
                  placeholder="Your name"
                  required
                />

                <label className="intro-label" htmlFor="c-email">
                  Reply email
                </label>
                <input
                  id="c-email"
                  type="email"
                  className="intro-input"
                  value={callEmail}
                  onChange={(e) => setCallEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                />

                {callError ? <p className="intro-error">{callError}</p> : null}

                <div className="intro-submit-row">
                  <button type="submit" className="intro-submit" data-cursor="Send">
                    Request slot ↗
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
