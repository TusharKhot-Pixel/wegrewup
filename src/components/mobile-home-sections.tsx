import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ABOUT,
  STUDIO_FAQS,
  STUDIO_PROCESS,
} from "../content/about";

interface MobileHomeSectionsProps {
  onOpenContact: () => void;
  onCopyEmail: () => void;
  copied: boolean;
}

const PROCESS_MEDIA: Record<string, { src: string; alt: string }> = {
  "01": {
    src: "/process/process-01.jpg",
    alt: "Halftone monochrome botanical rosette print on textured paper",
  },
  "02": {
    src: "/process/process-02.jpg",
    alt: "Minimalist pink and green halftone mesa monolith against clear blue sky",
  },
  "03": {
    src: "/process/process-03.jpg",
    alt: "Grainy vibrant orange, magenta, and cyan dune wave against sky blue",
  },
  "04": {
    src: "/process/process-04.jpg",
    alt: "Chromatic iceberg and deep water reflection on a dark night horizon",
  },
};

export function MobileHomeSections({
  onOpenContact,
  onCopyEmail,
  copied,
}: MobileHomeSectionsProps) {
  const isReduced = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string | null>(STUDIO_FAQS[0]?.id ?? null);

  const revealProps = isReduced
    ? {}
    : {
        initial: { opacity: 0 },
        whileInView: { opacity: 1 },
        viewport: { once: true, amount: 0.04 as const },
        transition: { duration: 0.44, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div className="home-editorial-wrap">
      {/* (HOW WE BUILD) — Visual principle articles on mobile/tablet / 4-up desktop grid */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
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
                initial={isReduced ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.04 }}
                transition={{
                  duration: 0.42,
                  delay: isReduced ? 0 : idx * 0.03,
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

      {/* (FAQ) — Rounded minimalist cards on mobile + clean desktop accordion */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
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
