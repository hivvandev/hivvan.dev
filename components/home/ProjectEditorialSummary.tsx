"use client";

import { animate } from "animejs/animation";
import { scrambleText } from "animejs/text";
import { useEffect, useRef } from "react";
import { createMotionScope } from "./animation";
import type { ProjectSummary } from "@/lib/home";

type ProjectEditorialSummaryProps = {
  projectName: string;
  summary: ProjectSummary;
};

export function ProjectEditorialSummary({
  projectName,
  summary,
}: ProjectEditorialSummaryProps) {
  const bodyTextRef = useRef<HTMLSpanElement>(null);
  const leadTextRef = useRef<HTMLSpanElement>(null);
  const summaryElementRef = useRef<HTMLParagraphElement>(null);
  const leadText = summary.lead?.join("\n");
  const summaryTextForScreenReaders = [
    leadText?.replaceAll("\n", " "),
    summary.body,
  ]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    const summaryElement = summaryElementRef.current;
    const animatedTextElements = [
      leadTextRef.current,
      bodyTextRef.current,
    ].filter(
      (element): element is HTMLSpanElement => element !== null,
    );

    if (!summaryElement || animatedTextElements.length === 0) {
      return;
    }

    const scope = createMotionScope(
      { root: summaryElementRef },
      (motionScope) => {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) {
              return;
            }

            observer.disconnect();
            motionScope.execute(() => {
              animatedTextElements.forEach((textElement, index) => {
                animate(textElement, {
                  delay: index * 90,
                  innerHTML: scrambleText({
                    chars: "uppercase",
                    duration: 1100,
                    ease: "outExpo",
                    from: "left",
                    override: "_",
                    perturbation: 0.14,
                    seed: 24 + index,
                    settleDuration: 360,
                    settleRate: 24,
                  }),
                });
              });
            });
          },
          { threshold: 0.35 },
        );

        observer.observe(summaryElement);

        return () => {
          observer.disconnect();
        };
      },
    );

    return () => {
      scope.revert();
    };
  }, [leadText, summary.body]);

  return (
    <p
      className={
        "project-summary project-editorial-summary " +
        `project-editorial-summary-${summary.layout}`
      }
      ref={summaryElementRef}
    >
      <span className="visually-hidden">
        {projectName}: {summaryTextForScreenReaders}
      </span>
      <span
        aria-hidden="true"
        className="project-editorial-summary-visual"
      >
        {leadText && (
          <span
            className="project-editorial-summary-lead"
            ref={leadTextRef}
          >
            {leadText}
          </span>
        )}
        <span
          className="project-editorial-summary-body"
          ref={bodyTextRef}
        >
          {summary.body}
        </span>
      </span>
    </p>
  );
}
