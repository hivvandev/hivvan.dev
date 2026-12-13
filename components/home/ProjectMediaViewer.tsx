"use client";

import { animate } from "animejs/animation";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { ProjectMediaCollection } from "@/lib/home";
import { createMotionScope } from "./animation";
import { ProjectMediaWindowFrame } from "./ProjectMediaWindowFrame";

type ProjectMediaViewerProps = {
  previewFit?: "contain" | "cover";
  projectMedia: ProjectMediaCollection;
  projectName: string;
};

type MediaTransitionDirection = "next" | "previous";

const previewTimeoutMs = 2500;

function ScreenshotPreview({
  media,
  loading,
}: {
  media: ProjectMediaCollection[number];
  loading: "lazy" | "eager";
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [useOriginal, setUseOriginal] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    if (!image || useOriginal) {
      return;
    }

    function showOriginal() {
      setUseOriginal(true);
    }

    if (image.complete) {
      if (!image.naturalWidth) {
        showOriginal();
      }
      return;
    }

    let timer: number;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) {
        timer = window.setTimeout(showOriginal, previewTimeoutMs);
      }
    });

    function stopWatching() {
      observer.disconnect();
      window.clearTimeout(timer);
    }

    image.addEventListener("load", stopWatching);
    image.addEventListener("error", showOriginal);
    observer.observe(image);

    return () => {
      stopWatching();
      image.removeEventListener("load", stopWatching);
      image.removeEventListener("error", showOriginal);
    };
  }, [useOriginal]);

  return (
    <Image
      ref={imageRef}
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      loading={loading}
      quality={85}
      sizes="(max-width: 980px) 86vw, 608px"
      unoptimized={useOriginal}
    />
  );
}

