import { useEffect, useState, useCallback, useRef } from "react";

export type SectionItem = {
  id: string;
  label: string;
};

interface ScrollSectionNavProps {
  sections: SectionItem[];
}

export function ScrollSectionNav({ sections }: ScrollSectionNavProps) {
  const [visible, setVisible] = useState(false);
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || "");
  const [isHovered, setIsHovered] = useState(false);
  const isClickingRef = useRef(false);

  useEffect(() => {
    if (sections.length === 0) return;

    const checkScroll = () => {
      // 1. Visibility check: appears when user scrolls past retro tv hero area
      const tv = document.querySelector(".about-article-tv-hero");
      const body = document.querySelector(".about-article-body");
      if (tv && body) {
        const tvRect = tv.getBoundingClientRect();
        const bodyRect = body.getBoundingClientRect();
        // Visible when retro tv bottom has scrolled past the top (around navbar bottom)
        // and we have not scrolled completely past the article body
        const pastTv = tvRect.bottom < 150;
        const beforeEnd = bodyRect.bottom > 80;
        setVisible(pastTv && beforeEnd);
      } else {
        setVisible(window.scrollY > 450);
      }

      // If user recently clicked a section, don't immediately overwrite with scroll calculation
      if (isClickingRef.current) return;

      // 2. Active section tracking: find which section header is currently in the reading line
      let current = sections[0]?.id;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 250) {
            current = section.id;
          }
        }
      }
      if (current) {
        setActiveId(current);
      }
    };

    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    checkScroll();

    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [sections]);

  const handleSelect = useCallback((id: string, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveId(id);
    isClickingRef.current = true;
    window.setTimeout(() => {
      isClickingRef.current = false;
    }, 800);

    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 84;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }, []);

  if (sections.length === 0) return null;

  return (
    <nav
      className={`scroll-section-nav ${visible ? "is-visible" : ""} ${isHovered ? "is-hovered" : ""}`}
      aria-label="Article sections"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <ul className="scroll-section-list">
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id} className="scroll-section-wrapper">
              <button
                type="button"
                className={`scroll-section-item ${isActive ? "is-active" : ""}`}
                onClick={(e) => handleSelect(section.id, e)}
                data-cursor="Select"
                aria-current={isActive ? "true" : undefined}
                title={section.label}
              >
                <span className="scroll-section-line" aria-hidden="true" />
                <span className="scroll-section-label">{section.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
