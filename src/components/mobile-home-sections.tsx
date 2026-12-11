import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ABOUT,
  NOTES,
  STUDIO_CAPABILITIES,
  STUDIO_FAQS,
  STUDIO_PROCESS,
} from "../content/about";

interface MobileHomeSectionsProps {
  onOpenNote: (slug: string) => void;
  onOpenWriting: () => void;
  onOpenContact: () => void;
  onCopyEmail: () => void;
  copied: boolean;
}

const TICKER_WORDS = [
  "Intentional",
  "Quiet",
  "Local-first",
  "Zero ads",
  "Tactile",
  "Native",
  "Built to age well",
  "Privacy by default",
];

const PROCESS_MEDIA: Record<string, { src: string; alt: string }> = {
  "01": {
    src: "/playground/studio-craft.jpg",
    alt: "Hands testing minimalist industrial dot-matrix hardware module",
  },
  "02": {
    src: "/pills/wegrewup.jpg",
    alt: "Minimalist daylight architectural concrete space",
  },
  "03": {
    src: "/pills/nto.jpg",
    alt: "Clean atmospheric horizon light and depth gradient",
  },
  "04": {
    src: "/playground/exploded-hardware.jpg",
    alt: "Modular local-first hardware architecture laid flat",
  },
};

export function MobileHomeSections({
  onOpenNote,
  onOpenWriting,
  onOpenContact,
  onCopyEmail,
  copied,
}: MobileHomeSectionsProps) {
  const isReduced = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string | null>(STUDIO_FAQS[0]?.id ?? null);

  const revealProps = isReduced
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.14 as const },
        transition: { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div className="home-editorial-wrap">
      {/* (HOW WE BUILD) — Visual principle articles on mobile / 4-up desktop grid */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
        <div className="mobile-eyebrow-rule">
          <span>(HOW WE BUILD)</span>
        </div>
        <h2 className="mobile-section-heading">
          How we build things.
        </h2>
        <div className="mobile-process-track" role="region" aria-label="How we build">
          {STUDIO_PROCESS.map((item, idx) => {
            const media = PROCESS_MEDIA[item.step] ?? PROCESS_MEDIA["01"];
            return (
              <motion.article
                key={item.step}
                className="mobile-process-card"
                initial={isReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.52,
                  delay: isReduced ? 0 : idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="mobile-process-head">
                  <span className="mobile-process-num">{item.step}</span>
                  <h3 className="mobile-process-title">{item.title}</h3>
                </div>
                <div className="mobile-process-visual">
                  <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                </div>
                <p className="mobile-process-body">{item.body}</p>
              </motion.article>
            );
          })}
        </div>
      </motion.section>

      {/* (CAPABILITIES) — 2-column desktop split with hairline-divided rows */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
        <div className="mobile-eyebrow-rule">
          <span>(CAPABILITIES)</span>
        </div>
        <div className="home-ed-split">
          <div className="home-ed-split-left">
            <h2 className="mobile-section-heading">
              What we design and ship.
            </h2>
            <p className="home-ed-split-sub">
              Independent apps, tactile product systems, and quiet software engineered end-to-end.
            </p>
          </div>
          <ol className="mobile-cap-list">
            {STUDIO_CAPABILITIES.map((cap) => (
              <li key={cap.index} className="mobile-cap-row">
                <span className="mobile-cap-num">{cap.index}</span>
                <div className="mobile-cap-copy">
                  <strong className="mobile-cap-title">{cap.title}</strong>
                  <p className="mobile-cap-desc">{cap.description}</p>
                  <div className="mobile-cap-tags">
                    {cap.tags.map((tag) => (
                      <span key={tag} className="mobile-cap-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </motion.section>

      {/* Full-bleed Hairline Marquee Ticker */}
      <div className="mobile-ticker" aria-hidden="true">
        <div className="mobile-ticker-track">
          {[...TICKER_WORDS, ...TICKER_WORDS].map((word, idx) => (
            <span key={`${word}-${idx}`} className="mobile-ticker-item">
              <span>{word}</span>
              <span className="mobile-ticker-plus">+</span>
            </span>
          ))}
        </div>
      </div>

      {/* (WRITING) — 3-column desktop editorial grid / stacked mobile list */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
        <div className="mobile-eyebrow-rule">
          <span>(WRITING)</span>
        </div>
        <div className="home-ed-head-row">
          <h2 className="mobile-section-heading">
            Notes on craft and restraint.
          </h2>
          <button type="button" className="mobile-cta-link home-ed-head-action" onClick={onOpenWriting}>
            Read all notes →
          </button>
        </div>
        <ul className="mobile-notes-list">
          {NOTES.slice(0, 3).map((note) => (
            <li key={note.slug} className="mobile-note-item">
              <a
                href={`#/writing/${note.slug}`}
                className="mobile-note-link"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenNote(note.slug);
                }}
              >
                <span className="mobile-note-meta">
                  {note.date} · {note.reading}
                </span>
                <span className="mobile-note-title">{note.title}</span>
                <span className="mobile-note-excerpt">{note.excerpt}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mobile-inline-more">
          <button type="button" className="mobile-cta-link" onClick={onOpenWriting}>
            Read all notes →
          </button>
        </div>
      </motion.section>

      {/* (FAQ) — Rounded minimalist cards on mobile + clean desktop accordion */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
        <div className="mobile-eyebrow-rule">
          <span>(FAQ)</span>
        </div>
        <div className="home-ed-split">
          <div className="home-ed-split-left">
            <h2 className="mobile-section-heading">
              Common questions.
            </h2>
            <p className="home-ed-split-sub">
              Clear answers on how we work, platforms we ship on, and privacy defaults.
            </p>
          </div>
          <div className="mobile-faq-list">
            {STUDIO_FAQS.slice(0, 5).map((item, idx) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className={`mobile-faq-item${isOpen ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="mobile-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  >
                    <span className="mobile-faq-q-wrap">
                      <span className="mobile-faq-num">
                        {String(idx + 1).padStart(2, "0")}/
                      </span>
                      <span className="mobile-faq-q">{item.question}</span>
                    </span>
                    <span className="mobile-faq-icon" aria-hidden="true">
                      <span className="ed-plus-h" />
                      <span className="ed-plus-v" />
                    </span>
                  </button>
                  <div className="mobile-faq-grid" aria-hidden={!isOpen}>
                    <div className="mobile-faq-grid-inner">
                      <p className="mobile-faq-a">{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* (WORK WITH US) — Closing CTA */}
      <motion.section className="mobile-home-section mobile-home-chapter mobile-home-closing" {...revealProps}>
        <div className="mobile-eyebrow-rule">
          <span>(WORK WITH US)</span>
        </div>
        <div className="home-ed-closing-row">
          <div>
            <h2 className="mobile-section-heading">
              Have an idea worth building?
            </h2>
            <p className="mobile-hero-lead">
              We take on focused product, app, and interface engagements out of {ABOUT.city}.
            </p>
          </div>
          <div className="mobile-hero-actions">
            <button type="button" className="mobile-cta-solid" onClick={onOpenContact}>
              Start a conversation
            </button>
            <button type="button" className="mobile-cta-ghost" onClick={onCopyEmail}>
              {copied ? "Copied email" : ABOUT.email}
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
