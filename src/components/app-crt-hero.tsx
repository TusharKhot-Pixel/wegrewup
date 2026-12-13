import { useEffect, useState } from "react";
import { Dithering, LiquidMetal, MeshGradient, NeuroNoise } from "@paper-design/shaders-react";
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
        <Dithering
          {...sharedProps}
          colorBack="#f3f5f9"
          colorFront="#1e42e8"
          shape="warp"
          type="4x4"
          size={3.2}
          scale={1.08}
          speed={0.45 * speedScale}
        />
      );
    case "nto":
      return (
        <LiquidMetal
          {...sharedProps}
          colorBack="#0b0c12"
          colorTint="#eef2ff"
          shape="none"
          repetition={2.8}
          softness={0.14}
          shiftRed={0.55}
          shiftBlue={0.55}
          distortion={0.24}
          contour={0.5}
          angle={74}
          scale={1.1}
          speed={0.52 * speedScale}
        />
      );
    case "gute":
      return (
        <MeshGradient
          {...sharedProps}
          colors={["#e6ecff", "#7b64f5", "#f6528f", "#ffe066"]}
          distortion={0.92}
          swirl={0.48}
          grainMixer={0.16}
          grainOverlay={0.14}
          scale={1.05}
          speed={0.4 * speedScale}
        />
      );
    case "wegrewup":
    default:
      return (
        <NeuroNoise
          {...sharedProps}
          colorFront="#f4f6ff"
          colorMid="#3d5afe"
          colorBack="#08090e"
          brightness={0.1}
          contrast={0.28}
          scale={1.15}
          speed={0.48 * speedScale}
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
      </div>
    </div>
  );
}
