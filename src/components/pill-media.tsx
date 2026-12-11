export const PILL_MEDIA: Record<string, { src: string; pos?: string }> = {
  dote: { src: "/pills/dote.jpg", pos: "center" },
  nto: { src: "/pills/nto.jpg", pos: "center" },
  gute: { src: "/team-studio.jpg", pos: "82% 78%" },
  wegrewup: { src: "/pills/wegrewup.jpg", pos: "center" },
};

export function ProjectCapsuleGlyph({ slug }: { slug: string }) {
  if (slug === "dote") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="4.5" r="1.5" fill="currentColor" />
        <circle cx="17.3" cy="6.7" r="1.5" fill="currentColor" />
        <circle cx="19.5" cy="12" r="1.5" fill="currentColor" />
        <circle cx="17.3" cy="17.3" r="1.5" fill="currentColor" />
        <circle cx="12" cy="19.5" r="1.5" fill="currentColor" />
        <circle cx="6.7" cy="17.3" r="1.5" fill="currentColor" fillOpacity="0.45" />
        <circle cx="4.5" cy="12" r="1.5" fill="currentColor" fillOpacity="0.45" />
        <circle cx="6.7" cy="6.7" r="1.5" fill="currentColor" fillOpacity="0.45" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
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
