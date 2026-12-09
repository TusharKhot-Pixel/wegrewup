import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NOTES } from "../content/about";

const NOTE_TAGS: Record<string, string> = {
  "constraints-ship": "CRAFT",
  "motion-as-grammar": "MOTION",
  "systems-rot": "SYSTEMS",
  "reading-the-brief": "STUDIO",
};

export function WritingView({ onSelectNote }: { onSelectNote: (slug: string) => void }) {
  const isReduced = useReducedMotion();
  const [openSlug, setOpenSlug] = useState<string | null>(NOTES[0]?.slug ?? null);

  const toggleNote = (slug: string) => {
    setOpenSlug((curr) => (curr === slug ? null : slug));
  };

  return (
    <article className="about-v2-page">
      <div className="about-v2-shell">
        <header className="about-v2-hero">
          <h1 className="about-v2-h1">Writing</h1>
        </header>

        <section className="about-v2-two" aria-label="About these notes">
          <div className="about-v2-label">({String(NOTES.length).padStart(2, "0")} NOTES)</div>
          <p className="about-v2-manifesto">
            Thinking out loud, mostly about craft. Short essays written while building — tap any
            note to read it right here.
          </p>
        </section>

        <section className="ed-list-section" aria-label="All notes">
          <div className="about-v2-label">(ARCHIVE)</div>
          <ul className="ed-notes-list">
            {NOTES.map((note, idx) => {
              const isOpen = openSlug === note.slug;
              const tag = NOTE_TAGS[note.slug] ?? "NOTE";

              return (
                <li key={note.slug} className={`ed-note-item${isOpen ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="ed-note-row ed-note-trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggleNote(note.slug)}
                  >
                    <span className="ed-note-num">{String(idx + 1).padStart(2, "0")}</span>
                    <div className="ed-note-main">
                      <div className="ed-note-kicker-row">
                        <span className="ed-note-tag">{tag}</span>
                        <span className="ed-note-inline-meta">
                          {note.date} · {note.reading}
                        </span>
                      </div>
                      <span className="ed-note-title">{note.title}</span>
                      {!isOpen ? <p className="ed-note-excerpt">{note.excerpt}</p> : null}
                    </div>
                    <span className={`ed-note-plus${isOpen ? " is-open" : ""}`} aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key={`${note.slug}-body`}
                        className="ed-note-drawer"
                        initial={isReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={
                          isReduced
                            ? { opacity: 1 }
                            : {
                                opacity: 1,
                                height: "auto",
                                transition: {
                                  height: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
                                  opacity: { duration: 0.28, delay: 0.08 },
                                },
                              }
                        }
                        exit={
                          isReduced
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                height: 0,
                                transition: {
                                  opacity: { duration: 0.15 },
                                  height: { duration: 0.32, ease: [0.4, 0, 0.2, 1] },
                                },
                              }
                        }
                      >
                        <div className="ed-note-drawer-inner">
                          <div className="ed-note-drawer-aside">
                            <span className="about-v2-label">{note.date}</span>
                            <span className="ed-note-drawer-read">{note.reading} read</span>
                          </div>
                          <div className="ed-note-drawer-prose">
                            <p className="ed-note-pull">{note.excerpt}</p>
                            {note.body.map((paragraph) => (
                              <p key={paragraph}>{paragraph}</p>
                            ))}
                            <div className="ed-note-drawer-foot">
                              <button
                                type="button"
                                className="ed-note-standalone"
                                onClick={() => onSelectNote(note.slug)}
                              >
                                Open standalone view ↗
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </article>
  );
}
