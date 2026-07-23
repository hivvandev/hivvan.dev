import type { CSSProperties } from "react";
import {
  HERO_WINDOW_VIEW_BOX,
  HeroWindowFrame,
} from "./HeroWindowFrame";
import type { TechnologyFile } from "@/lib/home";

type HeroToolboxWindowProps = {
  technologies: readonly TechnologyFile[];
  title: string;
};

export function HeroToolboxWindow({
  technologies,
  title,
}: HeroToolboxWindowProps) {
  const mobileTitle = title.replace(/^~\//, "");

  return (
    <div
      aria-label="Technology toolbox"
      className="hero-toolbox-window"
      role="group"
    >
      <svg
        aria-hidden="true"
        className="hero-toolbox-frame"
        focusable="false"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        viewBox={HERO_WINDOW_VIEW_BOX}
        xmlns="http://www.w3.org/2000/svg"
      >
        <svg
          className="hero-toolbox-desktop-frame"
          height="380"
          preserveAspectRatio="none"
          viewBox="0 0 1400 230"
          width="960"
          x="0"
          y="0"
        >
          <path
            className="hero-toolbox-desktop-shadow"
            d="M36 28H1364L1380 44V214L1364 230H36L20 214V44Z"
          />
          <path
            className="hero-toolbox-desktop-surface"
            d="M16 8H1344L1360 24V194L1344 210H16L0 194V24Z"
          />
          <path
            className="hero-toolbox-desktop-rule"
            d="M0 62H1360"
          />
        </svg>

        <g className="hero-toolbox-mobile-frame">
          <HeroWindowFrame classNameRoot="hero-toolbox" />
        </g>
      </svg>

      <div className="hero-toolbox-header">
        <span className="hero-toolbox-controls" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="hero-toolbox-title" aria-hidden="true">
          <span
            className="hero-toolbox-title-desktop"
            data-hero-reveal
          >
            {title}
          </span>
          <span
            className="hero-toolbox-title-mobile"
            data-hero-reveal
          >
            {mobileTitle}
          </span>
        </span>
        <span className="hero-toolbox-stripes" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      </div>

      <ul
        aria-label="Technology files"
        className="technology-file-list"
      >
        {technologies.map((technology) => {
          const iconUrl = `url("${technology.icon}")`;
          const iconStyle: CSSProperties = {
            maskImage: iconUrl,
            WebkitMaskImage: iconUrl,
          };

          return (
            <li
              aria-label={technology.name}
              className="technology-file"
              key={technology.name}
            >
              <span className="technology-file-document" aria-hidden="true">
                <svg
                  className="technology-file-outline"
                  focusable="false"
                  shapeRendering="crispEdges"
                  viewBox="0 0 64 80"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M4 2H44L60 18V78H4Z" />
                  <path d="M44 2V18H60" />
                </svg>
                <span
                  className="technology-file-icon"
                  style={iconStyle}
                />
              </span>
              <span
                aria-hidden="true"
                className="technology-file-name"
                data-hero-reveal
              >
                {technology.name}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
