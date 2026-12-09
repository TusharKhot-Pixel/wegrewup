import { NOTES } from "../content/about";

export function WritingView({ onSelectNote }: { onSelectNote: (slug: string) => void }) {
  return (
    <article className="about-v2-page">
      <div className="about-v2-shell">
        <header className="about-v2-hero">
          <h1 className="about-v2-h1">Writing</h1>
        </header>

        <section className="about-v2-two" aria-label="About these notes">
          <div className="about-v2-label">({String(NOTES.length).padStart(2, "0")} NOTES)</div>
          <p className="about-v2-manifesto">
            Thinking out loud, mostly about craft. Short pieces written while working — drafts of
            opinions rather than conclusions.
          </p>
        </section>

        <section className="ed-list-section" aria-label="All notes">
          <div className="about-v2-label">(ARCHIVE)</div>
          <ul className="ed-notes-list">
            {NOTES.map((note, idx) => (
              <li key={note.slug} className="ed-note-item">
                <a
                  href={`#/writing/${note.slug}`}
                  className="ed-note-row"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectNote(note.slug);
                  }}
                  data-cursor="Read"
                >
                  <span className="ed-note-num">{String(idx + 1).padStart(2, "0")}</span>
                  <div className="ed-note-main">
                    <span className="ed-note-title">{note.title}</span>
                    <p className="ed-note-excerpt">{note.excerpt}</p>
                  </div>
                  <div className="ed-note-meta">
                    <span>{note.date}</span>
                    <span>{note.reading}</span>
                  </div>
                  <span className="ed-note-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
