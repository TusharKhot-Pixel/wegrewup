import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "./brand-icon";

/* ------------------------------------------------------------------ startup
   6-stage sculptural studio boot reveal:
   1. Pearl-White Circle
   2. Graphite-Obsidian Pill
   3. Coral-Rose Twin Stacked Pills
   4. Pearl-White Rounded Square (Squircle)
   5. Wide Architectural Rectangle
   6. Full-bleed dissolve into the live canvas
   Each morph fires a diagonal specular light-trace sweep & edge aura.
   --------------------------------------------------------------------------- */

function RollingLabel({ text }: { text: string }) {
  const prevTextRef = useRef(text);
  const [pair, setPair] = useState<{ prev: string | null; curr: string; key: number }>({
    prev: null,
    curr: text,
    key: 0,
  });

  useEffect(() => {
    if (text === prevTextRef.current) return;
    const prev = prevTextRef.current;
    prevTextRef.current = text;
    setPair((p) => ({ prev, curr: text, key: p.key + 1 }));
  }, [text]);

  if (pair.prev === null) {
    return (
      <span className="about-boot-label is-right" aria-label={pair.curr}>
        {pair.curr}
      </span>
    );
  }

  const maxLen = Math.max(pair.prev.length, pair.curr.length);
  let prefixOk = true;
  const sameMask = Array.from({ length: maxLen }, (_, idx) => {
    prefixOk = prefixOk && pair.prev![idx] !== undefined && pair.prev![idx] === pair.curr[idx];
    return prefixOk;
  });

  return (
    <span className="about-boot-label is-right" aria-label={pair.curr}>
      <span key={pair.key} className="about-boot-roll is-anim" aria-hidden="true">
        <span className="about-boot-roll-a">
          {[...pair.prev].map((ch, idx) => (
            <i
              key={`a-${idx}`}
              className={sameMask[idx] ? "is-same" : undefined}
              style={{ "--d": `${idx * 20}ms` } as React.CSSProperties}
            >
              {ch}
            </i>
          ))}
        </span>
        <span className="about-boot-roll-b">
          {[...pair.curr].map((ch, idx) => (
            <i
              key={`b-${idx}`}
              className={sameMask[idx] ? "is-same" : undefined}
              style={{ "--d": `${idx * 20}ms` } as React.CSSProperties}
            >
              {ch}
            </i>
          ))}
        </span>
      </span>
    </span>
  );
}

const RIGHT_WORDS = ["Software", "Aesthetic", "Tactile", "Design", "wegrewup", "wegrewup"];

export function BootReveal({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState(1);
  const [leaving, setLeaving] = useState(false);
  const [skipped, setSkipped] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  });
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setSkipped(true);
      onDone();
      return;
    }

    const push = (fn: () => void, ms: number) =>
      timers.current.push(window.setTimeout(fn, ms));

    // 6-stage rhythmic morph: Circle -> Pill -> Stacked Pills -> Square -> Rectangle -> Fullscreen
    push(() => setStage(2), 780);
    push(() => setStage(3), 1560);
    push(() => setStage(4), 2380);
    push(() => setStage(5), 3160);
    push(() => setStage(6), 3920);
    push(() => setLeaving(true), 4560);
    push(() => onDone(), 5220);

    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, [onDone]);

  if (skipped) return null;

  const rightWord = RIGHT_WORDS[Math.min(stage - 1, RIGHT_WORDS.length - 1)];

  return (
    <div
      className={`about-boot${leaving ? " is-leaving" : ""}`}
      data-stage={stage}
      style={{ "--boot-step": stage } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="about-boot-box">
        {/* Dual sculptural lobes that fuse for Circle/Pill/Square/Rect and split cleanly for Stacked Twin Pills */}
        <div className="about-boot-lobe is-top">
          <span key={`trace-top-${stage}`} className="about-boot-light-trace" />
        </div>
        <div className="about-boot-lobe is-bottom">
          <span key={`trace-bot-${stage}`} className="about-boot-light-trace" />
        </div>

        {/* Luminous perimeter light-trace aura pulse on every morph */}
        <span key={`aura-${stage}`} className="about-boot-trace-aura" />

        <span className="about-boot-label is-left">
          <span className="about-boot-logo-mark">
            <BrandIcon size={22} />
          </span>
        </span>

        <RollingLabel text={rightWord} />
      </div>
    </div>
  );
}
