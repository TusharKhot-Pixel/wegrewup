import type { CSSProperties } from "react";
import { EXPERIMENTS } from "../content/about";
import { PageHead } from "./page-head";
import { Marquee } from "./marquee";

export function PlaygroundView() {
  return (
    <div>
      <div className="about-shell page-shell">
        <PageHead
          eyebrow={`${EXPERIMENTS.length} experiments`}
          title="Things built to find out what happens."
          lede="No briefs, no clients. Each of these started as a question about how something should behave, and ended as code."
        />

        <div className="page-body">
          <div className="exp-grid">
            {EXPERIMENTS.map((item) => (
              <div className="exp-card" key={item.title}>
                <div
                  className="exp-art"
                  style={{ "--cover-hue": String(item.tone) } as CSSProperties}
                  aria-hidden="true"
                >
                  <span className="exp-dial" />
                  <span className="exp-bar" />
                </div>
                <p className="exp-kind">{item.kind}</p>
                <h2 className="exp-title">{item.title}</h2>
                <p className="exp-body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Marquee
        items={["Canvas", "CSS", "Motion", "SVG", "DOM", "Pointer"]}
        speed={30}
      />
    </div>
  );
}
