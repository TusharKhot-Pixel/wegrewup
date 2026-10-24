import { useEffect, useRef } from "react";
import { NOTES, findNote } from "../content/about";
import { PageHead } from "./page-head";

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

  // Reading progress along the top of the page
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

      <div className="about-shell page-shell">
        <div style={{ paddingTop: "2.5rem" }}>
          <button
            type="button"
            className="about-article-back-pill"
            onClick={onBack}
            data-cursor="Back"
          >
            <span aria-hidden="true">←</span> BACK TO WRITING
          </button>
        </div>

        <PageHead
          eyebrow={`${note.date} · ${note.reading}`}
          title={note.title}
          lede={note.excerpt}
        />

        <div className="page-body">
          <article className="prose">
            {note.body.map((paragraph: string) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>

          <div style={{ marginTop: "4rem", borderTop: "0.5px solid var(--ab-hair)", paddingTop: "2.5rem" }}>
            <p className="page-eyebrow" style={{ marginBottom: "1.5rem" }}>Keep reading</p>
            <ul className="notes-list">
              {others.map((item) => (
                <li key={item.slug}>
                  <a
                    href={`#/writing/${item.slug}`}
                    className="note-row"
                    onClick={(event) => {
                      event.preventDefault();
                      onSelectNote(item.slug);
                    }}
                    data-cursor="Read"
                  >
                    <span className="note-date">{item.date}</span>
                    <span>
                      <span className="note-title">{item.title}</span>
                      <p className="note-excerpt">{item.excerpt}</p>
                    </span>
                    <span className="note-reading">{item.reading}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
