import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT } from "../content/about";
import { MiniMac } from "./mini-mac";

interface DeveloperProfileCardProps {
  copied: boolean;
  onCopyEmail: () => void;
  onOpenProject: (slug: string) => void;
  onOpenPlayground: () => void;
  onPlayClick: () => void;
}

export function DeveloperProfileCard({
  copied,
  onCopyEmail,
  onOpenProject,
  onOpenPlayground,
  onPlayClick,
}: DeveloperProfileCardProps) {
  const isReduced = useReducedMotion();
  const [curious, setCurious] = useState(false);
  const [hoverCard, setHoverCard] = useState<"products" | "interfaces" | null>(null);
  const [emailTooltipOpen, setEmailTooltipOpen] = useState(false);

  return (
    <div className="about-intro about-dev-card">
      <MiniMac />

      <h2 className="about-stage-heading about-signature-heading">
        {ABOUT.intro.heading}
      </h2>

      <p>
        I&apos;m an independent designer. I build{" "}
        <span
          className="about-keyword-wrap"
          onMouseEnter={() => setHoverCard("products")}
          onMouseLeave={() => setHoverCard(null)}
          onPointerEnter={() => setHoverCard("products")}
          onPointerLeave={() => setHoverCard(null)}
        >
          <button
            type="button"
            className="about-curious"
            onFocus={() => setHoverCard("products")}
            onBlur={() => setHoverCard(null)}
            onClick={() => onOpenProject("dote")}
            data-cursor="Preview"
          >
            products
          </button>
          <AnimatePresence>
            {hoverCard === "products" ? (
              <motion.span
                className="about-hover-card is-products"
                initial={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 10, scale: 0.92, rotate: -7 }
                }
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1, rotate: -4 }
                }
                exit={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scale: 0.94, rotate: -6 }
                }
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
              >
                <span className="about-hover-card-top">
                  <span className="about-hover-dot" />
                  <span>DOTe · Android File Manager</span>
                </span>
                <span className="about-hover-card-chart">
                  <i style={{ height: "42%" }} />
                  <i style={{ height: "68%" }} />
                  <i style={{ height: "54%" }} />
                  <i style={{ height: "88%" }} />
                  <i style={{ height: "72%" }} />
                </span>
                <span className="about-hover-card-foot">
                  Local, cloud &amp; network · Private vault
                </span>
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>{" "}
        and{" "}
        <span
          className="about-keyword-wrap"
          onMouseEnter={() => setHoverCard("interfaces")}
          onMouseLeave={() => setHoverCard(null)}
          onPointerEnter={() => setHoverCard("interfaces")}
          onPointerLeave={() => setHoverCard(null)}
        >
          <button
            type="button"
            className="about-curious"
            onFocus={() => setHoverCard("interfaces")}
            onBlur={() => setHoverCard(null)}
            onClick={() => onOpenProject("wegrewup")}
            data-cursor="Preview"
          >
            interfaces
          </button>
          <AnimatePresence>
            {hoverCard === "interfaces" ? (
              <motion.span
                className="about-hover-card is-interfaces"
                initial={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 10, scale: 0.92, rotate: 7 }
                }
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1, rotate: 4 }
                }
                exit={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scale: 0.94, rotate: 6 }
                }
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
              >
                <span className="about-hover-card-hero">
                  <strong>wegrewup.design</strong>
                  <span>48 tactile software artifacts</span>
                </span>
                <span className="about-hover-card-pills">
                  <span>Spring</span>
                  <span>WebGL</span>
                  <span>Audio</span>
                </span>
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>{" "}
        with curiosity and a healthy obsession.
      </p>

      <p>{ABOUT.intro.paragraphs[1]}</p>

      <p>
        {ABOUT.intro.paragraphs[2]}{" "}
        <button
          type="button"
          className="about-curious"
          aria-expanded={curious}
          onClick={() => setCurious((value) => !value)}
        >
          {ABOUT.intro.curious}
        </button>
      </p>

      <div className={`about-curious-grid${curious ? " is-open" : ""}`} aria-hidden={!curious}>
        <div className="about-curious-grid-inner">
          <span className="about-curious-note">{ABOUT.intro.curiousNote}</span>
        </div>
      </div>

      <div className="about-intro-social-row" aria-label="Connect">
        <a
          href="https://www.linkedin.com/in/tusharkhot/"
          target="_blank"
          rel="noreferrer"
          className="about-intro-icon-btn"
          aria-label="LinkedIn"
          data-cursor="Open"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="4" />
            <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
          </svg>
        </a>
        <span className="about-intro-sep" aria-hidden="true">
          ·
        </span>
        <a
          href="https://x.com/tusharkhot"
          target="_blank"
          rel="noreferrer"
          className="about-intro-icon-btn"
          aria-label="Twitter / X"
          data-cursor="Open"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
        <span className="about-intro-sep" aria-hidden="true">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenPlayground}
          className="about-intro-icon-btn"
          aria-label="Playground"
          data-cursor="Open"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
        </button>
        <span className="about-intro-sep" aria-hidden="true">
          ·
        </span>
        <span
          className="about-intro-email-wrap"
          onMouseEnter={() => setEmailTooltipOpen(true)}
          onMouseLeave={() => setEmailTooltipOpen(false)}
          onPointerEnter={() => setEmailTooltipOpen(true)}
          onPointerLeave={() => setEmailTooltipOpen(false)}
        >
          <AnimatePresence>
            {emailTooltipOpen || copied ? (
              <motion.span
                key={copied ? "copied" : "copy"}
                className="about-intro-tooltip"
                initial={{ opacity: 0, y: 4, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 3, scale: 0.94 }}
                transition={{ duration: 0.14 }}
                role="status"
              >
                {copied ? "Copied" : "Click to copy"}
              </motion.span>
            ) : null}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              onCopyEmail();
            }}
            onFocus={() => setEmailTooltipOpen(true)}
            onBlur={() => setEmailTooltipOpen(false)}
            className="about-intro-icon-btn"
            aria-label={`Copy email (${ABOUT.email})`}
            data-cursor="Copy"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2.5" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </button>
        </span>
      </div>
    </div>
  );
}
