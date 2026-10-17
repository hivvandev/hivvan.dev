import type { Ref } from "react";

type HeroWindowControlProps = {
  action: "close" | "minimize" | "expand";
  buttonRef?: Ref<HTMLButtonElement>;
  controls?: string;
  disabled?: boolean;
  expanded?: boolean;
  label: string;
  onClick?: () => void;
  symbol: "×" | "−" | "expand";
};

export function HeroWindowControl({
  action,
  buttonRef,
  controls,
  disabled = false,
  expanded,
  label,
  onClick,
  symbol,
}: HeroWindowControlProps) {
  return (
    <button
      aria-controls={controls}
      aria-expanded={expanded}
      aria-label={label}
      className="hero-window-control"
      data-action={action}
      disabled={disabled}
      onClick={onClick}
      ref={buttonRef}
      type="button"
    >
      {symbol === "expand" ? (
        <svg
          aria-hidden="true"
          className="hero-window-control-expand"
          focusable="false"
          viewBox="0 0 12 12"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M1 5V1H5M7 1H11V5M11 7V11H7M5 11H1V7" />
        </svg>
      ) : (
        <span aria-hidden="true">{symbol}</span>
      )}
    </button>
  );
}
