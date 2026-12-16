import type { ReactNode } from "react";
import { ABOUT_PROJECTS } from "../content/about";
import { NextPageBanner } from "./next-page-banner";
import { PILL_MEDIA, ProjectCapsuleGlyph } from "./pill-media";

interface AppsViewProps {
  desktopDock: ReactNode;
  onOpenApp: (slug: string) => void;
  onOpenAbout: () => void;
}

export function AppsView({ desktopDock, onOpenApp, onOpenAbout }: AppsViewProps) {
  return (
    <section
      className="apps-page"
      aria-label="Apps"
      style={{ viewTransitionName: "home-content" }}
    >
      {/* Desktop: clean studio monitor dock showcasing all interactive app capsules */}
      <div className="apps-desktop-stage">
        {desktopDock}
      </div>

      {/* Mobile: dedicated editorial Apps index with pill thumbnails, status, and concise rows */}
      <div className="apps-mobile-shell">
        <header className="apps-mobile-head">
          <div className="apps-mobile-kicker">
            <span>WEGREWUP</span>
            <span>{String(ABOUT_PROJECTS.length).padStart(2, "0")} APPS</span>
          </div>
          <h1 className="apps-mobile-title">Apps</h1>
          <p className="apps-mobile-subtitle">
            Calm, local-first software built by hand for Android and the web.
          </p>
          <div className="apps-mobile-divider" aria-hidden="true" />
        </header>

        <div className="apps-mobile-list" role="list">
          {ABOUT_PROJECTS.map((project) => {
            const media = PILL_MEDIA[project.slug] ?? PILL_MEDIA.wegrewup;
            const isLocked = project.slug !== "dote";

            if (isLocked) {
              return (
                <div
                  key={project.slug}
                  role="listitem"
                  aria-disabled="true"
                  className="apps-mobile-card is-locked"
                >
                  <div className="apps-mobile-pill is-locked" aria-hidden="true">
                    <img
                      src={media.src}
                      alt=""
                      style={{ objectPosition: media.pos ?? "center" }}
                      decoding="async"
                    />
                  </div>

                  <div className="apps-mobile-copy">
                    <div className="apps-mobile-title-row">
                      <h2 className="apps-mobile-name">Coming soon</h2>
                      <span className="apps-mobile-status">Locked</span>
                    </div>
                    <div className="apps-mobile-redacted" aria-hidden="true">
                      <span className="apps-redacted-bar is-wide" />
                      <span className="apps-redacted-bar is-short" />
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <a
                key={project.slug}
                href={`#/apps/${project.slug}`}
                role="listitem"
                className="apps-mobile-card"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenApp(project.slug);
                }}
              >
                <div className="apps-mobile-pill" aria-hidden="true">
                  <img
                    src={media.src}
                    alt=""
                    style={{ objectPosition: media.pos ?? "center" }}
                    decoding="async"
                  />
                  <span className="apps-mobile-pill-glyph">
                    <ProjectCapsuleGlyph slug={project.slug} />
                  </span>
                </div>

                <div className="apps-mobile-copy">
                  <div className="apps-mobile-title-row">
                    <h2 className="apps-mobile-name">{project.company}</h2>
                    {project.status ? (
                      <span className="apps-mobile-status">{project.status}</span>
                    ) : null}
                  </div>
                  <p className="apps-mobile-desc">{project.title}</p>
                </div>

                <span className="apps-mobile-arrow" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.5 8h9m0 0-3.5-3.5M12.5 8 9 11.5"
                      stroke="currentColor"
                      strokeWidth="1.45"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <NextPageBanner
        href="#/about"
        kicker="NEXT PAGE"
        title="About"
        onNavigate={onOpenAbout}
      />
    </section>
  );
}
