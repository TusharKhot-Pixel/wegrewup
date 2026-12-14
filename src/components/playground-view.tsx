import { CardDeck } from "./card-deck";
import { NextPageBanner } from "./next-page-banner";

const VERTICAL_RULER_MARKS = Array.from({ length: 14 }, (_, i) => i + 1);
const HORIZONTAL_RULER_MARKS = Array.from({ length: 19 }, (_, i) => i + 1);

function PlaygroundDraftingMat() {
  return (
    <div className="pg-drafting-mat" aria-hidden="true">
      {/* Base fine millimeter cutting-mat grid via pure SVG pattern */}
      <svg className="pg-mat-grid-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="pg-subgrid-20" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeOpacity="0.08"
            />
          </pattern>
          <pattern id="pg-grid-100" width="100" height="100" patternUnits="userSpaceOnUse">
            <rect width="100" height="100" fill="url(#pg-subgrid-20)" />
            <path
              d="M 100 0 L 0 0 0 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeOpacity="0.16"
            />
            <path
              d="M 96 0 L 104 0 M 100 -4 L 100 4 M -4 0 L 4 0 M 0 -4 L 0 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.24"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pg-grid-100)" />
      </svg>

      {/* Center matte focus plate softening the grid directly beneath the deck */}
      <div className="pg-mat-center-plate" />

      {/* Left vertical ruler rail & protractor arc */}
      <div className="pg-mat-rail pg-mat-rail-left">
        <svg viewBox="0 0 180 640" className="pg-mat-rail-svg" fill="none">
          <line x1="88" y1="0" x2="88" y2="640" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          {VERTICAL_RULER_MARKS.map((num, idx) => {
            const y = 36 + idx * 42;
            return (
              <g key={num}>
                <line x1="74" y1={y} x2="88" y2={y} stroke="currentColor" strokeOpacity="0.34" strokeWidth="1" />
                <line x1="81" y1={y + 21} x2="88" y2={y + 21} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.8" />
                <text
                  x="67"
                  y={y + 3}
                  textAnchor="end"
                  fill="currentColor"
                  fillOpacity="0.34"
                  fontSize="9"
                  fontFamily="var(--ab-mono)"
                >
                  {num}
                </text>
              </g>
            );
          })}
          {/* Lower-left geometric compass/protractor arcs */}
          <circle cx="88" cy="552" r="96" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="88" cy="552" r="56" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.85" strokeDasharray="3 4" />
          <line x1="20" y1="620" x2="174" y2="466" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.85" />
        </svg>
      </div>

      {/* Right vertical ruler rail */}
      <div className="pg-mat-rail pg-mat-rail-right">
        <svg viewBox="0 0 180 640" className="pg-mat-rail-svg" fill="none">
          <line x1="92" y1="0" x2="92" y2="640" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          {VERTICAL_RULER_MARKS.map((num, idx) => {
            const y = 36 + idx * 42;
            return (
              <g key={num}>
                <line x1="92" y1={y} x2="106" y2={y} stroke="currentColor" strokeOpacity="0.34" strokeWidth="1" />
                <line x1="92" y1={y + 21} x2="99" y2={y + 21} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.8" />
                <text
                  x="113"
                  y={y + 3}
                  textAnchor="start"
                  fill="currentColor"
                  fillOpacity="0.34"
                  fontSize="9"
                  fontFamily="var(--ab-mono)"
                >
                  {num}
                </text>
              </g>
            );
          })}
          {/* Lower-right protractor corner marks */}
          <path d="M 14 552 A 78 78 0 0 1 92 474" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="12" y1="628" x2="160" y2="480" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.85" />
        </svg>
      </div>

      {/* Bottom horizontal millimeter scale bar */}
      <div className="pg-mat-bottom-ruler">
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className="pg-mat-bottom-svg" fill="none">
          <line x1="0" y1="14" x2="1200" y2="14" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
          {HORIZONTAL_RULER_MARKS.map((num, idx) => {
            const x = 60 + idx * 60;
            return (
              <g key={num}>
                <line x1={x} y1="14" x2={x} y2="26" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1" />
                <line x1={x - 30} y1="14" x2={x - 30} y2="20" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.8" />
                <line x1={x - 15} y1="14" x2={x - 15} y2="18" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.7" />
                <line x1={x + 15} y1="14" x2={x + 15} y2="18" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.7" />
                <text
                  x={x}
                  y="38"
                  textAnchor="middle"
                  fill="currentColor"
                  fillOpacity="0.34"
                  fontSize="9.5"
                  fontFamily="var(--ab-mono)"
                >
                  {num}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function PlaygroundView({ onOpenContact }: { onOpenContact: () => void }) {
  return (
    <div className="about-playground pg-fullscreen-root">
      <div className="pg-fullscreen-stage">
        <PlaygroundDraftingMat />

        {/* Centered Stage: Header + Compact Interactive CardDeck */}
        <div className="pg-fullscreen-center">
          <header className="pg-v2-head">
            <span className="about-v2-label">(PLAYGROUND)</span>
            <h1 className="pg-v2-h1">
              Things built to find out{" "}
              <span className="font-serif-italic">what happens</span>.
            </h1>
            <p className="pg-v2-lede">
              No briefs, no clients. Interactive models, physical systems, and free-floating
              experiments built from curiosity.
            </p>
          </header>

          <div className="pg-deck-stage">
            <CardDeck />
          </div>
        </div>
      </div>

      <NextPageBanner
        href="#/contact"
        kicker="NEXT PAGE"
        title="Contact"
        onNavigate={onOpenContact}
      />
    </div>
  );
}
