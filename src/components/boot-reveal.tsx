import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ startup
   An original reveal in the same motion language as the reference I was shown: a
   small mark in the middle of the screen that grows through stages and finally
   covers the viewport, with two labels flanking it that step aside as it opens.
   Everything here is code-drawn, and no markup, copy or styling is taken from that
   site: the labels are this page's own monogram and city. */

/* The morph is 800ms with a symmetric ease (matching the reference's own
   --dur/.8s and cubic-bezier(.65,0,.35,1)), so each stage has to wait longer than
   that. At 420ms every stage cut the previous morph off mid-flight and the box
   never finished an ease, which is what made it lurch instead of glide. */
const STAGE_MS = 840;
const CLEAR_MS = 520;

export function BootReveal({
  onDone,
  left = "TK",
  right = "Mumbai",
}: {
  onDone: () => void;
  left?: string;
  right?: string;
}) {
  const [stage, setStage] = useState(1);
  const [leaving, setLeaving] = useState(false);
  const [skipped, setSkipped] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen =
        window.sessionStorage.getItem("site-booted") === "1" ||
        window.localStorage.getItem("site-booted") === "1";
      return Boolean(reduce || seen);
    } catch {
      return false;
    }
  });
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    /* Reduced motion, or a second visit in the same session, gets no reveal at all:
       the page is simply there. */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen =
        window.sessionStorage.getItem("site-booted") === "1" ||
        window.localStorage.getItem("site-booted") === "1";
      window.sessionStorage.setItem("site-booted", "1");
      window.localStorage.setItem("site-booted", "1");
    } catch {
      seen = false;
    }

    if (reduce || seen) {
      setSkipped(true);
      onDone();
      return;
    }

    const push = (fn: () => void, ms: number) =>
      timers.current.push(window.setTimeout(fn, ms));

    push(() => setStage(2), STAGE_MS);
    push(() => setStage(3), STAGE_MS * 2);
    push(() => setStage(4), STAGE_MS * 3);
    push(() => setStage(5), STAGE_MS * 4);
    push(() => {
      setLeaving(true);
      onDone();
    }, STAGE_MS * 4 + CLEAR_MS);

    return () => timers.current.forEach((id) => window.clearTimeout(id));
  }, [onDone]);

  if (skipped) return null;

  return (
    <div
      className={`about-boot${leaving ? " is-leaving" : ""}`}
      data-stage={stage}
      aria-hidden="true"
    >
      <div className="about-boot-box">
        <span className="about-boot-mark" />
        <span className="about-boot-label is-left">{left}</span>
        <span className="about-boot-label is-right">{right}</span>
      </div>
    </div>
  );
}
