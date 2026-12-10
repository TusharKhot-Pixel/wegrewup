import type { ReactNode } from "react";

export type NextPageBannerProps = {
  href: string;
  kicker: string;
  title: string;
  iconSlot?: ReactNode;
  onNavigate: () => void;
};

export function NextPageBanner({
  href,
  kicker,
  title,
  iconSlot,
  onNavigate,
}: NextPageBannerProps) {
  return (
    <a
      href={href}
      className="about-v2-next"
      onClick={(event) => {
        event.preventDefault();
        onNavigate();
      }}
      data-cursor={title}
    >
      <div className="about-v2-next-inner">
        <div className="about-v2-next-left">
          <span className="about-v2-label">{kicker}</span>
          <div className="about-v2-next-title-row">
            <span className="about-v2-next-title">{title}</span>
            {iconSlot ? <span className="about-v2-next-icon">{iconSlot}</span> : null}
          </div>
        </div>
        <span className="about-v2-next-arrow" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
            <path
              d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </a>
  );
}
