import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22a",
  "wcag22aa",
];

type AxeResults = Awaited<ReturnType<AxeBuilder["analyze"]>>;

function describeRuleViolations(results: AxeResults, ruleId: string) {
  return results.violations
    .filter((violation) => violation.id === ruleId)
    .flatMap((violation) =>
      violation.nodes.map((node) => ({
        impact: violation.impact,
        rule: violation.id,
        target: node.target.join(" "),
      })),
    );
}

function describeSeriousViolations(results: AxeResults) {
  return results.violations
    .filter(
      (violation) =>
        violation.impact === "critical" ||
        violation.impact === "serious",
    )
    .flatMap((violation) =>
      violation.nodes.map((node) => ({
        impact: violation.impact,
        rule: violation.id,
        target: node.target.join(" "),
      })),
    );
}

async function analyzePage(page: Page) {
  return new AxeBuilder({ page }).withTags(wcagTags).analyze();
}

async function expectNoContrastViolations(page: Page) {
  const results = await analyzePage(page);

  expect(describeRuleViolations(results, "color-contrast")).toEqual([]);
}

async function expectNoSeriousViolations(page: Page) {
  const results = await analyzePage(page);

  expect(describeSeriousViolations(results)).toEqual([]);
}

test("home has no critical or serious accessibility violations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expectNoSeriousViolations(page);
});

test("404 has no critical or serious accessibility violations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/not-a-real-portfolio-page");

  await expectNoSeriousViolations(page);
});

test("home text meets WCAG AA contrast", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expectNoContrastViolations(page);
});

test("home exposes one main and one top-level contentinfo landmark", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const main = page.getByRole("main");
  const footer = page.getByRole("contentinfo");

  await expect(main).toHaveCount(1);
  await expect(footer).toHaveCount(1);
  expect(
    await footer.evaluate((element) => element.closest("main") === null),
  ).toBe(true);
});

test("404 exposes exactly one main landmark", async ({ page }) => {
  await page.goto("/not-a-real-portfolio-page");

  await expect(page.getByRole("main")).toHaveCount(1);
});

test("404 text meets WCAG AA contrast", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/not-a-real-portfolio-page");

  await expectNoContrastViolations(page);

  const homeLink = page.getByRole("link", { name: "home", exact: true });

  await homeLink.focus();
  await expect(homeLink).toHaveCSS("color", "rgb(99, 230, 211)");
  await expect(homeLink).toHaveCSS("outline-color", "rgb(255, 255, 255)");
  await expectNoContrastViolations(page);
});

test("home interaction states meet WCAG AA contrast", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const heroEmail = page.getByRole("link", {
    name: "email",
    exact: true,
  });

  await heroEmail.hover();
  await expectNoContrastViolations(page);

  await heroEmail.focus();
  await expect(heroEmail).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(heroEmail).toHaveCSS("outline-color", "rgb(255, 255, 255)");
  await expectNoContrastViolations(page);

  await page.locator(".technology-file").first().hover();
  await expectNoContrastViolations(page);

  const lensTabs = page.getByRole("tablist", { name: "Lens technical topics" });
  await lensTabs.getByRole("tab", { name: "Idempotency" }).hover();
  await expectNoContrastViolations(page);

  const consistencyTab = lensTabs.getByRole("tab", { name: "Consistency" });

  await consistencyTab.focus();
  await expect(consistencyTab).toHaveCSS(
    "outline-color",
    "rgb(99, 230, 211)",
  );
  await expect
    .poll(() =>
      consistencyTab.evaluate((element) => {
        return getComputedStyle(element, "::after").opacity;
      }),
    )
    .toBe("1");
  await expectNoContrastViolations(page);

  await page
    .locator(".footer-contact")
    .getByRole("link", { name: "hivvancode@gmail.com", exact: true })
    .hover();
  await expectNoContrastViolations(page);
});

test("mobile scroll regions are keyboard reachable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const results = await analyzePage(page);

  expect(
    describeRuleViolations(results, "scrollable-region-focusable"),
  ).toEqual([]);
});
