"use client";

import {
  type KeyboardEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  createDraggable,
  type Draggable,
} from "animejs/draggable";
import { HeroWindowControl } from "./HeroWindowControl";

const KEYBOARD_STEP = 16;
const KEYBOARD_LARGE_STEP = 48;

type HeroIntroWindowMode =
  | "normal"
  | "minimized"
  | "expanded"
  | "closed";

type FocusTarget = "close" | "file" | null;

type HeroIntroWindowProps = {
  about: readonly string[];
  domain: string;
  introductionLines: readonly [string, string];
};

export function HeroIntroWindow({
  about,
  domain,
  introductionLines,
}: HeroIntroWindowProps) {
  const [mode, setMode] = useState<HeroIntroWindowMode>("normal");
  const surfaceRef = useRef<HTMLDivElement>(null);
  const dragHandleRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const fileButtonRef = useRef<HTMLButtonElement>(null);
  const draggableRef = useRef<Draggable | null>(null);
  const focusTargetRef = useRef<FocusTarget>(null);
  const isExpanded = mode === "expanded";
  const isMinimized = mode === "minimized";
  const isClosed = mode === "closed";

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const handle = dragHandleRef.current;
    const hero = surface?.closest(".personal-hero");

    if (
      !surface ||
      !handle ||
      !(hero instanceof HTMLElement)
    ) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const draggable = createDraggable(surface, {
      container: hero,
      containerFriction: reduceMotion ? 1 : 0.72,
      containerPadding: 12,
      cursor: {
        onGrab: "grabbing",
        onHover: "grab",
      },
      dragThreshold: {
        mouse: 3,
        touch: 8,
      },
      maxVelocity: reduceMotion ? 0 : 0.75,
      // State changes resize the target; keep the full window inside the hero.
      onAfterResize: (resizedDraggable) => {
        resizedDraggable.animateInView(
          reduceMotion ? 0 : 180,
          12,
        );
      },
      releaseContainerFriction: reduceMotion ? 1 : 0.92,
      releaseDamping: 22,
      releaseStiffness: 140,
      trigger: handle,
      velocityMultiplier: reduceMotion ? 0 : 0.35,
      x: true,
      y: true,
    });

    draggableRef.current = draggable;

    return () => {
      draggableRef.current = null;
      draggable.revert();
    };
  }, []);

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

  function moveWithKeyboard(deltaX: number, deltaY: number) {
    const draggable = draggableRef.current;

    if (!draggable) {
      return;
    }

    draggable.refresh();

    const [top, right, bottom, left] = draggable.containerBounds;
    const nextX = Math.min(
      Math.max(draggable.x + deltaX, left),
      right,
    );
    const nextY = Math.min(
      Math.max(draggable.y + deltaY, top),
      bottom,
    );

    draggable.setX(nextX).setY(nextY);
  }

  function handleDragKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    const step = event.shiftKey
      ? KEYBOARD_LARGE_STEP
      : KEYBOARD_STEP;

    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        moveWithKeyboard(0, -step);
        break;
      case "ArrowRight":
        event.preventDefault();
        moveWithKeyboard(step, 0);
        break;
      case "ArrowDown":
        event.preventDefault();
        moveWithKeyboard(0, step);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveWithKeyboard(-step, 0);
        break;
      case "Escape":
      case "Home":
        event.preventDefault();
        draggableRef.current?.setX(0).setY(0);
        break;
    }
  }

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

  function toggleExpanded() {
    setMode((currentMode) =>
      currentMode === "expanded" ? "normal" : "expanded",
    );
  }

  return (
    <div className="hero-intro-position" data-mode={mode}>
      <div
        className="hero-intro-drag-surface"
        data-mode={mode}
        ref={surfaceRef}
      >
        <section
          aria-label={`${domain} identity window`}
          className="hero-intro-window"
          data-mode={mode}
          hidden={isClosed}
        >
          <span aria-hidden="true" className="hero-intro-shadow" />

          <div className="hero-intro-frame">
            <div className="hero-intro-panel">
              <header className="hero-intro-titlebar">
                <div
                  aria-label="Identity window controls"
                  className="hero-intro-controls"
                  role="group"
                >
                  <HeroWindowControl
                    action="close"
                    buttonRef={closeButtonRef}
                    label="Close identity window"
                    onClick={closeWindow}
                    symbol="×"
                  />
                  <HeroWindowControl
                    action="minimize"
                    label={
                      isMinimized
                        ? "Restore identity window"
                        : "Minimize identity window"
                    }
                    onClick={toggleMinimized}
                    symbol="−"
                  />
                  <HeroWindowControl
                    action="expand"
                    controls="hero-about-me"
                    expanded={isExpanded}
                    label={
                      isExpanded
                        ? "Collapse about me"
                        : "Expand about me"
                    }
                    onClick={toggleExpanded}
                    symbol="expand"
                  />
                </div>

                <button
                  aria-describedby="hero-intro-drag-instructions"
                  aria-keyshortcuts={
                    "ArrowUp ArrowRight ArrowDown ArrowLeft Home Escape"
                  }
                  aria-label="Move identity window"
                  className="hero-intro-drag-handle"
                  onKeyDown={handleDragKeyDown}
                  ref={dragHandleRef}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className="hero-intro-domain"
                    data-hero-reveal
                  >
                    {domain}
                  </span>
                </button>
              </header>

              <div
                className="hero-intro-body"
                hidden={isMinimized}
              >
                <span
                  className="hero-intro-label"
                  data-hero-reveal
                >
                  OUTPUT / IDENTITY
                </span>

                <p className="hero-intro-copy">
                  <span data-hero-reveal>
                    &gt; {introductionLines[0]}
                  </span>
                  <span data-hero-reveal>
                    {introductionLines[1]}
                  </span>
                </p>

                <div className="hero-intro-status-row">
                  <span
                    aria-hidden="true"
                    className="hero-intro-status-line"
                  />
                  <button
                    aria-controls="hero-about-me"
                    aria-expanded={isExpanded}
                    className="hero-intro-status"
                    onClick={toggleExpanded}
                    type="button"
                  >
                    <span aria-hidden="true">
                      {isExpanded ? "−" : "+"}
                    </span>{" "}
                    <span data-hero-reveal>ABOUT ME</span>
                  </button>
                </div>

                <div
                  className="hero-intro-about"
                  hidden={!isExpanded}
                  id="hero-about-me"
                >
                  {about.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <button
          aria-label={`Open ${domain} identity window`}
          className="hero-identity-file"
          hidden={!isClosed}
          onClick={reopenWindow}
          ref={fileButtonRef}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="hero-identity-file-icon"
            focusable="false"
            shapeRendering="crispEdges"
            viewBox="0 0 64 80"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M4 2H44L60 18V78H4Z" />
            <path d="M44 2V18H60" />
          </svg>
          <span aria-hidden="true">{domain}</span>
        </button>

        <span
          className="visually-hidden"
          id="hero-intro-drag-instructions"
        >
          Drag from the title bar, or use the arrow keys. Press Home to
          return the window to its starting position.
        </span>
      </div>
    </div>
  );
}
