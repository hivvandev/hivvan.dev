"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent, PointerEvent } from "react";
import type { ProjectTechnicalTopic } from "@/lib/home";
import { ProjectTechnicalDetail } from "./ProjectTechnicalDetail";
import { ProjectTechnicalTab } from "./ProjectTechnicalTab";

type ProjectTechnicalIndexProps = {
  topics: readonly ProjectTechnicalTopic[];
  projectName: string;
};

type TabOverflow = {
  canScrollLeft: boolean;
  canScrollRight: boolean;
};

const initialTabOverflow: TabOverflow = {
  canScrollLeft: false,
  canScrollRight: false,
};

export function ProjectTechnicalIndex({
  topics,
  projectName,
}: ProjectTechnicalIndexProps) {
  const [focusedTopicIndex, setFocusedTopicIndex] =
    useState<number | null>(null);
  const [hoveredTopicIndex, setHoveredTopicIndex] =
    useState<number | null>(null);
  const [pinnedTopicIndex, setPinnedTopicIndex] =
    useState<number | null>(null);
  const [tabOverflow, setTabOverflow] =
    useState<TabOverflow>(initialTabOverflow);
  const technicalTabsRef = useRef<HTMLDivElement | null>(null);
  const topicTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedTopicIndex =
    focusedTopicIndex ?? pinnedTopicIndex ?? 0;
  const lastRevealedTopicIndexRef = useRef(selectedTopicIndex);
  const displayedTopicIndex = hoveredTopicIndex ?? selectedTopicIndex;
  const selectedTopic = topics[selectedTopicIndex];
  const displayedTopic = topics[displayedTopicIndex];
  const projectSlug = createDomSlug(projectName);
  const detailId = `${projectSlug}-technical-detail`;
  const signalClipId = `${projectSlug}-technical-signal-clip`;
  const signalPatternId = `${projectSlug}-technical-signal-pattern`;
  const shouldAnimateSignal =
    hoveredTopicIndex !== null ||
    (focusedTopicIndex !== null &&
      focusedTopicIndex !== pinnedTopicIndex);
  const isInteracting =
    hoveredTopicIndex !== null ||
    focusedTopicIndex !== null ||
    pinnedTopicIndex !== null;

  const updateTabOverflow = useCallback(() => {
    const technicalTabs = technicalTabsRef.current;

    if (!technicalTabs) {
      return;
    }

    const maximumScrollLeft =
      technicalTabs.scrollWidth - technicalTabs.clientWidth;
    const nextOverflow = {
      canScrollLeft: technicalTabs.scrollLeft > 1,
      canScrollRight:
        technicalTabs.scrollLeft < maximumScrollLeft - 1,
    };

    setTabOverflow((currentOverflow) => {
      if (
        currentOverflow.canScrollLeft === nextOverflow.canScrollLeft &&
        currentOverflow.canScrollRight === nextOverflow.canScrollRight
      ) {
        return currentOverflow;
      }

      return nextOverflow;
    });
  }, []);

  useEffect(() => {
    const technicalTabs = technicalTabsRef.current;

    if (!technicalTabs) {
      return;
    }

    const resizeObserver = new ResizeObserver(updateTabOverflow);

    resizeObserver.observe(technicalTabs);
    updateTabOverflow();

    return () => resizeObserver.disconnect();
  }, [updateTabOverflow]);

  // Selection changes own rail scrolling; hydration must not move the page.
  useEffect(() => {
    if (lastRevealedTopicIndexRef.current === selectedTopicIndex) {
      return;
    }

    lastRevealedTopicIndexRef.current = selectedTopicIndex;
    topicTabRefs.current[selectedTopicIndex]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [selectedTopicIndex]);

  if (!displayedTopic || !selectedTopic) {
    return null;
  }

  function focusTopic(index: number) {
    setFocusedTopicIndex(index);
    topicTabRefs.current[index]?.focus();
  }

  function togglePinnedTopic(index: number) {
    setPinnedTopicIndex((currentIndex) =>
      currentIndex === index ? null : index,
    );
  }

  function previewTopicFromPointer(
    event: PointerEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.pointerType === "mouse") {
      setHoveredTopicIndex(index);
    }
  }

  function clearPointerPreview(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse") {
      setHoveredTopicIndex(null);
    }
  }

  function clearFocusPreviewForPointer(
    event: PointerEvent<HTMLButtonElement>,
  ) {
    if (event.pointerType === "mouse") {
      setFocusedTopicIndex(null);
    }
  }

  function previewFocusedTopic(
    event: FocusEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.currentTarget.matches(":focus-visible")) {
      setFocusedTopicIndex(index);
    }
  }

  function clearFocusedTopic(event: FocusEvent<HTMLButtonElement>) {
    const nextTarget = event.relatedTarget;

    if (
      nextTarget instanceof Node &&
      event.currentTarget.parentElement?.contains(nextTarget)
    ) {
      return;
    }

    setFocusedTopicIndex(null);
  }

  function navigateTopicsWithKeyboard(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      setPinnedTopicIndex(null);
      setHoveredTopicIndex(null);
      return;
    }

    let nextIndex: number | null = null;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % topics.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex =
        (currentIndex - 1 + topics.length) % topics.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = topics.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    focusTopic(nextIndex);
  }

  return (
    <section
      aria-label={`${projectName} technical index`}
      className="project-technical-index"
      data-interacting={isInteracting ? "true" : "false"}
      data-signal-moving={shouldAnimateSignal ? "true" : "false"}
    >
      <div
        className="project-technical-tab-rail"
        data-overflow-left={tabOverflow.canScrollLeft ? "true" : "false"}
        data-overflow-right={tabOverflow.canScrollRight ? "true" : "false"}
      >
        <div
          aria-label={`${projectName} technical topics`}
          className="project-technical-tabs"
          onScroll={updateTabOverflow}
          ref={technicalTabsRef}
          role="tablist"
        >
          <svg
            aria-hidden="true"
            className="project-technical-signal-band"
            focusable="false"
            preserveAspectRatio="none"
            viewBox="0 0 1200 100"
          >
            <defs>
              <clipPath id={signalClipId}>
                <rect height="100" rx="6" width="1200" />
              </clipPath>
              <pattern
                height="100"
                id={signalPatternId}
                patternUnits="userSpaceOnUse"
                width="72"
                x="17"
              >
                <path
                  className="project-technical-signal-stripes"
                  d="M25 0H67L42 100H0Z"
                />
              </pattern>
            </defs>
            <g clipPath={`url(#${signalClipId})`}>
              <g className="project-technical-signal-track">
                <rect
                  fill={`url(#${signalPatternId})`}
                  height="100"
                  width="1344"
                  x="-72"
                />
              </g>
            </g>
          </svg>

          {topics.map((topic, index) => {
            const isPressed = index === displayedTopicIndex;
            const isSelected = index === selectedTopicIndex;
            const tabId = `${detailId}-tab-${topic.id}`;

            return (
              <ProjectTechnicalTab
                isPressed={isPressed}
                aria-controls={detailId}
                aria-selected={isSelected}
                id={tabId}
                key={topic.id}
                label={topic.label}
                sequenceNumber={String(index + 1).padStart(2, "0")}
                onBlur={clearFocusedTopic}
                onClick={() => {
                  togglePinnedTopic(index);
                  setHoveredTopicIndex(null);
                }}
                onFocus={(event) => previewFocusedTopic(event, index)}
                onKeyDown={(event) =>
                  navigateTopicsWithKeyboard(event, index)
                }
                onPointerDown={clearFocusPreviewForPointer}
                onPointerEnter={(event) =>
                  previewTopicFromPointer(event, index)
                }
                onPointerLeave={clearPointerPreview}
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                registerTab={(element) => {
                  topicTabRefs.current[index] = element;
                }}
              />
            );
          })}
        </div>
      </div>

      <ProjectTechnicalDetail
        accessibleTopic={selectedTopic}
        detailId={detailId}
        displayedTopic={displayedTopic}
        key={displayedTopic.id}
        selectedTabId={`${detailId}-tab-${selectedTopic.id}`}
      />
    </section>
  );
}

function createDomSlug(projectName: string) {
  return projectName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
