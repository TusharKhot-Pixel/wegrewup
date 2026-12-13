import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ABOUT_PROJECTS } from "../content/about";
import { APP_HOME_VISUALS, SparseAppMosaic } from "./mobile-apps-bento";

interface DesktopAppsShowcaseProps {
  onOpenApp: (slug: string) => void;
  onOpenApps: () => void;
}

export function DesktopAppsShowcase({
  onOpenApp,
  onOpenApps,
}: DesktopAppsShowcaseProps) {
  const isReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [revealedSet, setRevealedSet] = useState<Set<number>>(() => new Set([0]));
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const observers: IntersectionObserver[] = [];

    itemRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIdx(idx);
              setRevealedSet((prev) => {
                if (prev.has(idx)) return prev;
                const next = new Set(prev);
                next.add(idx);
                return next;
              });
            }
          });
        },
        { rootMargin: "-32% 0px -36% 0px", threshold: 0.05 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const activeProject = ABOUT_PROJECTS[activeIdx] ?? ABOUT_PROJECTS[0];

  const jumpToApp = (idx: number) => {
    const target = itemRefs.current[idx];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section className="desk-prod-section" aria-label="Selected apps">
      <div className="desk-prod-head-row">
        <h2 className="mobile-section-heading">Apps we build.</h2>
        <button
          type="button"
          className="mobile-cta-link home-ed-head-action"
          onClick={onOpenApps}
        >
          Open Apps view →
        </button>
      </div>

      <div className="desk-prod-split">
        <div className="desk-prod-left">
          <div className="desk-prod-index-bar" role="tablist" aria-label="Apps list">
            {ABOUT_PROJECTS.map((item, idx) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                className={`desk-prod-step${activeIdx === idx ? " is-active" : ""}`}
                onClick={() => jumpToApp(idx)}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.slug}
              className="desk-prod-active-copy"
              initial={isReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <a
                href={`#/apps/${activeProject.slug}`}
                className="desk-prod-title-link"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenApp(activeProject.slug);
                }}
              >
                {activeProject.company}
              </a>
              <p className="desk-prod-tagline">{activeProject.title}.</p>
              <button
                type="button"
                className="desk-prod-explore-btn"
                onClick={() => onOpenApp(activeProject.slug)}
              >
                Explore app ↗
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="desk-prod-right">
          {ABOUT_PROJECTS.map((project, idx) => {
            const visual = APP_HOME_VISUALS[project.slug] ?? APP_HOME_VISUALS.wegrewup;
            const revealed = Boolean(isReduced) || revealedSet.has(idx);

            return (
              <a
                key={project.slug}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={`#/apps/${project.slug}`}
                className={`desk-prod-visual-card${activeIdx === idx ? " is-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenApp(project.slug);
                }}
                aria-label={`Open ${project.company}`}
              >
                <div className="desk-prod-hero-frame">
                  <img
                    src={visual.heroSrc}
                    alt={project.company}
                    style={{ objectPosition: visual.heroPos ?? "center" }}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <SparseAppMosaic
                  slug={project.slug}
                  className="desk-prod-mosaic"
                  revealed={revealed}
                />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
