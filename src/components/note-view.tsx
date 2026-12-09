import { useEffect, useRef } from "react";
import { NOTES, findNote } from "../content/about";

export function NoteView({
  slug,
  onBack,
  onSelectNote,
}: {
  slug: string;
  onBack: () => void;
  onSelectNote: (slug: string) => void;
}) {
  const note = findNote(slug) ?? NOTES[0];
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) return;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      bar.style.width = `${(progress * 100).toFixed(2)}%`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [slug]);

  const others = NOTES.filter((item) => item.slug !== note.slug).slice(0, 3);

  return (
    <>
      <div className="reading-progress" ref={barRef} aria-hidden="true" />

      <article className="about-v2-page">
        <div className="about-v2-shell">
          <div className="ed-note-crumb">
            <button
              type="button"
              className="prod-crumb-link"
              onClick={onBack}
              data-cursor="Back"
            >
              ← WRITING
            </button>
            <span aria-hidden="true">/</span>
            <span>{note.date.toUpperCase()}</span>
          </div>

          <header className="ed-article-head">
            <h1 className="ed-article-h1">{note.title}</h1>
            <p className="ed-article-lede">{note.excerpt}</p>
          </header>

          <section className="about-v2-two ed-article-grid">
            <aside className="ed-article-meta">
              <span className="about-v2-label">PUBLISHED</span>
              <span className="ed-meta-val">{note.date}</span>
              <span className="about-v2-label" style={{ marginTop: "1.25rem" }}>READING TIME</span>
              <span className="ed-meta-val">{note.reading}</span>
            </aside>

            <div className="ed-article-prose">
              {note.body.map((paragraph: string) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="ed-list-section" aria-label="Keep reading">
            <div className="about-v2-label">(KEEP READING)</div>
            <ul className="ed-notes-list">
              {others.map((item, idx) => (
                <li key={item.slug} className="ed-note-item">
                  <a
                    href={`#/writing/${item.slug}`}
                    className="ed-note-row"
                    onClick={(event) => {
                      event.preventDefault();
                      onSelectNote(item.slug);
                    }}
                    data-cursor="Read"
                  >
                    <span className="ed-note-num">{String(idx + 1).padStart(2, "0")}</span>
                    <div className="ed-note-main">
                      <span className="ed-note-title">{item.title}</span>
                      <p className="ed-note-excerpt">{item.excerpt}</p>
                    </div>
                    <div className="ed-note-meta">
                      <span>{item.date}</span>
                      <span>{item.reading}</span>
                    </div>
                    <span className="ed-note-arrow" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </article>
    </>
  );
}
