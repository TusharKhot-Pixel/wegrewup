import { NOTES } from "../content/about";
import { PageHead } from "./page-head";

export function WritingView({ onSelectNote }: { onSelectNote: (slug: string) => void }) {
  return (
    <div className="about-shell page-shell">
      <PageHead
        eyebrow={`${NOTES.length} notes`}
        title="Thinking out loud, mostly about craft."
        lede="Short pieces written while working, not after. They are drafts of opinions rather than conclusions."
      />

      <div className="page-body">
        <ul className="notes-list">
          {NOTES.map((note) => (
            <li key={note.slug}>
              <a
                href={`#/writing/${note.slug}`}
                className="note-row"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectNote(note.slug);
                }}
                data-cursor="Read"
              >
                <span className="note-date">{note.date}</span>
                <span>
                  <span className="note-title">{note.title}</span>
                  <p className="note-excerpt">{note.excerpt}</p>
                </span>
                <span className="note-reading">{note.reading}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
