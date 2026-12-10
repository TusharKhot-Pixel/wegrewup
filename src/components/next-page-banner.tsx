import { useRef, type MouseEvent, type ReactNode } from "react";

export type NextPageBannerProps = {
  href: string;
  kicker: string;
  indexLabel?: string;
  routeHint?: string;
  title: string;
  description: string;
  ctaLabel: string;
  iconSlot?: ReactNode;
  onNavigate: () => void;
};

export function NextPageBanner({
  href,
  kicker,
  indexLabel,
  routeHint,
  title,
  description,
  ctaLabel,
  iconSlot,
  onNavigate,
}: NextPageBannerProps) {
  const cardRef = useRef<HTMLAnchorElement | null>(null);

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${Math.round(event.clientX - rect.left)}px`);
    el.style.setProperty("--my", `${Math.round(event.clientY - rect.top)}px`);
  };

  return (
    <a
      ref={cardRef}
      href={href}
      className="next-portal-card"
      onMouseMove={handleMouseMove}
      onClick={(event) => {
        event.preventDefault();
        onNavigate();
      }}
      data-cursor={title}
    >
      {/* Subtle studio dot-matrix surface lit softly by cursor spotlight */}
      <span className="next-portal-dots" aria-hidden="true" />
      <span className="next-portal-glow" aria-hidden="true" />

      <div className="next-portal-content">
        <div className="next-portal-meta">
          <span className="next-portal-kicker">
            <span className="next-portal-dot" aria-hidden="true" />
            <span>{kicker}</span>
            {indexLabel ? <span className="next-portal-index">{indexLabel}</span> : null}
          </span>
          {routeHint ? <span className="next-portal-route">{routeHint}</span> : null}
        </div>

        <div className="next-portal-main">
          <div className="next-portal-left">
            <div className="next-portal-heading-row">
              {iconSlot ? <span className="next-portal-icon">{iconSlot}</span> : null}
              <span className="next-portal-title-clip">
                <span className="next-portal-title next-portal-title-sans">{title}</span>
                <span className="next-portal-title next-portal-title-serif" aria-hidden="true">
                  {title}
                </span>
              </span>
            </div>
            <p className="next-portal-desc">{description}</p>
          </div>

          <span className="next-portal-cta">
            <span>{ctaLabel}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </a>
  );
}
