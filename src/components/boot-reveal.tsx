import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "./brand-icon";

/* ------------------------------------------------------------------ startup
   5-stage VoidwareLabs-style boot reveal:
   - Center aperture grows step-by-step from a compact rounded orb to full-bleed
   - Left side displays our BrandIcon performing a 3D Y-axis spin synced to each step
   - Right side performs VoidwareLabs's blurred character-by-character vertical roll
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
              style={{ "--d": `${idx * 22}ms` } as React.CSSProperties}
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
              style={{ "--d": `${idx * 22}ms` } as React.CSSProperties}
            >
              {ch}
            </i>
          ))}
        </span>
      </span>
    </span>
  );
}

const RIGHT_WORDS = ["Software", "Aesthetic", "Design", "Design", "Design"];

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

    // Exact VoidwareLabs timing rhythm (1.0s, 1.9s, 2.7s, 3.45s, 4.4s -> fade out)
    push(() => setStage(2), 1000);
    push(() => setStage(3), 1900);
    push(() => setStage(4), 2700);
    push(() => setStage(5), 3450);
    push(() => setLeaving(true), 4350);
    push(() => onDone(), 5080);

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
        <div className="about-boot-clip">
          <div className="about-boot-backdrop" aria-hidden="true">
            <span className="about-boot-grad is-a" />
            <span className="about-boot-grad is-b" />
            <span className="about-boot-grad is-c" />
          </div>
        </div>

        <span className="about-boot-label is-left">
          <span className="about-boot-logo-3d">
            <BrandIcon size={32} />
          </span>
        </span>

        <RollingLabel text={rightWord} />
      </div>
    </div>
  );
}
