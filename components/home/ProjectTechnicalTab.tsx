import { animate } from "animejs/animation";
import { useLayoutEffect, useRef } from "react";
import type {
  ButtonHTMLAttributes,
  RefCallback,
} from "react";
import { createMotionScope } from "./animation";

type ProjectTechnicalTabProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "type"
> & {
  isPressed: boolean;
  label: string;
  registerTab: RefCallback<HTMLButtonElement>;
  sequenceNumber: string;
};

const PRESSED_OFFSET = 5;
const PRESSED_SCALE = 0.95;

export function ProjectTechnicalTab({
  isPressed,
  label,
  registerTab,
  sequenceNumber,
  ...buttonProps
}: ProjectTechnicalTabProps) {
  const buttonFaceRef = useRef<HTMLSpanElement | null>(null);
  const tabButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasPressedRef = useRef(isPressed);

  useLayoutEffect(() => {
    const buttonFace = buttonFaceRef.current;
    const wasPressed = wasPressedRef.current;

    wasPressedRef.current = isPressed;

    if (!buttonFace || wasPressed === isPressed) {
      return;
    }

    const scope = createMotionScope(
      { root: tabButtonRef },
      () => {
        animate(buttonFace, {
          y: {
            from: wasPressed ? PRESSED_OFFSET : 0,
            to: isPressed ? PRESSED_OFFSET : 0,
          },
          scaleY: {
            from: wasPressed ? PRESSED_SCALE : 1,
            to: isPressed ? PRESSED_SCALE : 1,
          },
          duration: isPressed ? 180 : 260,
          ease: isPressed ? "outQuad" : "outExpo",
        });
      },
    );

    return () => scope.revert();
  }, [isPressed]);

  function registerButton(element: HTMLButtonElement | null) {
    tabButtonRef.current = element;
    registerTab(element);
  }

  return (
    <button
      {...buttonProps}
      className="project-technical-tab"
      data-pressed={isPressed ? "true" : "false"}
      ref={registerButton}
      type="button"
    >
      <span
        className="project-technical-tab-content"
        ref={buttonFaceRef}
      >
        <span
          aria-hidden="true"
          className="project-technical-tab-number"
        >
          {sequenceNumber}
        </span>
        <span className="project-technical-tab-label">
          {label}
        </span>
      </span>
    </button>
  );
}
