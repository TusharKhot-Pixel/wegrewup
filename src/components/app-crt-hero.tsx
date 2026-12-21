import { useEffect, useState } from "react";
import { LiquidMetal, MeshGradient, NeuroNoise } from "@paper-design/shaders-react";
import { ProjectCapsuleGlyph } from "./pill-media";

interface AppCrtHeroProps {
  slug?: string;
  label?: string;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function renderAppShader(slug: string, speedScale: number) {
  const sharedProps = {
    className: "app-crt-shader-canvas",
    fit: "cover" as const,
    width: "100%",
    height: "100%",
    minPixelRatio: 1.5,
  };

  switch (slug) {
    case "dote":
      return (
        <div className="app-crt-wave-stage" aria-hidden="true">
          <img
            src="/apps/stage-dote.jpg"
            alt=""
            className="app-crt-wave-img is-base"
            decoding="async"
          />
          <img
            src="/apps/stage-dote.jpg"
            alt=""
            className="app-crt-wave-img is-wave"
            decoding="async"
          />
        </div>
      );
    case "nto":
      return (
        <LiquidMetal
          {...sharedProps}
          colorBack="#0c0d12"
          colorTint="#5e6885"
          shape="none"
          repetition={2.2}
          softness={0.42}
          shiftRed={0.14}
          shiftBlue={0.16}
          distortion={0.2}
          contour={0.3}
          angle={74}
          scale={1.08}
          speed={0.28 * speedScale}
        />
      );
    case "gute":
      return (
        <MeshGradient
          {...sharedProps}
          colors={["#151814", "#29392f", "#6a5c47", "#a5795b"]}
          distortion={0.85}
          swirl={0.42}
          grainMixer={0.18}
          grainOverlay={0.14}
          scale={1.04}
          speed={0.26 * speedScale}
        />
      );
    case "wegrewup":
    default:
      return (
        <NeuroNoise
          {...sharedProps}
          colorFront="#b8becf"
          colorMid="#3f4b6e"
          colorBack="#0c0d12"
          brightness={0.08}
          contrast={0.18}
          scale={1.12}
          speed={0.3 * speedScale}
        />
      );
  }
}

export function AppCrtHero({ slug = "wegrewup", label }: AppCrtHeroProps) {
  const key = slug.toLowerCase();
  const reducedMotion = usePrefersReducedMotion();
  const speedScale = reducedMotion ? 0 : 1;

  return (
    <div
      className={`app-crt-shell is-${key}`}
      role="img"
      aria-label={label ? `${label} shader CRT display` : "App CRT display"}
    >
      <div className="app-crt-bezel">
        <div className="app-crt-gasket">
          <div className="app-crt-glass">
            {renderAppShader(key, speedScale)}
            <div className="app-crt-pill-overlay" aria-hidden="true">
              <span className="app-crt-pill-glyph">
                <ProjectCapsuleGlyph slug={key} />
              </span>
            </div>
            <span className="app-crt-scanlines" aria-hidden="true" />
            <span className="app-crt-reflection" aria-hidden="true" />
            <span className="app-crt-depth" aria-hidden="true" />
          </div>
        </div>
        <div className="app-crt-chin" aria-hidden="true">
          <div className="app-crt-vents">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="app-crt-led" />
        </div>
      </div>
    </div>
  );
}
