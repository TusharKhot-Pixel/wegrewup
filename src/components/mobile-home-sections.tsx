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

function ProcessArtwork({ step }: { step: string }) {
  if (step === "01") {
    return (
      <div className="process-art is-01" aria-hidden="true">
        <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pa01Bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2c170f" />
              <stop offset="48%" stopColor="#7a341b" />
              <stop offset="100%" stopColor="#1b0e09" />
            </linearGradient>
            <radialGradient id="pa01Glow" cx="38%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#ffd7a8" stopOpacity="0.92" />
              <stop offset="32%" stopColor="#f08a4b" stopOpacity="0.58" />
              <stop offset="68%" stopColor="#9d3b1e" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2c170f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pa01Rim" cx="82%" cy="84%" r="48%">
              <stop offset="0%" stopColor="#ffbc85" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#2c170f" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="240" fill="url(#pa01Bg)" />
          <rect width="360" height="240" fill="url(#pa01Glow)" />
          <rect width="360" height="240" fill="url(#pa01Rim)" />
          <circle cx="142" cy="116" r="108" fill="none" stroke="#ffe7cc" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="142" cy="116" r="76" fill="none" stroke="#ffe7cc" strokeOpacity="0.26" strokeWidth="1" />
          <circle cx="142" cy="116" r="46" fill="none" stroke="#ffe7cc" strokeOpacity="0.42" strokeWidth="1" />
          <circle cx="142" cy="116" r="18" fill="#fff2e2" fillOpacity="0.92" />
          <circle cx="268" cy="176" r="5" fill="#ffd9b3" fillOpacity="0.7" />
        </svg>
      </div>
    );
  }

  if (step === "02") {
    return (
      <div className="process-art is-02" aria-hidden="true">
        <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="pa02Bg" cx="50%" cy="44%" r="76%">
              <stop offset="0%" stopColor="#28583e" />
              <stop offset="56%" stopColor="#163122" />
              <stop offset="100%" stopColor="#0c1c13" />
            </radialGradient>
            <radialGradient id="pa02Glow" cx="68%" cy="22%" r="54%">
              <stop offset="0%" stopColor="#a7f0be" stopOpacity="0.34" />
              <stop offset="60%" stopColor="#3c8a5a" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0c1c13" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="240" fill="url(#pa02Bg)" />
          <rect width="360" height="240" fill="url(#pa02Glow)" />
          <rect
            x="92"
            y="42"
            width="176"
            height="156"
            rx="16"
            fill="none"
            stroke="#d9f5e1"
            strokeOpacity="0.22"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <rect
            x="122"
            y="68"
            width="116"
            height="104"
            rx="12"
            fill="none"
            stroke="#d9f5e1"
            strokeOpacity="0.34"
            strokeWidth="1"
          />
          <rect x="150" y="92" width="60" height="56" rx="10" fill="#e9f9ee" fillOpacity="0.92" />
          <circle cx="92" cy="42" r="2.5" fill="#e9f9ee" fillOpacity="0.7" />
          <circle cx="268" cy="42" r="2.5" fill="#e9f9ee" fillOpacity="0.7" />
          <circle cx="92" cy="198" r="2.5" fill="#e9f9ee" fillOpacity="0.7" />
          <circle cx="268" cy="198" r="2.5" fill="#e9f9ee" fillOpacity="0.7" />
        </svg>
      </div>
    );
  }

  if (step === "03") {
    return (
      <div className="process-art is-03" aria-hidden="true">
        <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pa03Bg" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#072742" />
              <stop offset="48%" stopColor="#0f6c96" />
              <stop offset="100%" stopColor="#06223a" />
            </linearGradient>
            <radialGradient id="pa03Glow1" cx="28%" cy="74%" r="52%">
              <stop offset="0%" stopColor="#b8eeff" stopOpacity="0.86" />
              <stop offset="40%" stopColor="#35a9d4" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#072742" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pa03Glow2" cx="78%" cy="28%" r="48%">
              <stop offset="0%" stopColor="#82dfff" stopOpacity="0.74" />
              <stop offset="48%" stopColor="#1e8cb8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#06223a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="240" fill="url(#pa03Bg)" />
          <rect width="360" height="240" fill="url(#pa03Glow1)" />
          <rect width="360" height="240" fill="url(#pa03Glow2)" />
          <path
            d="M 28,176 C 88,176 112,72 178,72 C 232,72 248,148 332,64"
            fill="none"
            stroke="#e8f9ff"
            strokeOpacity="0.86"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M 28,196 C 98,196 122,94 188,94 C 242,94 256,164 332,88"
            fill="none"
            stroke="#d4f4ff"
            strokeOpacity="0.36"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="178" cy="72" r="5" fill="#ffffff" />
          <circle cx="242" cy="116" r="3" fill="#e8f9ff" fillOpacity="0.75" />
          <circle cx="114" cy="136" r="3" fill="#e8f9ff" fillOpacity="0.75" />
        </svg>
      </div>
    );
  }

  return (
    <div className="process-art is-04" aria-hidden="true">
      <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pa04Bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0e266d" />
            <stop offset="50%" stopColor="#1a50d6" />
            <stop offset="100%" stopColor="#0b1d54" />
          </linearGradient>
          <radialGradient id="pa04Glow" cx="56%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#9ec2ff" stopOpacity="0.76" />
            <stop offset="42%" stopColor="#356ef0" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0e266d" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="240" fill="url(#pa04Bg)" />
        <rect width="360" height="240" fill="url(#pa04Glow)" />
        <rect
          x="116"
          y="54"
          width="128"
          height="132"
          rx="28"
          fill="#ffffff"
          fillOpacity="0.1"
          stroke="#dce8ff"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <rect
          x="140"
          y="78"
          width="80"
          height="84"
          rx="18"
          fill="#ffffff"
          fillOpacity="0.14"
          stroke="#eef4ff"
          strokeOpacity="0.62"
          strokeWidth="1"
        />
        <circle cx="180" cy="112" r="10" fill="#ffffff" fillOpacity="0.94" />
        <rect x="176" y="120" width="8" height="18" rx="4" fill="#ffffff" fillOpacity="0.94" />
      </svg>
    </div>
  );
}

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
      {/* (HOW WE BUILD) — Visual principle articles on mobile / 4-up desktop grid */}
      <motion.section className="mobile-home-section mobile-home-chapter" {...revealProps}>
        <h2 className="mobile-section-heading">
          How we build things.
        </h2>
        <div className="mobile-process-track" role="region" aria-label="How we build">
          {STUDIO_PROCESS.map((item, idx) => (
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
                <ProcessArtwork step={item.step} />
              </div>
              <p className="mobile-process-body">{item.body}</p>
            </motion.article>
          ))}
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
