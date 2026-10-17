import type {
  ButtonHTMLAttributes,
  RefCallback,
} from "react";

type ProjectTechnicalTabProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "type"
> & {
  label: string;
  registerTab: RefCallback<HTMLButtonElement>;
};

export function ProjectTechnicalTab({
  label,
  registerTab,
  ...buttonProps
}: ProjectTechnicalTabProps) {
  return (
    <button
      {...buttonProps}
      className="project-technical-tab"
      ref={registerTab}
      type="button"
    >
      <span className="project-technical-tab-label">
        {label}
      </span>
    </button>
  );
}
