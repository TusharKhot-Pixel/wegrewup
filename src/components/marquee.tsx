import type { CSSProperties } from "react";

export function Marquee({ items, speed = 30 }: { items: string[]; speed?: number }) {
  const line = items.join("   ·   ");
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" style={{ "--mq-dur": `${speed}s` } as CSSProperties}>
        <span className="marquee-run">{line}   ·   </span>
        <span className="marquee-run">{line}   ·   </span>
      </div>
    </div>
  );
}
