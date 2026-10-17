"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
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
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(0);
  const [tabOverflow, setTabOverflow] =
    useState<TabOverflow>(initialTabOverflow);
  const technicalTabsRef = useRef<HTMLDivElement | null>(null);
  const topicTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastRevealedTopicIndexRef = useRef(selectedTopicIndex);
  const selectedTopic = topics[selectedTopicIndex];
  const projectSlug = createDomSlug(projectName);
  const detailId = `${projectSlug}-technical-detail`;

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
    const technicalTabs = technicalTabsRef.current;
    const selectedTab = topicTabRefs.current[selectedTopicIndex];

    if (!technicalTabs || !selectedTab) {
      return;
    }

    if (selectedTopicIndex === 0) {
      technicalTabs.scrollLeft = 0;
    } else if (selectedTopicIndex === topics.length - 1) {
      technicalTabs.scrollLeft = technicalTabs.scrollWidth;
    } else {
      selectedTab.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
    }

    const frameId = requestAnimationFrame(updateTabOverflow);

    return () => cancelAnimationFrame(frameId);
  }, [selectedTopicIndex, topics.length, updateTabOverflow]);

  if (!selectedTopic) {
    return null;
  }

  function focusTopic(index: number) {
    setSelectedTopicIndex(index);
    topicTabRefs.current[index]?.focus();
  }

  function navigateTopicsWithKeyboard(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) {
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
          {topics.map((topic, index) => {
            const isSelected = index === selectedTopicIndex;
            const tabId = `${detailId}-tab-${topic.id}`;

            return (
              <ProjectTechnicalTab
                aria-controls={detailId}
                aria-selected={isSelected}
                id={tabId}
                key={topic.id}
                label={topic.label}
                onClick={() => setSelectedTopicIndex(index)}
                onKeyDown={(event) =>
                  navigateTopicsWithKeyboard(event, index)
                }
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
        detailId={detailId}
        key={selectedTopic.id}
        tabId={`${detailId}-tab-${selectedTopic.id}`}
        topic={selectedTopic}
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
