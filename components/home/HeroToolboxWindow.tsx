"use client";

import {
  type CSSProperties,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  HERO_WINDOW_VIEW_BOX,
  HeroWindowFrame,
} from "./HeroWindowFrame";
import { HeroWindowControl } from "./HeroWindowControl";
import type { TechnologyFile } from "@/lib/home";

type HeroToolboxWindowMode = "normal" | "minimized" | "closed";
type FocusTarget = "close" | "file" | null;

type HeroToolboxWindowProps = {
  technologies: readonly TechnologyFile[];
  title: string;
};

export function HeroToolboxWindow({
  technologies,
  title,
}: HeroToolboxWindowProps) {
  const [mode, setMode] = useState<HeroToolboxWindowMode>("normal");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const fileButtonRef = useRef<HTMLButtonElement>(null);
  const focusTargetRef = useRef<FocusTarget>(null);
  const displayTitle = title.replace(/^~\//, "");
  const isClosed = mode === "closed";
  const isMinimized = mode === "minimized";

  useLayoutEffect(() => {
    const focusTarget = focusTargetRef.current;

    if (!focusTarget) {
      return;
    }

    focusTargetRef.current = null;

    if (focusTarget === "file") {
      fileButtonRef.current?.focus();
      return;
    }

    closeButtonRef.current?.focus();
  }, [mode]);

  function closeWindow() {
    focusTargetRef.current = "file";
    setMode("closed");
  }

  function reopenWindow() {
    focusTargetRef.current = "close";
    setMode("normal");
  }

  function toggleMinimized() {
    setMode((currentMode) =>
      currentMode === "minimized" ? "normal" : "minimized",
    );
  }

  return (
    <div className="hero-toolbox-position" data-mode={mode}>
      <section
        aria-label="Technology toolbox"
        className="hero-toolbox-window"
        data-mode={mode}
        hidden={isClosed}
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

        <header className="hero-toolbox-header">
          <div
            aria-label="Toolbox window controls"
            className="hero-toolbox-controls"
            role="group"
          >
            <HeroWindowControl
              action="close"
              buttonRef={closeButtonRef}
              label="Close toolbox window"
              onClick={closeWindow}
              symbol="×"
            />
            <HeroWindowControl
              action="minimize"
              label={
                isMinimized
                  ? "Restore toolbox window"
                  : "Minimize toolbox window"
              }
              onClick={toggleMinimized}
              symbol="−"
            />
            <HeroWindowControl
              action="expand"
              disabled
              label="Expand toolbox unavailable"
              symbol="expand"
            />
          </div>

          <span
            aria-hidden="true"
            className="hero-toolbox-title"
            data-hero-reveal
          >
            {displayTitle}
          </span>
        </header>

        <ul
          aria-label="Technology files"
          className="technology-file-list"
          hidden={isMinimized}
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
                <span
                  className="technology-file-document"
                  aria-hidden="true"
                >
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
      </section>

      <button
        aria-label="Open toolbox window"
        className="hero-toolbox-file"
        hidden={!isClosed}
        onClick={reopenWindow}
        ref={fileButtonRef}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="hero-toolbox-file-icon"
          focusable="false"
          shapeRendering="crispEdges"
          viewBox="0 0 64 80"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M4 2H44L60 18V78H4Z" />
          <path d="M44 2V18H60" />
        </svg>
        <span aria-hidden="true">{displayTitle}</span>
      </button>
    </div>
  );
}
