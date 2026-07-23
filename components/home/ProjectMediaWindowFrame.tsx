export function ProjectMediaWindowFrame() {
  return (
    <svg
      aria-hidden="true"
      className="project-media-window-frame"
      focusable="false"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      viewBox="0 0 960 680"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        className="project-media-window-shadow"
        d="M40 40H920L936 56V640L920 656H40L24 640V56Z"
      />
      <path
        className="project-media-window-surface"
        d="M16 8H896L912 24V608L896 624H16L0 608V24Z"
      />
      <path
        className="project-media-window-seam"
        d="M40 640H916L924 632V64"
      />
      <path className="project-media-window-rule" d="M0 84H912" />
    </svg>
  );
}