export function ProjectMediaViewer({
  previewFit = "contain",
  projectMedia,
  projectName,
}: ProjectMediaViewerProps) {
  const mediaCount = projectMedia.length;
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [transitionDirection, setTransitionDirection] =
    useState<MediaTransitionDirection>("next");
  const lightboxDialogRef = useRef<HTMLDialogElement | null>(null);
  const mediaIndexRef = useRef<HTMLSpanElement | null>(null);
  const mediaScreenButtonRef = useRef<HTMLButtonElement | null>(null);
  const mediaTransitionRef = useRef<HTMLSpanElement | null>(null);
  const viewerRootRef = useRef<HTMLDivElement | null>(null);
  const activeMedia = projectMedia[activeMediaIndex];
  const canGoPrevious = activeMediaIndex > 0;
  const canGoNext = activeMediaIndex < mediaCount - 1;
  // Keyed replacements may miss a new intersection event; selected images load immediately.
  const activeMediaLoading = activeMediaIndex === 0 ? "lazy" : "eager";
  const openImageLabel =
    `Open ${projectName} ${activeMedia.label} screenshot in large view`;

  useLayoutEffect(() => {
    const mediaTransition = mediaTransitionRef.current;
    const mediaIndexElement = mediaIndexRef.current;

    if (!mediaTransition || !mediaIndexElement) {
      return;
    }

    const horizontalEntryOffset =
      transitionDirection === "next" ? 30 : -30;
    const initialClipPath =
      transitionDirection === "next"
        ? "inset(0 0 0 18%)"
        : "inset(0 18% 0 0)";
    const scope = createMotionScope(
      { root: viewerRootRef },
      () => {
        animate(mediaTransition, {
          x: { from: horizontalEntryOffset },
          clipPath: { from: initialClipPath },
          opacity: { from: 0.38 },
          duration: 580,
          ease: "outExpo",
        });
        animate(mediaIndexElement, {
          y: { from: transitionDirection === "next" ? 12 : -12 },
          opacity: { from: 0 },
          duration: 460,
          ease: "outExpo",
        });
      },
    );

    return () => scope.revert();
  }, [activeMediaIndex, transitionDirection]);

  function selectMedia(
    mediaIndex: number,
    nextDirection: MediaTransitionDirection,
  ) {
    if (mediaIndex < 0 || mediaIndex >= mediaCount) {
      return;
    }

    setTransitionDirection(nextDirection);
    setActiveMediaIndex(mediaIndex);
  }

  function showPrevious() {
    selectMedia(activeMediaIndex - 1, "previous");
  }

  function showNext() {
    selectMedia(activeMediaIndex + 1, "next");
  }

  function openLightbox() {
    const lightboxDialog = lightboxDialogRef.current;

    if (lightboxDialog && !lightboxDialog.open) {
      lightboxDialog.showModal();
    }
  }

  function closeLightbox() {
    const lightboxDialog = lightboxDialogRef.current;

    if (lightboxDialog?.open) {
      lightboxDialog.close();
    }
  }

  function restoreViewerButtonFocus() {
    mediaScreenButtonRef.current?.focus({ preventScroll: true });
  }

  function navigateViewerWithKeyboard(
    event: KeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key === "ArrowLeft" && canGoPrevious) {
      event.preventDefault();
      showPrevious();
      return;
    }

    if (event.key === "ArrowRight" && canGoNext) {
      event.preventDefault();
      showNext();
    }
  }

  function closeLightboxFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
    const clickedElement = event.target as HTMLElement;

    if (clickedElement.dataset.lightboxClose === "true") {
      closeLightbox();
    }
  }

  function navigateLightboxWithKeyboard(
    event: KeyboardEvent<HTMLDialogElement>,
  ) {
    if (event.key === "Tab") {
      keepFocusInsideLightbox(event);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      showPrevious();
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      showNext();
    }
  }

  function keepFocusInsideLightbox(
    event: KeyboardEvent<HTMLDialogElement>,
  ) {
    const lightboxControls = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      ),
    );
    const firstControl = lightboxControls[0];
    const lastControl = lightboxControls[lightboxControls.length - 1];

    if (!firstControl || !lastControl) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstControl) {
      event.preventDefault();
      lastControl.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === lastControl) {
      event.preventDefault();
      firstControl.focus();
    }
  }

  return (
    <div
      aria-label={`${projectName} screenshots`}
      className="project-media"
      onKeyDown={navigateViewerWithKeyboard}
      ref={viewerRootRef}
      role="group"
    >
      <div className="project-media-window">
        <ProjectMediaWindowFrame />

        <div className="project-media-window-header">
          <span className="project-media-window-dots" aria-hidden="true">
            <span data-action="close">×</span>
            <span data-action="minimize">−</span>
            <span data-action="expand">□</span>
          </span>
          <span className="project-media-window-title">
            {projectName.toLowerCase()}.viewer
          </span>
          <span aria-hidden="true" className="project-media-index">
            <span key={activeMediaIndex} ref={mediaIndexRef}>
              {String(activeMediaIndex + 1).padStart(2, "0")}
            </span>
            <span> / {String(mediaCount).padStart(2, "0")}</span>
          </span>
        </div>

        <div className="project-media-window-content">
          <button
            aria-label={openImageLabel}
            className="project-media-screen"
            data-preview-fit={previewFit}
            onClick={openLightbox}
            ref={mediaScreenButtonRef}
            type="button"
          >
            <span
              className="project-media-transition"
              key={activeMedia.src}
              ref={mediaTransitionRef}
            >
              <ScreenshotPreview media={activeMedia} loading={activeMediaLoading} />
            </span>
          </button>

          <div className="project-media-controls">
            <button
              aria-label="Previous screenshot"
              className="project-media-control"
              disabled={!canGoPrevious}
              onClick={showPrevious}
              type="button"
            >
              &lt;
            </button>

            <span aria-live="polite" className="project-media-name">
              {activeMedia.label}
            </span>

            <button
              aria-label="Next screenshot"
              className="project-media-control"
              disabled={!canGoNext}
              onClick={showNext}
              type="button"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      <dialog
        aria-label={`${projectName} screenshot viewer`}
        className="project-lightbox"
        data-lightbox-close="true"
        onClick={closeLightboxFromBackdrop}
        onClose={restoreViewerButtonFocus}
        onKeyDown={navigateLightboxWithKeyboard}
        ref={lightboxDialogRef}
      >
        <p
          aria-atomic="true"
          aria-label={
            `Screenshot ${activeMediaIndex + 1} of ${mediaCount}`
          }
          className="project-lightbox-counter"
          role="status"
        >
          {activeMediaIndex + 1} / {mediaCount}
        </p>

        <button
          autoFocus
          aria-label="Close screenshot viewer"
          className="project-lightbox-close"
          onClick={closeLightbox}
          type="button"
        >
          ×
        </button>

        {mediaCount > 1 && (
          <button
            aria-label="Previous screenshot"
            className={
              "project-lightbox-control " +
              "project-lightbox-control-previous"
            }
            disabled={!canGoPrevious}
            onClick={showPrevious}
            type="button"
          >
            ←
          </button>
        )}

        <div className="project-lightbox-media" data-lightbox-close="true">
          <div className="project-lightbox-image-wrap">
            <Image
              key={activeMedia.src}
              src={activeMedia.src}
              alt={activeMedia.alt}
              width={activeMedia.width}
              height={activeMedia.height}
              unoptimized
            />
          </div>
        </div>

        {mediaCount > 1 && (
          <button
            aria-label="Next screenshot"
            className={
              "project-lightbox-control " +
              "project-lightbox-control-next"
            }
            disabled={!canGoNext}
            onClick={showNext}
            type="button"
          >
            →
          </button>
        )}
      </dialog>
    </div>
  );
}
