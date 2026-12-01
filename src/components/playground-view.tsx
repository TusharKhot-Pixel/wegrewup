import { PageHead } from "./page-head";
import { Marquee } from "./marquee";
import { CardDeck } from "./card-deck";

export function PlaygroundView() {
  return (
    <div className="about-playground">
      <div className="about-shell page-shell">
        <PageHead
          eyebrow="PLAYGROUND"
          title="Things built to find out what happens."
          lede="No briefs, no clients. Interactive models, physical systems, and design craft designing with uncommon care."
        />

        <div className="page-body" style={{ overflow: "visible" }}>
          <CardDeck />
        </div>
      </div>

      <Marquee
        items={["Canvas", "CSS", "Motion", "SVG", "DOM", "Pointer"]}
        speed={30}
      />
    </div>
  );
}
