import {
  HERO_WINDOW_VIEW_BOX,
  HeroWindowFrame,
} from "./HeroWindowFrame";

type HeroIntroWindowProps = {
  domain: string;
  introductionLines: readonly [string, string];
};

export function HeroIntroWindow({
  domain,
  introductionLines,
}: HeroIntroWindowProps) {
  const accessibleText = `${domain}. ${introductionLines.join(" ")}`;

  return (
    <svg
      aria-label={accessibleText}
      className="hero-intro-window"
      focusable="false"
      role="img"
      shapeRendering="crispEdges"
      viewBox={HERO_WINDOW_VIEW_BOX}
      xmlns="http://www.w3.org/2000/svg"
    >
      <HeroWindowFrame classNameRoot="hero-intro" />

      <circle className="hero-intro-ink" cx="48" cy="46" r="10" />
      <circle className="hero-intro-ink" cx="82" cy="46" r="10" />
      <circle className="hero-intro-ink" cx="116" cy="46" r="10" />

      <text
        className="hero-intro-domain"
        data-hero-reveal
        x="158"
        y="54"
      >
        {domain}
      </text>

      <path
        className="hero-intro-stripes"
        d="M650 30H866M650 42H866M650 54H866M650 66H866"
      />

      <text
        className="hero-intro-label"
        data-hero-reveal
        x="48"
        y="132"
      >
        OUTPUT / IDENTITY
      </text>
      <text className="hero-intro-copy" x="48" y="204">
        <tspan data-hero-reveal x="48">
          &gt; {introductionLines[0]}
        </tspan>
        <tspan data-hero-reveal x="48" dy="50">
          {introductionLines[1]}
        </tspan>
      </text>

      <path className="hero-intro-status-line" d="M48 286H728" />
      <rect
        className="hero-intro-ink"
        x="748"
        y="274"
        width="18"
        height="18"
      />
      <text
        className="hero-intro-status"
        data-hero-reveal
        x="786"
        y="291"
      >
        READY
      </text>
    </svg>
  );
}
