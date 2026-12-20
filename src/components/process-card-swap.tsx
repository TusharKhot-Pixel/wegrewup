import { useCallback, useEffect, useRef, useState } from "react";
import type { ProcessStep } from "../content/about";

interface ProcessCardSwapProps {
  items: ProcessStep[];
  auto?: boolean;
  every?: number;
}

function rubberBand(d: number, max = 150) {
  return max * Math.tanh(d / max);
}

const CARD_TONES: Record<string, { label: string; bg: string; fg: string; muted: string; pillBg: string; pillFg: string; border: string }> = {
  "01": {
    label: "Feeling",
    bg: "#161618",
    fg: "#f4f4f5",
    muted: "rgba(244, 244, 245, 0.72)",
    pillBg: "#f4f4f5",
    pillFg: "#111113",
    border: "rgba(255, 255, 255, 0.16)",
  },
  "02": {
    label: "Simplicity",
    bg: "#152e20",
    fg: "#effaf2",
    muted: "rgba(239, 250, 242, 0.74)",
    pillBg: "#d9f5e1",
    pillFg: "#0f2217",
    border: "rgba(217, 245, 225, 0.22)",
  },
  "03": {
    label: "Craft",
    bg: "#0b3a58",
    fg: "#eef9ff",
    muted: "rgba(238, 249, 255, 0.76)",
    pillBg: "#bceeff",
    pillFg: "#062844",
    border: "rgba(188, 238, 255, 0.26)",
  },
  "04": {
    label: "Privacy",
    bg: "#1a50d6",
    fg: "#ffffff",
    muted: "rgba(255, 255, 255, 0.82)",
    pillBg: "#ffffff",
    pillFg: "#0e266d",
    border: "rgba(255, 255, 255, 0.28)",
  },
};

export function ProcessCardSwap({ items, auto = false, every = 4 }: ProcessCardSwapProps) {
  const [order, setOrder] = useState<string[]>(() => items.map((item) => item.step));
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState(false);

  const grabRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    startTime: number;
  } | null>(null);

  const swap = useCallback(() => {
    setOrder((prev) => (prev.length > 1 ? [...prev.slice(1), prev[0]] : prev));
  }, []);

  useEffect(() => {
    if (!auto || hovered || drag) return;
    const ms = Math.max(1.5, every) * 1000;
    const id = window.setInterval(() => {
      if (!document.hidden) swap();
    }, ms);
    return () => window.clearInterval(id);
  }, [auto, every, hovered, drag, swap]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const g = grabRef.current;
      if (!g) return;
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      setDrag({ id: g.id, x: rubberBand(dx), y: rubberBand(dy) });
    };

    const finish = (e: PointerEvent) => {
      const g = grabRef.current;
      if (!g) return;
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const far = Math.hypot(dx, dy);
      const dt = Math.max(1, performance.now() - g.startTime);
      grabRef.current = null;
      setDrag(null);
      if (far < 6 || far > 65 || (far / dt > 0.55 && far > 22)) {
        swap();
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, [swap]);

  const byStep = new Map(items.map((item) => [item.step, item]));
  const frontStep = order[0];
  const frontIndex = items.findIndex((i) => i.step === frontStep);

  return (
    <div
      className="csw-wrap"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="csw-stage" role="region" aria-label="How we build cards">
        {order.map((stepId, k) => {
          const item = byStep.get(stepId);
          if (!item) return null;
          const isFront = k === 0;
          const isDragging = drag?.id === stepId;
          const tone = CARD_TONES[stepId] ?? CARD_TONES["01"];

          const transform = isDragging
            ? `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${drag.x * 0.05}deg)`
            : `translate3d(${k * 24}px, ${-k * 20}px, ${-k * 64}px) skewY(5deg)`;

          return (
            <article
              key={stepId}
              className="csw-card"
              data-front={isFront ? "true" : "false"}
              data-dragging={isDragging ? "true" : "false"}
              style={{
                zIndex: order.length - k,
                transform,
                transition: isDragging ? "none" : undefined,
                ["--csw-slab" as string]: tone.bg,
                ["--csw-fg" as string]: tone.fg,
                ["--csw-muted" as string]: tone.muted,
                ["--csw-pill-bg" as string]: tone.pillBg,
                ["--csw-pill-fg" as string]: tone.pillFg,
                ["--csw-ring" as string]: tone.border,
              }}
              onPointerDown={(e) => {
                if (!isFront) return;
                grabRef.current = {
                  id: stepId,
                  startX: e.clientX,
                  startY: e.clientY,
                  startTime: performance.now(),
                };
                setDrag({ id: stepId, x: 0, y: 0 });
              }}
              onClick={() => {
                if (!isFront) swap();
              }}
            >
              <div className="csw-inner">
                <div className="csw-top">
                  <span className="csw-num">{item.step}</span>
                  <h3 className="csw-title">{item.title}</h3>
                  <p className="csw-body">{item.body}</p>
                </div>
                <span className="csw-tag">{tone.label}</span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="csw-footer">
        <span className="csw-hint">Tap or drag card</span>
        <span className="csw-counter">
          {String((frontIndex >= 0 ? frontIndex : 0) + 1).padStart(2, "0")} /{" "}
          {String(items.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
