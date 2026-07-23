import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      {/* Routes own their landmarks so each page can place supporting regions correctly. */}
      {children}
    </div>
  );
}
