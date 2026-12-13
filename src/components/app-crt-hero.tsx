interface AppCrtHeroProps {
  slug?: string;
  label?: string;
}

export function AppCrtHero({ label }: AppCrtHeroProps) {
  return (
    <div
      className="app-crt-shell"
      role="img"
      aria-label={label ? `${label} CRT display` : "App CRT display"}
    >
      <div className="app-crt-bezel">
        <div className="app-crt-gasket">
          <div className="app-crt-glass">
            <span className="app-crt-scanlines" aria-hidden="true" />
            <span className="app-crt-reflection" aria-hidden="true" />
            <span className="app-crt-depth" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
