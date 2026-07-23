import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

type BrowserIssues = {
  consoleMessages: string[];
  pageErrors: string[];
  requestFailures: string[];
};

export function watchBrowserIssues(page: Page): BrowserIssues {
  const issues: BrowserIssues = {
    consoleMessages: [],
    pageErrors: [],
    requestFailures: [],
  };

  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      issues.consoleMessages.push(`${message.type()}: ${message.text()}`);
    }
  });

  page.on("pageerror", (error) => {
    issues.pageErrors.push(error.message);
  });

  page.on("requestfailed", (request) => {
    const failure = request.failure()?.errorText ?? "unknown failure";
    issues.requestFailures.push(
      `${request.method()} ${request.url()}: ${failure}`,
    );
  });

  return issues;
}

export function expectNoBrowserIssues(issues: BrowserIssues) {
  expect(issues.consoleMessages, "browser console output").toEqual([]);
  expect(issues.pageErrors, "uncaught browser errors").toEqual([]);
  expect(issues.requestFailures, "failed browser requests").toEqual([]);
}
