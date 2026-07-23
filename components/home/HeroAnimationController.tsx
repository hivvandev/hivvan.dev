"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { scrambleText } from "animejs/text";
import { createTimeline } from "animejs/timeline";
import { stagger } from "animejs/utils";
import { createMotionScope } from "./animation";

const NAME_START_DELAY = 140;
const NAME_CHARACTER_DELAY = 65;
const NAME_CHARACTER_DURATION = 1050;
const NAME_CHARACTER_EASING = "outElastic(1, 0.8)";

const ROLE_LINE_DELAY = 120;
const ROLE_SCRAMBLE_DURATION = 1900;

const SECONDARY_TEXT_SELECTOR = "[data-hero-reveal]";
const SECONDARY_TEXT_DURATION = 1500;
const SECONDARY_TEXT_DELAY = 35;
const SECONDARY_TEXT_START = 180;

function createSecondaryTextScramble(
  getRevealDelay: (animatedElement: unknown) => number,
) {
  return scrambleText({
    chars: "uppercase",
    duration: SECONDARY_TEXT_DURATION,
    ease: "outExpo",
    from: "left",
    override: "_",
    perturbation: 0.12,
    revealDelay: (animatedElement) => getRevealDelay(animatedElement),
    seed: 84,
    settleDuration: 480,
    settleRate: 26,
  });
}

function getRightEntryOffset(animatedElement?: unknown) {
  if (!(animatedElement instanceof HTMLElement)) {
    return 0;
  }

  const hero = animatedElement.closest(".personal-hero");

  if (!(hero instanceof HTMLElement)) {
    return 0;
  }

  return (
    hero.getBoundingClientRect().right -
    animatedElement.getBoundingClientRect().left
  );
}

type HeroAnimationControllerProps = {
  children: ReactNode;
};

export function HeroAnimationController({
  children,
}: HeroAnimationControllerProps) {
  const heroRootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const heroRoot = heroRootRef.current;

    if (!heroRoot) {
      return;
    }

    const originalSvgTextByElement = new Map<SVGElement, string>();
    const scope = createMotionScope(
      { root: heroRootRef },
      () => {
        const roleLines = heroRoot.querySelectorAll(".hero-role-line");
        const nameCharacters = heroRoot.querySelectorAll(
          ".hero-name-character",
        );
        const secondaryTextElements = Array.from(
          heroRoot.querySelectorAll(SECONDARY_TEXT_SELECTOR),
        );
        const htmlTextElements = secondaryTextElements.filter(
          (element) => !(element instanceof SVGElement),
        );
        const svgTextElements = secondaryTextElements.filter(
          (element) => element instanceof SVGElement,
        );
        const getSecondaryTextDelay = (animatedElement: unknown) => {
          const elementIndex = secondaryTextElements.indexOf(
            animatedElement as Element,
          );

          return (
            SECONDARY_TEXT_START +
            elementIndex * SECONDARY_TEXT_DELAY
          );
        };
        const timeline = createTimeline();

        timeline
          .add(
            roleLines,
            {
              innerHTML: scrambleText({
                chars: "uppercase",
                duration: ROLE_SCRAMBLE_DURATION,
                ease: "outExpo",
                from: "left",
                override: true,
                perturbation: 0.18,
                seed: 42,
                settleDuration: 700,
                settleRate: 28,
              }),
              delay: stagger(ROLE_LINE_DELAY),
            },
            0,
          )
          .add(
            nameCharacters,
            {
              x: { from: getRightEntryOffset },
              duration: NAME_CHARACTER_DURATION,
              delay: stagger(NAME_CHARACTER_DELAY, {
                start: NAME_START_DELAY,
              }),
              ease: NAME_CHARACTER_EASING,
            },
            0,
          )
          .add(
            htmlTextElements,
            {
              innerHTML: createSecondaryTextScramble(
                getSecondaryTextDelay,
              ),
            },
            0,
          );

        svgTextElements.forEach((element) => {
          const textContent = element.textContent ?? "";
          const scrambleState = { textContent };

          originalSvgTextByElement.set(element, textContent);
          timeline.add(
            scrambleState,
            {
              textContent: createSecondaryTextScramble(() =>
                getSecondaryTextDelay(element),
              ),
              onUpdate: () => {
                element.textContent = scrambleState.textContent;
              },
            },
            0,
          );
        });
      },
    );

    return () => {
      scope.revert();
      originalSvgTextByElement.forEach((textContent, element) => {
        element.textContent = textContent;
      });
    };
  }, []);

  return (
    <div className="hero-animation-controller" ref={heroRootRef}>
      {children}
    </div>
  );
}
