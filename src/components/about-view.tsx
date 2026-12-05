import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT, STUDIO_FAQS, STUDIO_PROCESS } from "../content/about";
import { DeveloperProfileCard } from "./developer-profile-card";

function buildFlowerPath(
  cx = 32,
  cy = 32,
  petals = 8,
  meanR = 25.4,
  amp = 4.3,
  samples = 32,
): string {
  const pts: Array<{ x: number; y: number; dx: number; dy: number }> = [];
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const r = meanR + amp * Math.cos(petals * t);
    const dr = -petals * amp * Math.sin(petals * t);
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    pts.push({
      x: cx + r * cos,
      y: cy + r * sin,
      dx: dr * cos - r * sin,
      dy: dr * sin + r * cos,
    });
  }
  const dt = (Math.PI * 2) / samples;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < samples; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % samples];
    const c1x = p0.x + (p0.dx * dt) / 3;
    const c1y = p0.y + (p0.dy * dt) / 3;
    const c2x = p1.x - (p1.dx * dt) / 3;
    const c2y = p1.y - (p1.dy * dt) / 3;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

const FLOWER_AVATAR_PATH = buildFlowerPath();

const ESSENTIAL_FAQ_IDS = new Set([
  "what-is-wegrewup",
  "which-platforms",
  "ai-privacy",
  "client-engagements",
]);

interface AboutViewProps {
  copied: boolean;
  onCopyEmail: () => void;
  onOpenProject: (slug: string) => void;
  onOpenPlayground: () => void;
  onOpenContact: () => void;
  onOpenWork: () => void;
  onPlayClick: () => void;
}

