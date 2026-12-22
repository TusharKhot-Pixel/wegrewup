import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ABOUT } from "../content/about";
import { NextPageBanner } from "./next-page-banner";

function ModernSelect<T extends string>({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: T;
  options: readonly T[];
  onChange: (next: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const singleOption = options.length <= 1;

  return (
    <div ref={wrapRef} className={`modern-select${open ? " is-open" : ""}${singleOption ? " is-single" : ""}`}>
      <button
        id={id}
        type="button"
        className="intro-input modern-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!singleOption) setOpen((v) => !v);
        }}
      >
        <span>{value}</span>
        {!singleOption ? (
          <svg
            className="modern-select-chevron"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
      </button>

      <AnimatePresence>
        {open && !singleOption ? (
          <motion.ul
            role="listbox"
            className="modern-select-menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {options.map((item) => {
              const selected = item === value;
              return (
                <li key={item} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    className={`modern-select-option${selected ? " is-selected" : ""}`}
                    onClick={() => {
                      onChange(item);
                      setOpen(false);
                    }}
                  >
                    <span>{item}</span>
                    {selected ? (
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M3.5 8.5 6.5 11.5 12.5 5"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

type IntroTab = "call" | "write";

const SHOW_BOOK_A_CALL = false;

const INQUIRY_TOPICS = [
  "Mobile App",
  "Web Product",
  // "AI Feature",
  // "Design System",
  // "Collaboration",
  "Bug / Feedback",
] as const;

const INQUIRY_SCOPES = [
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

export function ContactView({ onOpenApps }: { onOpenApps: () => void }) {
  const [activeTab, setActiveTab] = useState<IntroTab>("write");

  // Original wegrewup form state
  const [topic, setTopic] = useState<(typeof INQUIRY_TOPICS)[number]>("Mobile App");
  const [scope, setScope] = useState<(typeof INQUIRY_SCOPES)[number]>("General Note");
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

  const selectedDayObj = upcomingDays.find((d) => d.id === selectedDay);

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
    const slotText = `${selectedDayObj?.full ?? selectedDay} at ${selectedTime} IST`;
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
    <article className="about-v2-page contact-v2-page">
      <div className="contact-split-shell">
        <div className="contact-split-left">
          <header className="about-v2-hero contact-split-hero">
            <h1 className="about-v2-h1">Contact</h1>
            <span className="about-v2-label">(WORK WITH US)</span>
          </header>

          {/* Direct Links */}
          <div className="contact-desk-col">
            <ol className="contact-notes-ol">
              {/* Hidden for now: restore when offering scheduled engagements
              <li className="contact-notes-li">
                <span className="contact-notes-num">01</span>
                <span className="contact-notes-key">CADENCE</span>
                <span className="contact-notes-val">4–12 weeks · founder-led</span>
              </li>
              <li className="contact-notes-li">
                <span className="contact-notes-num">02</span>
                <span className="contact-notes-key">REPLY</span>
                <span className="contact-notes-val">Within four working days</span>
              </li>
              */}
              <li className="contact-notes-li">
                <span className="contact-notes-num">01</span>
                <span className="contact-notes-key">ELSEWHERE</span>
                <span className="contact-notes-links">
                  <a href="https://x.com/tusharkhot" target="_blank" rel="noreferrer">
                    X / Twitter ↗
                  </a>
                  <a href="https://www.linkedin.com/in/tusharkhot/" target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                </span>
              </li>
            </ol>
          </div>
        </div>

        <div className="contact-split-right">
          <section className="contact-split-intro" aria-label="Contact overview">
            <p className="about-v2-manifesto">
              Tell us what you’re <span className="font-serif-italic">building</span>. A few
              sentences is enough — we reply within four working days.
            </p>
            <div className="contact-v2-direct-bar">
              <button
                type="button"
                className="contact-v2-email-btn"
                onClick={copyAddress}
                data-cursor="Copy"
              >
                <span>{ABOUT.email}</span>
                <span className="contact-v2-copy-tag">{copied ? "COPIED" : "COPY"}</span>
              </button>
              {/* Hidden for now: restore when taking client projects */}
              {/* <span className="contact-v2-avail">{ABOUT.status} · {ABOUT.location}</span> */}
            </div>
          </section>

          <div className="intro-right">
            {SHOW_BOOK_A_CALL ? (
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
            ) : null}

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
                    within four working days.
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
                  <ModernSelect
                    id="f-topic"
                    value={topic}
                    options={INQUIRY_TOPICS}
                    onChange={(next) => setTopic(next)}
                  />

                  <label className="intro-label" htmlFor="f-scope">
                    Engagement scope
                  </label>
                  <ModernSelect
                    id="f-scope"
                    value={scope}
                    options={INQUIRY_SCOPES}
                    onChange={(next) => setScope(next)}
                  />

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
        </div>
      </div>

      <NextPageBanner
        href="#/apps"
        kicker="NEXT PAGE"
        title="Apps"
        onNavigate={onOpenApps}
      />
    </article>
  );
}
