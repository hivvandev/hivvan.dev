"use client";

import { useLayoutEffect, useRef } from "react";
import { animate } from "animejs/animation";
import { onScroll } from "animejs/events";
import { stagger } from "animejs/utils";
import { createMotionScope } from "./animation";

const CHARACTER_DURATION = 850;
const CHARACTER_DELAY = 80;
const LINE_FINISH_DELAY = 90;
const LEFT_EDGE_OFFSET = 24;

function getLeftEntryOffset(animatedElement?: unknown) {
  if (!(animatedElement instanceof HTMLElement)) {
    return 0;
  }

  return -(
    animatedElement.getBoundingClientRect().right + LEFT_EDGE_OFFSET
  );
}

type ProjectsTitleProps = {
  title: string;
};

export function ProjectsTitle({ title }: ProjectsTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const headingElement = headingRef.current;

    if (!headingElement) {
      return;
    }

    const scope = createMotionScope(
      {
        root: headingRef,
      },
      () => {
        const titleCharacters = headingElement.querySelectorAll(
          ".projects-title-character",
        );
        const titleLine = headingElement.querySelector<HTMLSpanElement>(
          ".projects-title-line",
        );

        if (!titleLine) {
          return;
        }

        const titleAnimation = animate(titleCharacters, {
          x: { from: getLeftEntryOffset },
          duration: CHARACTER_DURATION,
          delay: stagger(CHARACTER_DELAY),
          ease: "outExpo",
          autoplay: false,
        });
        const lineAnimation = animate(titleLine, {
          scaleX: { from: 0, to: 1 },
          duration:
            CHARACTER_DURATION +
            CHARACTER_DELAY * Math.max(title.length - 1, 0) +
            LINE_FINISH_DELAY,
          ease: "outExpo",
          autoplay: false,
        });

        onScroll({
          target: headingElement,
          enter: "75% start",
          repeat: false,
          onEnter: () => {
            titleAnimation.play();
            lineAnimation.play();
          },
        });
      },
    );

    return () => scope.revert();
  }, [title]);

  return (
    <h2 aria-label={title} id="projects-title" ref={headingRef}>
      <span
        aria-hidden="true"
        className="projects-title-line"
      />

      {Array.from(title).map((character, index) => (
        <span
          aria-hidden="true"
          className="projects-title-character"
          key={`${character}-${index}`}
        >
          {character === " " ? "\u00a0" : character}
        </span>
      ))}
    </h2>
  );
}
