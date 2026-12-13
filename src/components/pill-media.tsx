export const PILL_MEDIA: Record<string, { src: string; pos?: string }> = {
  dote: { src: "/pills/dote.jpg", pos: "center" },
  nto: { src: "/pills/nto.jpg", pos: "center" },
  gute: { src: "/team-studio.jpg", pos: "82% 78%" },
  wegrewup: { src: "/pills/wegrewup.jpg", pos: "center" },
};

export function ProjectCapsuleGlyph({ slug }: { slug: string }) {
  if (slug === "dote") {
    return (
      <svg width="26" height="24" viewBox="29 31 50 46" fill="none" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M 33.55,40.91 A 3.17,2.87 0 0 1 36.71,38.04 L 46.45,38.04 C 49.22,38.04 48.42,41.84 50.80,41.84 L 52.38,41.84 A 2.29,2.08 0 0 1 54.68,43.92 L 54.68,67.09 A 3.17,2.87 0 0 1 51.51,69.96 L 36.71,69.96 A 3.17,2.87 0 0 1 33.55,67.09 Z M 44.19,48.64 A 4.0,4.0 0 1,0 44.19,56.64 A 4.0,4.0 0 1,0 44.19,48.64 Z M 44.19,53.94 A 4.0,4.0 0 1,0 44.19,61.94 A 4.0,4.0 0 1,0 44.19,53.94 Z"
        />
        <path
          fill="currentColor"
          fillOpacity="0.62"
          d="M 55.62,43.57 A 3.17,2.87 0 0 1 58.79,40.70 L 71.27,40.70 A 3.17,2.87 0 0 1 74.44,43.57 L 74.44,51.99 A 3.17,2.87 0 0 1 71.27,54.86 L 58.79,54.86 A 3.17,2.87 0 0 1 55.62,51.99 Z"
        />
        <path
          fill="currentColor"
          fillOpacity="0.62"
          d="M 55.62,58.67 A 3.17,2.87 0 0 1 58.79,55.80 L 71.27,55.80 A 3.17,2.87 0 0 1 74.44,58.67 L 74.44,67.09 A 3.17,2.87 0 0 1 71.27,69.96 L 58.79,69.96 A 3.17,2.87 0 0 1 55.62,67.09 Z"
        />
      </svg>
    );
  }
  if (slug === "nto") {
    return (
      <svg width="24" height="24" viewBox="-12 -12 24 24" aria-hidden="true">
        <g fill="currentColor">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse key={deg} rx="2.7" ry="4.6" cy="-4.5" transform={`rotate(${deg})`} />
          ))}
        </g>
        <circle r="2" fill="rgba(0,0,0,0.28)" />
      </svg>
    );
  }
  if (slug === "gute") {
    return (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5C8.5 7.5 6 10.7 6 14a6 6 0 1 0 12 0c0-3.3-2.5-6.5-6-10.5Z"
          fill="currentColor"
        />
        <path
          d="M12 10.5v6"
          stroke="rgba(0,0,0,0.26)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="16" height="4" rx="2" fill="currentColor" />
      <rect x="4" y="10.5" width="16" height="4" rx="2" fill="currentColor" fillOpacity="0.82" />
      <rect x="4" y="16" width="10" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.62" />
    </svg>
  );
}
