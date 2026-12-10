import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ABOUT } from "../content/about";
import { getVisitorTimeParts, useVisitorLocation } from "../utils/visitor-clock";
import { NextPageBanner } from "./next-page-banner";

type IntroTab = "call" | "write";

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

function getMumbaiClockParts(): { h: number; m: number; label: string } {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: ABOUT.cityTimeZone,
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date());
    const hStr = parts.find((p) => p.type === "hour")?.value ?? "10";
    const mStr = parts.find((p) => p.type === "minute")?.value ?? "00";
    const h = Number(hStr);
    const m = Number(mStr);
    return {
      h: Number.isNaN(h) ? 10 : h,
      m: Number.isNaN(m) ? 0 : m,
      label: `${hStr.padStart(2, "0")}:${mStr.padStart(2, "0")}`,
    };
  } catch {
    return { h: 10, m: 0, label: "10:00" };
  }
}

function formatHourDiffLabel(studioHour: number, currentStudioHour: number): string {
  const delta = studioHour - currentStudioHour;
  const target = new Date(Date.now() + delta * 3600000);
  const localH = String(target.getHours()).padStart(2, "0");
  const studioH = String(studioHour).padStart(2, "0");
  return `${studioH}:00 IST → ${localH}:00 YOUR TIME`;
}

export function ContactView({ onOpenApps }: { onOpenApps: () => void }) {
  const [activeTab, setActiveTab] = useState<IntroTab>("write");

  // Studio & visitor live clocks for the interactive 24h overlap matrix
  const [studioClock, setStudioClock] = useState(() => getMumbaiClockParts());
  const [visitorClock, setVisitorClock] = useState(() =>
    typeof window !== "undefined" ? getVisitorTimeParts() : { h: "00", m: "00", tz: "" },
  );
  const [inspectHour, setInspectHour] = useState<number | null>(null);
  const visitorLocation = useVisitorLocation();

  useEffect(() => {
    const tick = () => {
      setStudioClock(getMumbaiClockParts());
      setVisitorClock(getVisitorTimeParts());
    };
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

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

  const selectedDayObj = upcomingDays.find((d) => d.id === selectedDay);
  const deskOpen = studioClock.h >= 10 && studioClock.h < 21;
  const activeHour = inspectHour ?? studioClock.h;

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

  const liveSubject =
    activeTab === "write"
      ? `[wegrewup] ${topic} — ${scope}`
      : `[wegrewup] Intro call — ${selectedDayObj?.dayName ?? ""} ${selectedDayObj?.dateLabel ?? ""}, ${selectedTime}`;

  const liveSender =
    activeTab === "write"
      ? name.trim() || senderEmail.trim() || "Waiting for your details"
      : callName.trim() || callEmail.trim() || "Waiting for your details";

  return (
    <article className="about-v2-page contact-v2-page">
      <div className="about-v2-shell contact-v2-shell">
        <header className="about-v2-hero">
          <h1 className="about-v2-h1">Contact</h1>
        </header>

        <section className="about-v2-two contact-v2-intro" aria-label="Contact overview">
          <div className="about-v2-label">(WORK WITH US)</div>
          <div>
            <p className="about-v2-manifesto">
              Tell us what you’re <span className="font-serif-italic">building</span>. A few
              sentences is enough — we reply within two working days.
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
              <span className="contact-v2-avail">{ABOUT.status} · {ABOUT.location}</span>
            </div>
          </div>
        </section>

        <section className="intro-page contact-v2-grid" aria-label="Contact wegrewup">
          {/* Creative Open-Canvas Studio Desk & Live Dispatch Ledger */}
          <div className="contact-desk-col">
            {/* 1. Interactive 24h Studio Overlap Dot Matrix */}
            <div className="contact-desk-block">
              <div className="contact-desk-head">
                <span className="about-v2-label">(STUDIO DESK)</span>
                <span className={`contact-desk-badge${deskOpen ? " is-open" : ""}`}>
                  <span className="contact-desk-dot" aria-hidden="true" />
                  {deskOpen ? "DESK OPEN · MUMBAI" : "ASYNC · REPLIES NEXT MORNING"}
                </span>
              </div>

              <div className="contact-clocks-row">
                <div className="contact-clock-cell">
                  <span className="contact-clock-time">{studioClock.label}</span>
                  <span className="contact-clock-city">MUMBAI · IST</span>
                </div>
                <span className="contact-clock-arrow" aria-hidden="true">↔</span>
                <div className="contact-clock-cell">
                  <span className="contact-clock-time">
                    {visitorClock.h}:{visitorClock.m}
                  </span>
                  <span className="contact-clock-city">{visitorLocation.toUpperCase()}</span>
                </div>
              </div>

              <div
                className="contact-hour-matrix"
                role="group"
                aria-label="24-hour studio availability overlap"
                onMouseLeave={() => setInspectHour(null)}
              >
                {Array.from({ length: 24 }).map((_, hour) => {
                  const isWorking = hour >= 10 && hour <= 20;
                  const isCurrent = hour === studioClock.h;
                  const isInspected = hour === inspectHour;
                  return (
                    <button
                      key={hour}
                      type="button"
                      className={`contact-hour-pip${isWorking ? " is-work" : ""}${isCurrent ? " is-now" : ""}${isInspected ? " is-focus" : ""}`}
                      onMouseEnter={() => setInspectHour(hour)}
                      onFocus={() => setInspectHour(hour)}
                      onClick={() => setInspectHour((h) => (h === hour ? null : hour))}
                      aria-label={formatHourDiffLabel(hour, studioClock.h)}
                    />
                  );
                })}
              </div>
              <p className="contact-hour-readout">
                {formatHourDiffLabel(activeHour, studioClock.h)}
              </p>
            </div>

            {/* 2. Live Architectural Dispatch Ledger (mirrors composer state in real time) */}
            <div className="contact-desk-block contact-dispatch-block">
              <div className="contact-desk-head">
                <span className="about-v2-label">(LIVE DISPATCH)</span>
                <span className="contact-dispatch-mode">
                  {activeTab === "write" ? "BRIEF" : "CALL REQUEST"}
                </span>
              </div>
              <dl className="contact-ledger">
                <div className="contact-ledger-row">
                  <dt>TO</dt>
                  <dd>{ABOUT.email}</dd>
                </div>
                <div className="contact-ledger-row">
                  <dt>SUBJECT</dt>
                  <dd>{liveSubject}</dd>
                </div>
                <div className="contact-ledger-row">
                  <dt>FROM</dt>
                  <dd className={liveSender.startsWith("Waiting") ? "is-muted" : undefined}>
                    {liveSender}
                  </dd>
                </div>
              </dl>
            </div>

            {/* 3. Studio Cadence & Direct Links */}
            <ol className="contact-notes-ol">
              <li className="contact-notes-li">
                <span className="contact-notes-num">01</span>
                <span className="contact-notes-key">CADENCE</span>
                <span className="contact-notes-val">4–12 weeks · founder-led</span>
              </li>
              <li className="contact-notes-li">
                <span className="contact-notes-num">02</span>
                <span className="contact-notes-key">REPLY</span>
                <span className="contact-notes-val">Within two working days</span>
              </li>
              <li className="contact-notes-li">
                <span className="contact-notes-num">03</span>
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

        <div className="next-portal-wrap">
          <NextPageBanner
            href="#/apps"
            kicker="NEXT PAGE"
            indexLabel="05 → 01"
            routeHint="#/apps"
            title="Apps"
            description="Explore the four independent apps built inside the studio."
            ctaLabel="Explore apps"
            onNavigate={onOpenApps}
          />
        </div>
      </div>
    </article>
  );
}
