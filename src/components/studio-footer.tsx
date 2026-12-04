import { ABOUT } from "../content/about";
import { BrandIcon } from "./brand-icon";

interface StudioFooterProps {
  onNavigate: (
    target: "home" | "work" | "about" | "writing" | "playground" | "contact" | "privacy" | "terms",
  ) => void;
}

export function StudioFooter({ onNavigate }: StudioFooterProps) {
  const links: Array<{
    label: string;
    target: "home" | "work" | "about" | "writing" | "playground" | "contact";
    href: string;
  }> = [
    { label: "Home", target: "home", href: "#/" },
    { label: "Work", target: "work", href: "#/work" },
    { label: "About", target: "about", href: "#/about" },
    { label: "Writing", target: "writing", href: "#/writing" },
    { label: "Playground", target: "playground", href: "#/playground" },
    { label: "Contact", target: "contact", href: "#/contact" },
  ];

  return (
    <footer className="studio-footer">
      <div className="about-shell studio-footer-inner">
        <div className="studio-footer-top">
          <div className="studio-footer-brand">
            <span className="studio-footer-mark">
              <BrandIcon size={20} />
              <span>wegrewup</span>
            </span>
            <h2 className="studio-footer-cta">
              Have something{" "}
              <span className="font-serif-italic">worth building</span>?
            </h2>
            <a className="studio-footer-email" href={`mailto:${ABOUT.email}`}>
              {ABOUT.email}
            </a>
          </div>

          <div className="studio-footer-cols">
            <div className="studio-footer-col">
              <p className="contact-label">Navigate</p>
              <ul className="studio-footer-links">
                {links.map((item) => (
                  <li key={item.target}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.target);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="studio-footer-col">
              <p className="contact-label">Elsewhere</p>
              <ul className="studio-footer-links">
                {ABOUT.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer">
                      {s.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="studio-footer-bottom">
          <p className="studio-footer-copy">© 2026 wegrewup. All rights reserved.</p>
          <div className="studio-footer-legal">
            <a
              href="#/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("privacy");
              }}
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("terms");
              }}
            >
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
