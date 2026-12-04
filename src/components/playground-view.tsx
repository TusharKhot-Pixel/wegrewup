import { PageHead } from "./page-head";
import { CardDeck } from "./card-deck";

export function PlaygroundView() {
  return (
    <div className="about-playground">
      <div className="about-shell page-shell">
        <PageHead
          eyebrow="PLAYGROUND"
          title={
            <>
              Things built to find out{" "}
              <span className="font-serif-italic">what happens</span>.
            </>
          }
          lede="No briefs, no clients. Interactive models, physical systems, and interface experiments built from curiosity."
        />

        <div className="page-body" style={{ overflow: "visible" }}>
          <CardDeck />
        </div>
      </div>
    </div>
  );
}
