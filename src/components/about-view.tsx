import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  STUDIO_CAPABILITIES,
  STUDIO_FAQS,
  STUDIO_MARQUEE,
  STUDIO_METRICS,
  STUDIO_PROCESS,
  type FaqCategory,
} from "../content/about";
import { PageHead } from "./page-head";
import { DeveloperProfileCard } from "./developer-profile-card";
import { BrandIcon } from "./brand-icon";
import { Marquee } from "./marquee";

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

interface AboutViewProps {
  copied: boolean;
  onCopyEmail: () => void;
  onOpenProject: (slug: string) => void;
  onOpenPlayground: () => void;
  onOpenContact: () => void;
  onOpenWork: () => void;
  onPlayClick: () => void;
}

const FAQ_CATEGORIES: Array<"All" | FaqCategory> = [
  "All",
  "Studio",
  "Platforms & AI",
  "Working Together",
];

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
  const [faqCategory, setFaqCategory] = useState<"All" | FaqCategory>("All");
  const [faqQuery, setFaqQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string>(STUDIO_FAQS[0]?.id ?? "");

  const toggleDeveloper = () => {
    onPlayClick();
    setDevOpen((prev) => !prev);
  };

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return STUDIO_FAQS.filter((item) => {
      if (faqCategory !== "All" && item.category !== faqCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [faqCategory, faqQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<"All" | FaqCategory, number> = {
      All: STUDIO_FAQS.length,
      Studio: 0,
      "Platforms & AI": 0,
      "Working Together": 0,
    };
    for (const item of STUDIO_FAQS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  return (
    <div className="about-shell page-shell">
      <PageHead
        eyebrow="About wegrewup"
        title={
          <>
            Software you don’t{" "}
            <span className="font-serif-italic">outgrow</span>.
          </>
        }
        lede="wegrewup builds its own products and partners with founders on apps, interfaces, and systems made to stay sharp, calm, and worth keeping."
      />

      <div className="page-body">
        {/* Studio pillars */}
        <div className="contact-grid">
          <div className="contact-card">
            <p className="contact-label">Studio</p>
            <p className="contact-value">wegrewup</p>
            <p className="contact-note">
              Independent product &amp; software design studio rooted in craft, clarity, and tactile detail.
            </p>
          </div>

          <div className="contact-card">
            <p className="contact-label">Practice</p>
            <p className="contact-value">Products &amp; Systems</p>
            <p className="contact-note">
              From zero-to-one product architecture to motion grammar, WebGL shaders, and design engineering.
            </p>
          </div>

          <div className="contact-card">
            <p className="contact-label">Ethos</p>
            <p className="contact-value">Interactive First</p>
            <p className="contact-note">
              Every surface should respond with physical weight, calm hierarchy, and quiet delight.
            </p>
          </div>
        </div>

        {/* Developer showcase trigger with 8-petal flower shape */}
        <section className="about-dev-section" aria-label="Developer">
          <button
            type="button"
            className={`about-dev-trigger${devOpen ? " is-open" : ""}`}
            onClick={toggleDeveloper}
            aria-expanded={devOpen}
            data-cursor={devOpen ? "Close" : "Inspect"}
          >
            <span className="about-avatar" aria-hidden="true">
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

            <span className="about-dev-meta">
              <span className="about-dev-eyebrow">Developer &amp; Founder</span>
              <span className="about-dev-name">Tushar Khot</span>
              <span className="about-dev-sub">
                {devOpen
                  ? "Click flower profile to close workstation"
                  : "Click to open interactive workstation & bio"}
              </span>
            </span>

            <span className="about-dev-pill">
              <span>{devOpen ? "Close" : "Open card"}</span>
              <BrandIcon size={14} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {devOpen ? (
              <motion.div
                key="developer-workstation"
                initial={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -8 }
                }
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto", y: 0 }
                }
                exit={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, y: -6 }
                }
                transition={
                  isReduced
                    ? { duration: 0.12 }
                    : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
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

        {/* What we build / Capabilities */}
        <section className="studio-section" aria-labelledby="studio-cap-heading">
          <div className="studio-section-head">
            <div>
              <p className="page-eyebrow">What we build</p>
              <h2 id="studio-cap-heading" className="studio-section-title">
                Software across mobile, web, and tactile systems.
              </h2>
            </div>
            <button
              type="button"
              className="studio-inline-action"
              onClick={onOpenWork}
              data-cursor="Work"
            >
              See selected work →
            </button>
          </div>

          <div className="studio-grid-2">
            {STUDIO_CAPABILITIES.map((cap) => (
              <div key={cap.index} className="studio-cell">
                <p className="studio-step-num">{cap.index}</p>
                <h3 className="studio-cell-title">{cap.title}</h3>
                <p className="studio-cell-body">{cap.description}</p>
                <div className="studio-tag-list">
                  {cap.tags.map((tag) => (
                    <span key={tag} className="studio-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How we build things */}
        <section className="studio-section" aria-labelledby="studio-process-heading">
          <div className="studio-section-head">
            <div>
              <p className="page-eyebrow">How we build things</p>
              <h2 id="studio-process-heading" className="studio-section-title">
                Small steps, simple rules, and uncommon care.
              </h2>
            </div>
          </div>

          <div className="studio-grid-4">
            {STUDIO_PROCESS.map((item) => (
              <div key={item.step} className="studio-cell">
                <span className="studio-step-pill">{item.step}</span>
                <h3 className="studio-cell-title">{item.title}</h3>
                <p className="studio-cell-body">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Proof points & tenets */}
        <section className="studio-section" aria-labelledby="studio-proof-heading">
          <div className="studio-section-head">
            <div>
              <p className="page-eyebrow">What we stand on</p>
              <h2 id="studio-proof-heading" className="studio-section-title">
                Real scale and quiet craft from shipped products.
              </h2>
            </div>
          </div>

          <div className="studio-grid-4">
            {STUDIO_METRICS.map((metric) => (
              <div key={metric.label} className="studio-cell">
                <p className="studio-metric-value">{metric.value}</p>
                <p className="studio-metric-label">{metric.label}</p>
                <p className="studio-cell-body">{metric.detail}</p>
              </div>
            ))}
          </div>

          <div className="studio-marquee-wrap">
            <Marquee items={STUDIO_MARQUEE} speed={32} />
          </div>
        </section>

        {/* Searchable, categorized FAQ */}
        <section className="studio-section" aria-labelledby="studio-faq-heading">
          <div className="studio-section-head">
            <div>
              <p className="page-eyebrow">FAQ</p>
              <h2 id="studio-faq-heading" className="studio-section-title">
                Frequently asked questions.
              </h2>
            </div>
            <div className="studio-head-actions">
              <button
                type="button"
                className="studio-inline-action"
                onClick={onOpenContact}
                data-cursor="Contact"
              >
                Start a project →
              </button>
            </div>
          </div>

          <div className="faq-controls">
            <div className="faq-pills" role="tablist" aria-label="FAQ categories">
              {FAQ_CATEGORIES.map((category) => {
                const isActive = faqCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`faq-pill${isActive ? " is-active" : ""}`}
                    onClick={() => {
                      onPlayClick();
                      setFaqCategory(category);
                    }}
                  >
                    {category} ({categoryCounts[category]})
                  </button>
                );
              })}
            </div>

            <div className="faq-search-wrap">
              <input
                type="search"
                className="faq-search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search frequently asked questions"
              />
            </div>
          </div>

          {filteredFaqs.length > 0 ? (
            <div className="faq-list">
              {filteredFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className={`faq-item${isOpen ? " is-open" : ""}`}>
                    <button
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      onClick={() => {
                        onPlayClick();
                        setOpenFaqId((prev) => (prev === item.id ? "" : item.id));
                      }}
                    >
                      <span className="faq-q-left">
                        <span className="faq-q-cat">{item.category}</span>
                        <span className="faq-q-text">{item.question}</span>
                      </span>
                      <span className="faq-q-icon" aria-hidden="true">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          key="faq-body"
                          initial={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          animate={isReduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                          exit={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={
                            isReduced
                              ? { duration: 0.1 }
                              : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                          }
                          className="faq-answer-clip"
                        >
                          <p className="faq-answer">{item.answer}</p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="faq-empty">
              <p>No matching questions found. Write to us directly with your question.</p>
              <button type="button" className="contact-copy" onClick={onOpenContact}>
                Go to Contact
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