export function AboutView({
  copied,
  onCopyEmail,
  onOpenProject,
  onOpenPlayground,
  onOpenContact,
  onOpenWork,
  onPlayClick,
}: AboutViewProps) {
  const isReduced = useReducedMotion();
  const [devOpen, setDevOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string>("");

  const faqs = STUDIO_FAQS.filter((item) => ESSENTIAL_FAQ_IDS.has(item.id));

  const toggleDeveloper = () => {
    onPlayClick();
    setDevOpen((prev) => !prev);
  };

  return (
    <article className="about-article about-editorial-page">
      <div className="about-editorial-col">
        {/* Calm editorial header */}
        <header className="about-editorial-head">
          <div className="about-eyebrow">
            <span className="about-category">About</span>
            <span className="about-meta-divider" aria-hidden="true" />
            <span className="about-date">{ABOUT.location}</span>
          </div>
          <h1 className="about-article-title">
            Software you don’t <span className="font-serif-italic">outgrow</span>.
          </h1>
        </header>

        {/* Quiet essay prose */}
        <section className="about-editorial-prose" aria-label="Story">
          <p>
            <span className="about-company-link">wegrewup</span> is an independent product studio in
            Mumbai led by Tushar Khot. We design and engineer quiet mobile apps and interfaces meant
            to feel calm on day one and stay sharp years later.
          </p>
          <p>
            Right now we are building{" "}
            <button
              type="button"
              className="about-inline-link"
              onClick={() => onOpenProject("dote")}
            >
              DOTe
            </button>{" "}
            (a monochrome dot-matrix file manager),{" "}
            <button
              type="button"
              className="about-inline-link"
              onClick={() => onOpenProject("nto")}
            >
              NTO
            </button>{" "}
            (a local and cloud music player with AGSL liquid glass), and{" "}
            <button
              type="button"
              className="about-inline-link"
              onClick={() => onOpenProject("gute")}
            >
              GUTe
            </button>{" "}
            (a calm daily companion for gut health) — alongside partnering with early-stage founders
            on two focused engagements each quarter.
          </p>
          <p>
            No ad SDKs, no dark patterns, and no visual noise. Just honest hierarchy, local-first
            speed, and tactile details tuned directly in code.
          </p>
        </section>

        {/* Minimal founder row (quietly expands interactive workstation on demand) */}
        <section className="about-founder-wrap" aria-label="Founder">
          <button
            type="button"
            className={`about-founder-row${devOpen ? " is-open" : ""}`}
            onClick={toggleDeveloper}
            aria-expanded={devOpen}
            data-cursor={devOpen ? "Close" : "Inspect"}
          >
            <span className="about-founder-left">
              <span className="about-avatar about-avatar-sm" aria-hidden="true">
                <svg
                  className="about-avatar-shape"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d={FLOWER_AVATAR_PATH} vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="about-avatar-label">TK</span>
              </span>
              <span className="about-founder-meta">
                <span className="about-founder-name">{ABOUT.name}</span>
                <span className="about-founder-role">Founder &amp; Design Engineer</span>
              </span>
            </span>
            <span className="about-founder-toggle">
              {devOpen ? "Close card" : "Open card"}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {devOpen ? (
              <motion.div
                key="developer-workstation"
                initial={isReduced ? { opacity: 0 } : { opacity: 0, height: 0, y: -6 }}
                animate={isReduced ? { opacity: 1 } : { opacity: 1, height: "auto", y: 0 }}
                exit={isReduced ? { opacity: 0 } : { opacity: 0, height: 0, y: -4 }}
                transition={
                  isReduced ? { duration: 0.12 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                }
                className="about-dev-expand"
              >
                <div className="about-dev-panel">
                  <DeveloperProfileCard
                    copied={copied}
                    onCopyEmail={onCopyEmail}
                    onOpenProject={onOpenProject}
                    onOpenPlayground={onOpenPlayground}
                    onPlayClick={onPlayClick}
                  />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        <div className="about-article-divider" aria-hidden="true" />

        {/* Quiet 4-principle editorial list */}
        <section className="about-editorial-section" aria-labelledby="about-principles-heading">
          <h2 id="about-principles-heading" className="about-subhead">
            How we build
          </h2>
          <div className="about-principles-grid">
            {STUDIO_PROCESS.map((item) => (
              <div key={item.step} className="about-principle-item">
                <span className="about-principle-num">{item.step}</span>
                <h3 className="about-principle-title">{item.title}</h3>
                <p className="about-principle-body">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="about-article-divider" aria-hidden="true" />

        {/* Calm, uncluttered 4-question FAQ */}
        <section className="about-editorial-section" aria-labelledby="about-faq-heading">
          <h2 id="about-faq-heading" className="about-subhead">
            Common questions
          </h2>
          <div className="about-calm-faq">
            {faqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="about-calm-faq-row">
                  <button
                    type="button"
                    className="about-calm-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => {
                      onPlayClick();
                      setOpenFaqId((prev) => (prev === item.id ? "" : item.id));
                    }}
                  >
                    <span className="about-calm-faq-q">{item.question}</span>
                    <span className="about-calm-faq-icon" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="ans"
                        initial={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={isReduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                        exit={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={
                          isReduced
                            ? { duration: 0.1 }
                            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                        }
                        style={{ overflow: "hidden" }}
                      >
                        <p className="about-calm-faq-a">{item.answer}</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        <div className="about-article-divider" aria-hidden="true" />

        {/* Calm, tasteful Support & Sponsorship section */}
        <section id="support" className="about-editorial-section" aria-labelledby="about-support-heading">
          <div className="about-support-head">
            <h2 id="about-support-heading" className="about-subhead">
              Support the studio
            </h2>
            <p className="about-support-lede">
              DOTe, NTO, and GUTe are built independently with no ads, no trackers, and no venture
              investors. If our software has earned a quiet place on your screen, you can help keep
              the studio independent.
            </p>
          </div>

          <div className="about-support-grid">
            <a
              href={ABOUT.support.buyMeCoffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="about-support-btn is-primary"
              onClick={onPlayClick}
              data-cursor="Coffee"
            >
              <span className="about-support-btn-top">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                  <line x1="6" y1="2" x2="6" y2="4" />
                  <line x1="10" y1="2" x2="10" y2="4" />
                  <line x1="14" y1="2" x2="14" y2="4" />
                </svg>
                <span className="about-support-arrow" aria-hidden="true">↗</span>
              </span>
              <span className="about-support-btn-title">Buy me a coffee</span>
              <span className="about-support-btn-sub">One-time · Fuel a late-night build</span>
            </a>

            <a
              href={ABOUT.support.githubSponsorsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="about-support-btn"
              onClick={onPlayClick}
              data-cursor="Sponsor"
            >
              <span className="about-support-btn-top">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
                <span className="about-support-arrow" aria-hidden="true">↗</span>
              </span>
              <span className="about-support-btn-title">Sponsor the build</span>
              <span className="about-support-btn-sub">Monthly · Back independent releases</span>
            </a>

            <button
              type="button"
              className="about-support-btn"
              onClick={() => {
                onPlayClick();
                onOpenContact();
              }}
              data-cursor="Support"
            >
              <span className="about-support-btn-top">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                <span className="about-support-arrow" aria-hidden="true">→</span>
              </span>
              <span className="about-support-btn-title">Direct support</span>
              <span className="about-support-btn-sub">Patronage · Studio &amp; team backing</span>
            </button>
          </div>
        </section>

        <div className="about-article-divider" aria-hidden="true" />

        {/* Gentle closing links */}
        <footer className="about-editorial-foot">
          <p>
            Taking on two client projects this quarter.{" "}
            <button type="button" className="about-inline-link" onClick={onOpenContact}>
              Start a conversation
            </button>{" "}
            or{" "}
            <button type="button" className="about-inline-link" onClick={onOpenWork}>
              explore selected work
            </button>
            .
          </p>
        </footer>
      </div>
    </article>
  );
}
