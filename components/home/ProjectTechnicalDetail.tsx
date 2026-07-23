import { animate } from "animejs/animation";
import { scrambleText } from "animejs/text";
import { useLayoutEffect, useRef } from "react";
import { createMotionScope } from "./animation";
import type { ProjectTechnicalTopic } from "@/lib/home";

const SCRAMBLE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_/#";
const HEADING_SCRAMBLE_DURATION = 520;
const BODY_SCRAMBLE_DURATION = 640;
const BODY_SCRAMBLE_DELAY = 80;

type ProjectTechnicalDetailProps = {
  accessibleTopic: ProjectTechnicalTopic;
  detailId: string;
  displayedTopic: ProjectTechnicalTopic;
  selectedTabId: string;
};

export function ProjectTechnicalDetail({
  accessibleTopic,
  detailId,
  displayedTopic,
  selectedTabId,
}: ProjectTechnicalDetailProps) {
  const bodyTextRef = useRef<HTMLSpanElement>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const headingTextRef = useRef<HTMLSpanElement>(null);

  // The parent remounts this detail for each topic, so its reveal runs once.
  useLayoutEffect(() => {
    const bodyText = bodyTextRef.current;
    const headingText = headingTextRef.current;

    if (!bodyText || !headingText) {
      return;
    }

    const scope = createMotionScope(
      { root: detailPanelRef },
      () => {
        animate(headingText, {
          innerHTML: createDetailTextScramble(
            HEADING_SCRAMBLE_DURATION,
            31,
          ),
        });
        animate(bodyText, {
          delay: BODY_SCRAMBLE_DELAY,
          innerHTML: createDetailTextScramble(
            BODY_SCRAMBLE_DURATION,
            47,
          ),
        });
      },
    );

    return () => scope.revert();
  }, []);

  return (
    <div
      aria-labelledby={selectedTabId}
      className="project-technical-detail"
      id={detailId}
      ref={detailPanelRef}
      role="tabpanel"
    >
      <h4 aria-label={accessibleTopic.summary}>
        <span
          aria-hidden="true"
          className="project-technical-scramble"
          ref={headingTextRef}
        >
          {displayedTopic.summary}
        </span>
      </h4>
      <p>
        <span className="visually-hidden">
          {accessibleTopic.body}
        </span>
        <span
          aria-hidden="true"
          className="project-technical-scramble"
          ref={bodyTextRef}
        >
          {displayedTopic.body}
        </span>
      </p>
    </div>
  );
}

function createDetailTextScramble(duration: number, seed: number) {
  return scrambleText({
    chars: SCRAMBLE_CHARACTERS,
    duration,
    ease: "outExpo",
    from: "left",
    perturbation: 0.14,
    seed,
    settleDuration: 220,
    settleRate: 24,
  });
}
