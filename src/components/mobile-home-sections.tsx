import { useState } from "react";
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

export function MobileHomeSections({
  onOpenNote,
  onOpenWriting,
  onOpenContact,
  onCopyEmail,
  copied,
}: MobileHomeSectionsProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(STUDIO_FAQS[0]?.id ?? null);

  return (
    <div className="home-editorial-wrap">
      {/* (HOW WE BUILD) — 4-up desktop grid / swipeable mobile track */}
      <section className="mobile-home-section mobile-home-chapter">
        <div className="mobile-eyebrow-rule">
          <span>(HOW WE BUILD)</span>
        </div>
        <h2 className="mobile-section-heading">
          Small steps, simple rules, and a lot of care.
        </h2>
        <div className="mobile-process-track" role="region" aria-label="How we build">
          {STUDIO_PROCESS.map((item) => (
            <article key={item.step} className="mobile-process-card">
              <span className="mobile-process-num">{item.step}</span>
              <h3 className="mobile-process-title">{item.title}</h3>
              <p className="mobile-process-body">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* (CAPABILITIES) — 2-column desktop split with hairline-divided rows */}
      <section className="mobile-home-section mobile-home-chapter">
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
      </section>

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
      <section className="mobile-home-section mobile-home-chapter">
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
      </section>

      {/* (FAQ) — 2-column desktop split + clean hairline accordion */}
      <section className="mobile-home-section mobile-home-chapter">
        <div className="mobile-eyebrow-rule">
          <span>(FAQ)</span>
        </div>
        <div className="home-ed-split">
          <div className="home-ed-split-left">
            <h2 className="mobile-section-heading">
              Frequently asked questions.
            </h2>
            <p className="home-ed-split-sub">
              Clear answers on how we work, platforms we ship on, and privacy defaults.
            </p>
          </div>
          <div className="mobile-faq-list">
            {STUDIO_FAQS.slice(0, 5).map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className={`mobile-faq-item${isOpen ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="mobile-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  >
                    <span className="mobile-faq-q">{item.question}</span>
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
      </section>

      {/* (WORK WITH US) — Closing CTA */}
      <section className="mobile-home-section mobile-home-chapter mobile-home-closing">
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
      </section>
    </div>
  );
}
