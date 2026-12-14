import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import {
  expectNoBrowserIssues,
  watchBrowserIssues,
} from "./browserIssues";
import { measureElement } from "./layoutAssertions";

test("leads with Purchase Reconciliation and keeps its topics independent of the viewer", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const project = page.locator(".project-entry").first();
  const heading = project.getByRole("heading", {
    level: 3,
    name: "Purchase Reconciliation",
  });
  const viewer = project.getByRole("group", {
    name: "Purchase Reconciliation screenshots",
  });
  const preview = viewer.locator(".project-media-screen");
  const next = viewer.getByRole("button", { name: "Next screenshot" });
  const panel = project.getByRole("tabpanel");
  const titleBox = await measureElement(heading, "Project title");
  const viewerBox = await measureElement(viewer, "Screenshot viewer");

  expect(viewerBox.x + viewerBox.width).toBeLessThan(titleBox.x);
  await expect(project.locator(".project-status")).toHaveText("Active Development");
  const repository = project.getByRole("link", {
    name: "View Purchase Reconciliation on GitHub",
  });
  await expect(repository).toBeVisible();
  await expect(repository).toHaveAttribute(
    "href",
    "https://github.com/hivvandev/purchase-reconciliation",
  );
  await expect(repository).toHaveAttribute("target", "_blank");
  await expect(repository).toHaveAttribute("rel", "noopener noreferrer");
  await expect(project.locator(".project-summary")).toContainText(
    "matches supplier invoices to purchase orders and delivery notes",
  );
  await expect(project.locator(".project-technology-label")).toHaveText([
    "Python 3.14",
    "FastAPI",
    "PostgreSQL 17",
    "Pydantic",
    "Ollama",
    "Tesseract",
    "Docker",
  ]);
  await expect(preview.locator("img")).toHaveAttribute("alt", /€216/);
  await expect(preview.locator("img")).toHaveCSS("object-fit", "contain");
  await expectImageLoaded(preview.locator("img"));
  await expect(project.getByRole("tab")).toHaveCount(5);
  await expect(panel).toContainText("Reconciliation works without a language model.");

  for (const [label, detail] of [
    ["Matching", "supplier, order number and line number"],
    ["AI validation", "leaves unsupported fields blank"],
    ["Idempotency", "the delivery counts only once"],
    ["Concurrency", "HTTP 409"],
  ]) {
    await project.getByRole("tab", { name: label }).click();
    await expect(panel).toContainText(detail);
  }

  const mediaName = viewer.locator(".project-media-name");
  await expect(mediaName).toHaveText("Invoice check");
  for (const label of [
    "PDF review",
    "Supplier follow-up",
    "Saved report",
    "Duplicate upload",
  ]) {
    await next.click();
    await expect(mediaName).toHaveText(label);
    await expectImageLoaded(preview.locator("img"));
  }

  await expect(next).toBeDisabled();
  await expect(panel).toContainText("HTTP 409");
  await preview.click();
  const dialog = page.getByRole("dialog", {
    name: "Purchase Reconciliation screenshot viewer",
  });
  await expect(dialog.getByRole("status")).toHaveText("5 / 5");
  await expectImageLoaded(dialog.locator("img"));
  await expect(dialog.locator("img")).toHaveAttribute("alt", /remains €0/);
  await expect(dialog.locator("img")).toHaveCSS("object-fit", "contain");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(preview).toBeFocused();
  expectNoBrowserIssues(issues);
});

test("shows the original screenshot when the preview optimizer stalls", async ({
  page,
}) => {
  const original = "/projects/forge/recovery-proof.png";
  await page.route("**/_next/image?*", async (route) => {
    const url = new URL(route.request().url());
    if (url.searchParams.get("url") === original) {
      await page.waitForEvent("close");
      return;
    }

    await route.continue();
  });

  await page.goto("/");
  const preview = projectByName(page, "Forge").locator(".project-media-screen img");
  await expectImageLoaded(preview);
  await expect(preview).toHaveJSProperty("currentSrc", new URL(original, page.url()).href);
});

test("keeps the expanded screenshot in sync with the counter", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/");

  const project = projectByName(page, "Purchase Reconciliation");
  await project.locator(".project-media-screen").click();
  const dialog = page.getByRole("dialog");
  const image = dialog.locator("img");
  const files = [
    "invoice-comparison",
    "invoice-reading",
    "follow-up-history",
    "review-report",
    "duplicate-delivery",
  ];

  for (const [index, file] of files.entries()) {
    if (index > 0) {
      await page.keyboard.press("ArrowRight");
    }

    await expect(dialog.getByRole("status")).toHaveText(`${index + 1} / 5`);
    await expectImageLoaded(image);
    const original = new URL(`/projects/purchase-reconciliation/${file}.png`, page.url());
    await expect(image).toHaveJSProperty("currentSrc", original.href);
  }
});

test.describe("high-density project media", () => {
  test.use({ deviceScaleFactor: 2 });

  test("enlarges Purchase Reconciliation screenshots on phones and desktops", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const [width, height] of [
      [390, 900],
      [844, 390],
      [932, 430],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");

      const viewer = page.getByRole("group", {
        name: "Purchase Reconciliation screenshots",
      });
      const preview = viewer.locator(".project-media-screen");
      await expectImageLoaded(preview.locator("img"));
      const screen = await measureElement(preview, "Screenshot preview");
      const previewWidth = await visibleScreenshotWidth(preview.locator("img"));
      await preview.click();

      const image = page.getByRole("dialog").locator("img");
      await expectImageLoaded(image);
      const enlarged = await measureElement(image, "Enlarged screenshot");
      expect(enlarged.width).toBeGreaterThan(screen.width);
      expect(await visibleScreenshotWidth(image)).toBeGreaterThan(previewWidth);
      await page.keyboard.press("Escape");
    }
  });
});

test("renders Forge with its recovery evidence on the right", async ({ page }) => {
  const issues = watchBrowserIssues(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const forgeProject = projectByName(page, "Forge");
  const heading = forgeProject.getByRole("heading", {
    level: 3,
    name: "Forge",
  });
  const editorialHeading = forgeProject.locator(
    ".project-editorial-heading",
  );
  const mediaGroup = forgeProject.getByRole("group", {
    name: "Forge screenshots",
  });
  const mediaWindow = mediaGroup.locator(".project-media-window");
  const previewButton = mediaGroup.locator(".project-media-screen");
  const previewImage = previewButton.locator("img");
  const summary = forgeProject.locator(".project-editorial-summary");
  const status = forgeProject.locator(".project-status");
  const technicalTabs = forgeProject.getByRole("tab");
  const technicalReadout = forgeProject.getByRole("tabpanel");
  const technologyLabels = forgeProject.locator(
    ".project-technology-label",
  );

  await expect(forgeProject).toHaveAttribute(
    "data-project-entry",
    "forge",
  );
  await expect(
    forgeProject.getByText("Active Development", { exact: true }),
  ).toBeVisible();
  await expect(forgeProject.locator(".project-summary")).toContainText(
    "local-first execution engine for declarative data pipelines",
  );
  await expect(mediaGroup.locator(".project-media-name")).toHaveText(
    "Recovery proof",
  );
  await expect(previewButton).toHaveAttribute("data-preview-fit", "cover");
  await expect(previewImage).toHaveCSS("object-fit", "cover");
  await expect(previewImage).toHaveCSS("object-position", "50% 0%");
  await expect(summary).toHaveCSS("text-align", "left");
  await expectImageLoaded(previewImage);

  const nextScreenshot = mediaGroup.getByRole("button", {
    name: "Next screenshot",
  });

  for (const mediaName of ["Activity", "Pipeline", "Overview"]) {
    await nextScreenshot.click();
    await expect(mediaGroup.locator(".project-media-name")).toHaveText(
      mediaName,
    );
    await expectImageLoaded(previewButton.locator("img"));
  }

  await expect(mediaGroup.locator(".project-media-index")).toContainText(
    "04 / 04",
  );
  await expect(nextScreenshot).toBeDisabled();
  await expect(technicalTabs).toHaveCount(5);
  await expect(
    forgeProject.getByRole("tab", { name: "Versioning" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(technicalReadout).toContainText(
    "Every execution uses a fixed pipeline version",
  );
  await expect(technologyLabels).toHaveText([
    "Python 3.14",
    "FastAPI",
    "PostgreSQL 18",
    "SQLAlchemy 2",
    "Alembic",
    "React 19",
    "Docker",
  ]);

  const topicExpectations = [
    {
      label: "Versioning",
      summary: "Every execution uses a fixed pipeline version",
      detail: "immutable version with a checksum",
    },
    {
      label: "Ownership",
      summary: "Only the current worker can advance an execution",
      detail: "new lease generation",
    },
    {
      label: "Retry",
      summary: "Retries survive worker replacement",
      detail: "fixed budget of three attempts",
    },
    {
      label: "Recovery",
      summary: "Receipts show whether a batch was committed",
      detail: "advancing the checkpoint or repeating the batch",
    },
    {
      label: "Crash demo",
      summary: "bundled demo verifies the recovery path",
      detail: "no duplicate business keys were written",
    },
  ];

  for (const topic of topicExpectations) {
    await forgeProject.getByRole("tab", { name: topic.label }).click();
    await expect(technicalReadout).toContainText(topic.summary);
    await expect(technicalReadout).toContainText(topic.detail);
  }

  const mediaBox = await mediaWindow.boundingBox();
  const headingBox = await heading.boundingBox();
  const statusBox = await status.boundingBox();
  const summaryBox = await summary.boundingBox();
  const editorialHeadingBox = await editorialHeading.boundingBox();
  const summaryFontSize = Number.parseFloat(
    await summary.evaluate((element) => getComputedStyle(element).fontSize),
  );

  if (
    !mediaBox ||
    !headingBox ||
    !statusBox ||
    !summaryBox ||
    !editorialHeadingBox
  ) {
    throw new Error("Forge project orientation is not measurable.");
  }

  expect(mediaBox.x).toBeGreaterThan(headingBox.x);
  expect(mediaBox.y).toBeGreaterThanOrEqual(headingBox.y);
  expect(mediaBox.y - headingBox.y).toBeGreaterThanOrEqual(28);
  expect(mediaBox.y - headingBox.y).toBeLessThanOrEqual(36);
  expect(statusBox.y + statusBox.height).toBeLessThanOrEqual(headingBox.y);
  expect(
    headingBox.y - (statusBox.y + statusBox.height),
  ).toBeLessThanOrEqual(8);
  expect(summaryBox.y - (headingBox.y + headingBox.height)).toBeGreaterThanOrEqual(
    20,
  );
  expect(summaryBox.y - (headingBox.y + headingBox.height)).toBeLessThanOrEqual(
    28,
  );
  expect(summaryFontSize).toBeLessThanOrEqual(21);
  expect(
    Math.abs(
      editorialHeadingBox.y + editorialHeadingBox.height -
        (mediaBox.y + mediaBox.height),
    ),
  ).toBeLessThanOrEqual(48);

  await previewButton.click();

  const dialog = page.getByRole("dialog", {
    name: "Forge screenshot viewer",
  });
  const lightboxImage = dialog.locator(".project-lightbox-image-wrap img");

  await expect(dialog).toBeVisible();
  await expect(lightboxImage).toHaveCSS("object-fit", "contain");
  await expectImageLoaded(lightboxImage);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  expectNoBrowserIssues(issues);
});

test("renders and operates the Tracer project", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const tracerProject = projectByName(page, "Tracer");
  const technicalTabs = tracerProject.getByRole("tab");
  const localFirstTab = tracerProject.getByRole("tab", {
    name: "Local-first",
  });
  const moneyIntegrityTab = tracerProject.getByRole("tab", {
    name: "Money integrity",
  });
  const readout = tracerProject.getByRole("tabpanel");
  const mediaGroup = tracerProject.getByRole("group", {
    name: "Tracer screenshots",
  });
  const tracerHeading = tracerProject.getByRole("heading", {
    level: 3,
    name: "Tracer",
  });
  const screenName = mediaGroup.locator(".project-media-name");
  const screenImage = mediaGroup.locator(".project-media-screen img");

  await mediaGroup.scrollIntoViewIfNeeded();
  await expect(mediaGroup).toBeVisible();
  await expect(screenName).toHaveText("Overview");
  await expectImageLoaded(screenImage);
  await expect(technicalTabs).toHaveCount(5);
  await expect(localFirstTab).toHaveAttribute("aria-selected", "true");
  await expect(readout).toContainText(
    "SQLite data stays local without a hosted backend.",
  );

  const mediaBox = await mediaGroup.boundingBox();
  const headingBox = await tracerHeading.boundingBox();

  if (!mediaBox || !headingBox) {
    throw new Error("Tracer project orientation is not measurable.");
  }

  expect(mediaBox.x).toBeGreaterThan(headingBox.x);

  await localFirstTab.focus();
  await localFirstTab.press("ArrowRight");
  await expect(moneyIntegrityTab).toBeFocused();
  await expect(readout).toContainText(
    "EUR amounts are stored as integer cents",
  );

  await moneyIntegrityTab.click();
  await page.mouse.move(1, 1);
  await expect(moneyIntegrityTab).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(readout).toContainText(
    "EUR amounts are stored as integer cents",
  );

  await moneyIntegrityTab.click();
  await page.mouse.move(1, 1);
  await expect(moneyIntegrityTab).toHaveAttribute(
    "aria-selected",
    "true",
  );

  await localFirstTab.click();
  await expect(localFirstTab).toHaveAttribute("aria-selected", "true");

  const documentWidth = await page.evaluate(() => {
    return document.documentElement.scrollWidth;
  });
  const viewport = page.viewportSize();

  if (!viewport) {
    throw new Error("Tracer viewport is not measurable.");
  }

  expect(documentWidth).toBe(viewport.width);

  expectNoBrowserIssues(issues);
});

test("keeps each project summary in its intended editorial flow", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const lensProject = projectByName(page, "Lens");
  const tracerProject = projectByName(page, "Tracer");
  const forgeProject = projectByName(page, "Forge");

  await expect(
    forgeProject.getByText("Active Development", { exact: true }),
  ).toBeVisible();
  await expect(
    lensProject.getByText("Active Development", { exact: true }),
  ).toBeVisible();
  await expect(
    tracerProject.getByText("Active Development", { exact: true }),
  ).toBeVisible();

  const lensTitleBox = await lensProject
    .getByRole("heading", { level: 3, name: "Lens" })
    .boundingBox();
  const lensLead = lensProject.locator(
    ".project-editorial-summary-lead",
  );
  const lensBodyBox = await lensProject
    .locator(".project-editorial-summary-body")
    .boundingBox();
  const tracerTitleBox = await tracerProject
    .getByRole("heading", { level: 3, name: "Tracer" })
    .boundingBox();
  const tracerBodyBox = await tracerProject
    .locator(".project-editorial-summary-body")
    .boundingBox();

  if (
    !lensTitleBox ||
    !lensBodyBox ||
    !tracerTitleBox ||
    !tracerBodyBox
  ) {
    throw new Error("Project summary flow is not measurable.");
  }

  await expect(lensLead).toHaveText(
    "I built Lens\nto turn noisy\noperational",
  );
  await expect(
    lensProject.locator(".project-editorial-summary-body"),
  ).toHaveText(/^events into traceable incidents\./);
  expect(lensBodyBox.y).toBeGreaterThan(
    lensTitleBox.y + lensTitleBox.height,
  );
  expect(tracerBodyBox.y).toBeGreaterThan(
    tracerTitleBox.y + tracerTitleBox.height,
  );
  expect(
    Math.abs(tracerBodyBox.x - tracerTitleBox.x),
  ).toBeLessThanOrEqual(1);

  expectNoBrowserIssues(issues);
});

test("exposes the same project capabilities across the portfolio", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const forgeProject = projectByName(page, "Forge");
  const lensProject = projectByName(page, "Lens");
  const tracerProject = projectByName(page, "Tracer");

  const lensStack = lensProject.locator(".project-technology-bar");
  const lensTechnicalTabs = lensProject.getByRole("tab");
  const scoringTab = lensProject.getByRole("tab", {
    name: "Scoring",
  });
  const idempotencyTab = lensProject.getByRole("tab", {
    name: "Idempotency",
  });
  const tracerStack = tracerProject.locator(".project-technology-bar");

  await expect(
    forgeProject.locator(".project-technical-tab-number"),
  ).toHaveCount(0);
  await expect(lensTechnicalTabs).toHaveCount(5);
  await expect(scoringTab).toHaveAttribute("aria-selected", "true");
  await expect(scoringTab).toHaveCSS("background-color", "rgb(179, 13, 39)");
  await expect(idempotencyTab).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0.97)",
  );
  await expect(
    lensProject.locator(".project-technical-detail"),
  ).toContainText("Repeated events produce a deterministic priority.");
  await expect(
    lensProject.locator(".project-technical-index svg"),
  ).toHaveCount(0);
  await settleLensSummaryAnimation(lensProject);

  await idempotencyTab.hover();
  await expect(scoringTab).toHaveAttribute("aria-selected", "true");
  await expect(idempotencyTab).toHaveAttribute(
    "aria-selected",
    "false",
  );
  await expect(
    lensProject.getByRole("tabpanel"),
  ).toContainText("Repeated events produce a deterministic priority.");
  await expect
    .poll(() =>
      idempotencyTab.evaluate((element) => {
        return getComputedStyle(element, "::after").opacity;
      }),
    )
    .toBe("1");
  await expect(
    lensProject.locator(".project-media-window-seam"),
  ).toHaveCount(1);
  await expect(
    tracerProject.locator(".project-technical-tab-number"),
  ).toHaveCount(0);
  await expect(tracerProject.locator(".project-media")).toHaveCount(1);
  await expect(
    tracerProject.locator(".project-media-window-seam"),
  ).toHaveCount(1);
  await expect(
    lensProject.locator(".project-media-window-frame"),
  ).toHaveCSS(
    "transform",
    "matrix(-1, 0, 0, 1, 0, 0)",
  );
  await expect(
    tracerProject.locator(".project-media-window-frame"),
  ).toHaveCSS("transform", "none");
  await expect(
    forgeProject.locator(".project-media-window-frame"),
  ).toHaveCSS("transform", "none");
  const forgeTitle = forgeProject.getByRole("heading", {
    level: 3,
    name: "Forge",
  });
  const lensTitle = lensProject.getByRole("heading", {
    level: 3,
    name: "Lens",
  });
  const tracerTitle = tracerProject.getByRole("heading", {
    level: 3,
    name: "Tracer",
  });
  const lensSummary = lensProject.locator(".project-summary");
  const tracerSummary = tracerProject.locator(".project-summary");
  const lensTitleScale = await lensTitle.evaluate((element) => {
    const transform = getComputedStyle(element).transform;

    return new DOMMatrix(transform).d;
  });

  expect(
    Number.parseFloat(
      await lensTitle.evaluate(
        (element) => getComputedStyle(element).fontSize,
      ),
    ),
  ).toBeGreaterThan(140);
  await expect(lensTitle).toHaveCSS("color", "rgb(99, 230, 211)");
  await expect(lensTitle).toHaveCSS("font-weight", "800");
  await expect(lensTitle).toHaveCSS(
    "text-shadow",
    "rgba(99, 230, 211, 0.28) 4px 4px 0px",
  );
  await expect(tracerTitle).toHaveCSS("color", "rgb(99, 230, 211)");
  await expect(tracerTitle).toHaveCSS(
    "text-shadow",
    "rgba(99, 230, 211, 0.28) -4px 4px 0px",
  );
  await expect(forgeTitle).toHaveCSS("color", "rgb(99, 230, 211)");
  await expect(forgeTitle).toHaveCSS(
    "text-shadow",
    "rgba(99, 230, 211, 0.28) -4px 4px 0px",
  );
  expect(lensTitleScale).toBeCloseTo(1, 2);
  expect(
    await lensTitle.evaluate(
      (element) => getComputedStyle(element).fontFamily,
    ),
  ).toContain("tektur");
  await expect(lensSummary).toHaveCSS("text-align", "justify");
  await expect(lensSummary).toHaveCSS("font-weight", "500");
  await expect(lensSummary).toHaveCSS("color", "rgb(244, 250, 249)");
  const lensSummarySize = Number.parseFloat(
    await lensSummary.evaluate(
      (element) => getComputedStyle(element).fontSize,
    ),
  );
  const tracerSummarySize = Number.parseFloat(
    await tracerSummary.evaluate(
      (element) => getComputedStyle(element).fontSize,
    ),
  );

  expect(Math.abs(tracerSummarySize - lensSummarySize)).toBeLessThanOrEqual(
    0.1,
  );
  await expect(lensStack).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(
    lensStack.locator(".project-technology-label").first(),
  ).toHaveCSS("color", "rgb(244, 250, 249)");

  const lensMediaBox = await lensProject
    .locator(".project-media")
    .boundingBox();
  const lensHeadingBox = await lensProject
    .locator(".project-heading")
    .boundingBox();
  const lensStackBox = await lensStack.boundingBox();
  const lensTechnicalBox = await lensProject
    .locator(".project-technical-index")
    .boundingBox();
  const lensTechnicalTabsBox = await lensProject
    .locator(".project-technical-tabs")
    .boundingBox();
  const lensTechnicalTabBoxes = await lensProject
    .locator(".project-technical-tab")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const bounds = element.getBoundingClientRect();

        return {
          height: bounds.height,
          width: bounds.width,
          x: bounds.x,
          y: bounds.y,
        };
      }),
    );
  const lensTechnicalDetailBox = await lensProject
    .locator(".project-technical-detail")
    .boundingBox();
  const lensTechnicalHeading = lensProject.locator(
    ".project-technical-detail h4",
  );
  const lensTechnicalBody = lensProject.locator(
    ".project-technical-detail p",
  );
  const lensTechnicalHeadingBox = await lensTechnicalHeading.boundingBox();
  const lensTechnicalBodyBox = await lensTechnicalBody.boundingBox();
  const lensTechnicalScrambleCount = await lensProject
    .locator(".project-technical-scramble")
    .count();
  const tracerHeadingBox = await tracerProject
    .locator(".project-heading")
    .boundingBox();
  const tracerMediaBox = await tracerProject
    .locator(".project-media")
    .boundingBox();
  const tracerTechnicalBox = await tracerProject
    .locator(".project-technical-index")
    .boundingBox();
  const tracerStackBox = await tracerStack.boundingBox();

  if (
    !lensMediaBox ||
    !lensHeadingBox ||
    !lensStackBox ||
    !lensTechnicalBox ||
    !lensTechnicalTabsBox ||
    !lensTechnicalDetailBox ||
    !lensTechnicalHeadingBox ||
    !lensTechnicalBodyBox ||
    !tracerHeadingBox ||
    !tracerMediaBox ||
    !tracerTechnicalBox ||
    !tracerStackBox
  ) {
    throw new Error("Project panels are not measurable.");
  }

  expect(lensMediaBox.x).toBeLessThan(lensHeadingBox.x);
  expect(
    Math.abs(lensMediaBox.height - lensHeadingBox.height),
  ).toBeLessThanOrEqual(60);
  const contentToTechnicalGap =
    lensTechnicalBox.y -
    Math.max(
      lensHeadingBox.y + lensHeadingBox.height,
      lensMediaBox.y + lensMediaBox.height,
    );

  expect(contentToTechnicalGap).toBeGreaterThanOrEqual(30);
  expect(contentToTechnicalGap).toBeLessThanOrEqual(36);
  expect(Math.abs(lensTechnicalBox.x - lensMediaBox.x)).toBeLessThanOrEqual(
    1,
  );
  expect(lensTechnicalBox.width).toBeGreaterThan(lensMediaBox.width);
  expect(lensTechnicalDetailBox.y).toBeGreaterThan(
    lensTechnicalTabsBox.y + lensTechnicalTabsBox.height,
  );
  expect(
    Math.abs(lensTechnicalDetailBox.x - lensTechnicalBox.x),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(lensTechnicalDetailBox.width - lensTechnicalBox.width),
  ).toBeLessThanOrEqual(2);
  expect(lensTechnicalTabBoxes).toHaveLength(5);

  for (let index = 0; index < lensTechnicalTabBoxes.length - 1; index += 1) {
    const currentTab = lensTechnicalTabBoxes[index];
    const nextTab = lensTechnicalTabBoxes[index + 1];
    const distanceBetweenTabs =
      nextTab.x - currentTab.x - currentTab.width;

    expect(distanceBetweenTabs).toBeGreaterThanOrEqual(1.5);
    expect(distanceBetweenTabs).toBeLessThanOrEqual(2.5);
  }

  const tabsToDetailGap =
    lensTechnicalDetailBox.y -
    lensTechnicalTabsBox.y -
    lensTechnicalTabsBox.height;

  expect(tabsToDetailGap).toBeLessThanOrEqual(48);
  expect(
    Math.abs(lensTechnicalBodyBox.x - lensTechnicalHeadingBox.x),
  ).toBeLessThanOrEqual(1);
  expect(lensTechnicalBodyBox.y).toBeGreaterThan(
    lensTechnicalHeadingBox.y + lensTechnicalHeadingBox.height,
  );
  const detailToStackGap =
    lensStackBox.y -
    lensTechnicalDetailBox.y -
    lensTechnicalDetailBox.height;

  expect(detailToStackGap).toBeGreaterThanOrEqual(30);
  expect(detailToStackGap).toBeLessThanOrEqual(34);
  expect(lensTechnicalScrambleCount).toBe(2);
  await expect(lensTechnicalHeading).toHaveCSS(
    "color",
    "rgb(244, 250, 249)",
  );
  await expect(lensTechnicalHeading).toHaveCSS("white-space", "nowrap");
  await expect(lensTechnicalBody).toHaveCSS(
    "color",
    "rgba(244, 250, 249, 0.7)",
  );
  await expect(lensTechnicalBody).toHaveCSS("text-align", "justify");
  expect(lensStackBox.width).toBeGreaterThan(lensHeadingBox.width);
  expect(tracerMediaBox.x).toBeGreaterThan(tracerHeadingBox.x);
  expect(
    Math.abs(tracerTechnicalBox.x - tracerHeadingBox.x),
  ).toBeLessThanOrEqual(1);
  expect(tracerTechnicalBox.width).toBeGreaterThan(tracerMediaBox.width);
  expect(
    Math.abs(tracerStackBox.width - tracerTechnicalBox.width),
  ).toBeLessThanOrEqual(1);
  const tracerContentToTechnicalGap =
    tracerTechnicalBox.y -
    Math.max(
      tracerHeadingBox.y + tracerHeadingBox.height,
      tracerMediaBox.y + tracerMediaBox.height,
    );

  expect(tracerContentToTechnicalGap).toBeGreaterThanOrEqual(30);
  expect(tracerContentToTechnicalGap).toBeLessThanOrEqual(36);

  expectNoBrowserIssues(issues);
});

test("operates the Lens technical index with the keyboard", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const lensProject = projectByName(page, "Lens");
  const scoringTab = lensProject.getByRole("tab", {
    name: "Scoring",
  });
  const idempotencyTab = lensProject.getByRole("tab", {
    name: "Idempotency",
  });
  const deliveryTab = lensProject.getByRole("tab", {
    name: "Delivery",
  });
  const readout = lensProject.getByRole("tabpanel");

  await scoringTab.focus();
  await scoringTab.press("ArrowDown");
  await expect(idempotencyTab).toBeFocused();
  await expect(idempotencyTab).toHaveAttribute("aria-selected", "true");

  await idempotencyTab.press("End");
  await expect(deliveryTab).toBeFocused();
  await expect(readout).toContainText(
    "Notifications move through an outbox.",
  );

  expectNoBrowserIssues(issues);
});

test("keeps the focused Lens topic selected after pointer movement", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const lensProject = projectByName(page, "Lens");
  const scoringTab = lensProject.getByRole("tab", {
    name: "Scoring",
  });
  const idempotencyTab = lensProject.getByRole("tab", {
    name: "Idempotency",
  });

  await scoringTab.focus();
  await scoringTab.press("ArrowRight");
  await expect(idempotencyTab).toBeFocused();

  await idempotencyTab.hover();
  await page.mouse.move(1, 1);

  await expect(idempotencyTab).toBeFocused();
  await expect(idempotencyTab).toHaveAttribute("aria-selected", "true");
  await expect(idempotencyTab).toHaveAttribute("tabindex", "0");

  expectNoBrowserIssues(issues);
});

test("selects Lens technical menu buttons", async ({ page }) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const lensProject = projectByName(page, "Lens");
  const scoringTab = lensProject.getByRole("tab", {
    name: "Scoring",
  });
  const idempotencyTab = lensProject.getByRole("tab", {
    name: "Idempotency",
  });
  const readout = lensProject.getByRole("tabpanel");

  await expect(scoringTab).toHaveAttribute("aria-selected", "true");
  await expect(readout).toHaveAccessibleName("Scoring");

  await idempotencyTab.dispatchEvent("pointerenter", {
    pointerType: "touch",
  });
  await expect(scoringTab).toHaveAttribute("aria-selected", "true");

  await settleLensSummaryAnimation(lensProject);
  await idempotencyTab.hover();
  await expect(scoringTab).toHaveAttribute("aria-selected", "true");
  await expect(idempotencyTab).toHaveAttribute("aria-selected", "false");
  await expect(idempotencyTab).toHaveCSS("color", "rgb(99, 230, 211)");
  await expect(readout).toHaveAccessibleName("Scoring");
  await expect(readout).toContainText(
    "Repeated events produce a deterministic priority.",
  );
  await expect
    .poll(() =>
      idempotencyTab.evaluate((element) => {
        return getComputedStyle(element, "::after").opacity;
      }),
    )
    .toBe("1");

  await idempotencyTab.click();
  await expect(idempotencyTab).toHaveAttribute("aria-selected", "true");
  await expect(readout).toHaveAccessibleName("Idempotency");
  await expect(readout).toContainText(
    "Exact retries recover the existing ingest result.",
  );
  await expect(idempotencyTab).toHaveCSS(
    "background-color",
    "rgb(179, 13, 39)",
  );

  await idempotencyTab.click();
  await expect(idempotencyTab).toHaveAttribute("aria-selected", "true");

  await scoringTab.click();
  await expect(scoringTab).toHaveAttribute("aria-selected", "true");
  await expect(readout).toHaveAccessibleName("Scoring");
  await expect(readout).toContainText("deterministic priority");
  await expect(idempotencyTab).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0.97)",
  );

  expectNoBrowserIssues(issues);
});

test("keeps project readouts and technology bars stable", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const lensProject = projectByName(page, "Lens");
  const lensSurface = lensProject.locator(".project-editorial-layout");
  const lensMedia = lensProject.locator(".project-media");
  const lensTechnical = lensProject.locator(".project-technical-index");
  const lensStack = lensProject.locator(".project-technology-bar");
  const idempotencyTab = lensProject.getByRole("tab", {
    name: "Idempotency",
  });
  const lensReadout = lensProject.getByRole("tabpanel");
  const tracerProject = projectByName(page, "Tracer");
  const tracerSurface = tracerProject.locator(".project-editorial-layout");
  const tracerMedia = tracerProject.locator(".project-media");
  const tracerTechnical = tracerProject.locator(
    ".project-technical-index",
  );
  const tracerStack = tracerProject.locator(".project-technology-bar");
  const recoveryTab = tracerProject.getByRole("tab", {
    name: "Recovery",
  });
  const tracerReadout = tracerProject.getByRole("tabpanel");
  const initialLensBox = await lensSurface.boundingBox();
  const initialLensMediaBox = await lensMedia.boundingBox();
  const initialLensTechnicalBox = await lensTechnical.boundingBox();
  const initialLensStackBox = await lensStack.boundingBox();
  const initialTracerBox = await tracerSurface.boundingBox();
  const initialTracerMediaBox = await tracerMedia.boundingBox();
  const initialTracerTechnicalBox = await tracerTechnical.boundingBox();
  const initialTracerStackBox = await tracerStack.boundingBox();

  if (
    !initialLensBox ||
    !initialLensMediaBox ||
    !initialLensTechnicalBox ||
    !initialLensStackBox ||
    !initialTracerBox ||
    !initialTracerMediaBox ||
    !initialTracerTechnicalBox ||
    !initialTracerStackBox
  ) {
    throw new Error("Project panels are not measurable.");
  }

  await idempotencyTab.click();
  await expect(idempotencyTab).toHaveAttribute("aria-selected", "true");
  await expect(lensReadout).toContainText(
    "Exact retries recover the existing ingest result.",
  );
  await recoveryTab.click();
  await expect(recoveryTab).toHaveAttribute("aria-selected", "true");
  await expect(tracerReadout).toContainText(
    "Backups support validation before restore.",
  );

  const updatedLensBox = await lensSurface.boundingBox();
  const updatedLensStackBox = await lensStack.boundingBox();
  const updatedTracerBox = await tracerSurface.boundingBox();
  const updatedTracerStackBox = await tracerStack.boundingBox();

  if (
    !updatedLensBox ||
    !updatedLensStackBox ||
    !updatedTracerBox ||
    !updatedTracerStackBox
  ) {
    throw new Error("Updated project panels are not measurable.");
  }

  const initialLensStackOffset =
    initialLensStackBox.y - initialLensBox.y;
  const updatedLensStackOffset =
    updatedLensStackBox.y - updatedLensBox.y;
  const initialTracerStackOffset =
    initialTracerStackBox.y - initialTracerBox.y;
  const updatedTracerStackOffset =
    updatedTracerStackBox.y - updatedTracerBox.y;
  const lensMediaToMenuGap =
    initialLensTechnicalBox.y -
    (initialLensMediaBox.y + initialLensMediaBox.height);
  const tracerMediaToMenuGap =
    initialTracerTechnicalBox.y -
    (initialTracerMediaBox.y + initialTracerMediaBox.height);

  expect(
    Math.abs(lensMediaToMenuGap - tracerMediaToMenuGap),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(initialLensBox.height - updatedLensBox.height),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(initialLensStackOffset - updatedLensStackOffset),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(initialTracerBox.height - updatedTracerBox.height),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(initialTracerStackOffset - updatedTracerStackOffset),
  ).toBeLessThanOrEqual(1);
  expectNoBrowserIssues(issues);
});

test("keeps project transitions static with reduced motion", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const lensProject = projectByName(page, "Lens");
  const editorialSummary = lensProject.locator(
    ".project-editorial-summary > [aria-hidden='true']",
  );
  const mediaIndex = lensProject.locator(
    ".project-media-index > span",
  ).first();
  const mediaTransition = lensProject.locator(
    ".project-media-transition",
  );
  const mediaName = lensProject.locator(".project-media-name");

  await expect(editorialSummary).not.toHaveAttribute("style");
  await expect(mediaIndex).not.toHaveAttribute("style");
  await expect(mediaTransition).not.toHaveAttribute("style");

  await lensProject.getByRole("button", {
    name: "Next screenshot",
  }).click();

  await expect(mediaName).toHaveText("Incidents");
  await expect(mediaIndex).not.toHaveAttribute("style");
  await expect(
    lensProject.locator(".project-media-transition"),
  ).not.toHaveAttribute("style");

  await lensProject.getByRole("tab", {
    name: "Idempotency",
  }).click();

  const technicalDetail = lensProject.getByRole("tabpanel");
  const technicalScrambleText = technicalDetail.locator(
    ".project-technical-scramble",
  );
  const selectedTechnicalButton = lensProject.locator(
    ".project-technical-tab[aria-selected='true']",
  );

  await expect(technicalDetail).toContainText(
    "Exact retries recover the existing ingest result.",
  );
  await expect(technicalScrambleText).toHaveCount(2);
  await expect(technicalScrambleText.first()).toHaveText(
    "Exact retries recover the existing ingest result.",
  );
  await expect(technicalScrambleText.nth(1)).toHaveText(
    /POST \/api\/events hashes the canonical event identity/,
  );
  await expect(technicalScrambleText.first()).not.toHaveAttribute("style");
  await expect(technicalScrambleText.nth(1)).not.toHaveAttribute("style");
  const reducedTransitionDuration = Number.parseFloat(
    await selectedTechnicalButton.evaluate(
      (element) => getComputedStyle(element).transitionDuration,
    ),
  );

  expect(reducedTransitionDuration).toBeLessThanOrEqual(0.00001);

  expectNoBrowserIssues(issues);
});

test("navigates the Lens screen and opens the active image", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const mediaGroup = page.getByRole("group", {
    name: "Lens screenshots",
  });
  const screenName = mediaGroup.locator(".project-media-name");
  const previous = mediaGroup.getByRole("button", {
    name: "Previous screenshot",
  });
  const nextButton = mediaGroup.getByRole("button", {
    name: "Next screenshot",
  });
  const screenImage = mediaGroup.locator(".project-media-screen img");

  await expect(screenName).toHaveText("Dashboard");
  await expectImageLoaded(screenImage);

  await expect(previous).toBeDisabled();

  await nextButton.click();
  await nextButton.click();
  await nextButton.click();
  await expect(screenName).toHaveText("Timeline");
  await expect(nextButton).toBeDisabled();
  await expectImageLoaded(screenImage);

  const activeScreen = mediaGroup.getByRole("button", {
    name: "Open Lens Timeline screenshot in large view",
  });
  const screenButton = mediaGroup.locator(".project-media-screen");

  await activeScreen.click();

  const dialog = page.getByRole("dialog", {
    name: "Lens screenshot viewer",
  });
  const lightboxPrevious = dialog.getByRole("button", {
    name: "Previous screenshot",
  });
  const lightboxNext = dialog.getByRole("button", {
    name: "Next screenshot",
  });
  const counter = dialog.getByRole("status");
  const largeImage = dialog.locator(".project-lightbox-image-wrap img");

  await expect(dialog).toBeVisible();
  await expect(counter).toHaveText("4 / 4");
  await expect(lightboxNext).toBeDisabled();
  await expectImageLoaded(largeImage);

  await lightboxPrevious.click();
  await expect(counter).toHaveText("3 / 4");
  await expectImageLoaded(largeImage);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(screenButton).toBeFocused();

  expectNoBrowserIssues(issues);
});

test.describe("mobile project media", () => {
  test.use({
    viewport: {
      width: 390,
      height: 844,
    },
  });

  test("keeps the project screen inside the viewport", async ({ page }) => {
    const issues = watchBrowserIssues(page);

    await page.goto("/");

    const mediaGroup = page.getByRole("group", {
      name: "Lens screenshots",
    });

    await mediaGroup.scrollIntoViewIfNeeded();

    const consoleBox = await mediaGroup
      .locator(".project-media-window")
      .boundingBox();

    if (!consoleBox) {
      throw new Error("Lens media console is not measurable.");
    }

    expect(consoleBox.x).toBeGreaterThanOrEqual(0);
    expect(consoleBox.x + consoleBox.width).toBeLessThanOrEqual(390);
    await expect(
      mediaGroup.locator(".project-media-name"),
    ).toHaveText("Dashboard");
    await expectImageLoaded(
      mediaGroup.locator(".project-media-screen img"),
    );

    const documentWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );

    expect(documentWidth).toBe(390);

    expectNoBrowserIssues(issues);
  });
});

test("renders the Lens technologies as a compact static footer", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const stack = page.getByLabel(
    "Lens technologies: Java 21, Spring Boot, PostgreSQL, " +
      "Flyway, React 19, Docker",
  );
  const segments = stack.locator(".project-technology-segment");
  const labels = stack.locator(".project-technology-label");
  const heading = stack.locator(".project-technology-heading");
  const endMarker = stack.locator(".project-technology-end");

  await stack.scrollIntoViewIfNeeded();
  await expect(labels).toHaveText([
    "Java 21",
    "Spring Boot",
    "PostgreSQL",
    "Flyway",
    "React 19",
    "Docker",
  ]);
  await expect(segments).toHaveCount(6);
  await expect(heading).toHaveText("Stack");
  await expect(heading).toHaveCSS("color", "rgb(99, 230, 211)");
  await expect(endMarker).toHaveCSS(
    "background-color",
    "rgb(99, 230, 211)",
  );
  await expect(stack).toHaveCSS("border-top-color", "rgb(99, 230, 211)");
  await expect(stack).toHaveCSS("border-top-style", "solid");
  await expect(labels.first()).toHaveCSS("color", "rgb(244, 250, 249)");
  await expect(labels.first()).toHaveCSS("font-weight", "500");
  await expect(labels.first()).not.toHaveAttribute("style");
  await expect(stack).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

  expect(
    await segments.first().evaluate(
      (element) => getComputedStyle(element, "::after").content,
    ),
  ).toBe('"/"');

  expect(
    await stack.evaluate((element) =>
      getComputedStyle(element).fontFamily.toLowerCase(),
    ),
  ).toContain("ibmplexmono");

  const stackBox = await stack.boundingBox();

  if (!stackBox) {
    throw new Error("Technology footer is not measurable.");
  }

  expect(stackBox.height).toBeGreaterThanOrEqual(30);
  expect(stackBox.height).toBeLessThanOrEqual(60);

  await segments.first().hover();
  await expect(labels.first()).toHaveCSS(
    "color",
    "rgb(244, 250, 249)",
  );

  expectNoBrowserIssues(issues);
});

test("keeps lightbox keyboard focus and navigation deterministic", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const activeScreen = page.getByRole("button", {
    name: "Open Lens Dashboard screenshot in large view",
  });

  await expectImageLoaded(activeScreen.locator("img"));
  await activeScreen.click();

  const dialog = page.getByRole("dialog", {
    name: "Lens screenshot viewer",
  });
  const close = dialog.getByRole("button", {
    name: "Close screenshot viewer",
  });
  const nextButton = dialog.getByRole("button", {
    name: "Next screenshot",
  });
  const counter = dialog.getByRole("status");
  const largeImage = dialog.locator(".project-lightbox-image-wrap img");

  await expect(close).toBeFocused();
  await expectImageLoaded(largeImage);

  await page.keyboard.press("ArrowRight");
  await expect(counter).toHaveText("2 / 4");
  await expect(close).toBeFocused();
  await expectImageLoaded(largeImage);

  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText("1 / 4");
  await expect(close).toBeFocused();
  await expectImageLoaded(largeImage);

  await page.keyboard.press("Shift+Tab");
  await expect(nextButton).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(activeScreen).toBeFocused();

  await activeScreen.click();
  await expect(dialog).toBeVisible();
  await dialog
    .locator(".project-lightbox-media")
    .click({ position: { x: 1, y: 1 } });
  await expect(dialog).toBeHidden();
  await expect(activeScreen).toBeFocused();

  expectNoBrowserIssues(issues);
});

function projectByName(page: Page, projectName: string) {
  return page.locator(".project-entry").filter({
    has: page.getByRole("heading", {
      level: 3,
      name: projectName,
    }),
  });
}

async function settleLensSummaryAnimation(lensProject: Locator) {
  const summaryBody = lensProject.locator(
    ".project-editorial-summary-body",
  );
  const summaryText =
    "events into traceable incidents. Events are normalized and " +
    "deduplicated before deterministic scoring, workflow changes " +
    "enter activity history, and notifications move through an " +
    "outbox with leasing and retries.";

  await summaryBody.scrollIntoViewIfNeeded();
  await expect.poll(() => summaryBody.textContent()).not.toBe(summaryText);
  await expect(summaryBody).toHaveText(summaryText);
}

async function visibleScreenshotWidth(image: Locator) {
  return image.evaluate((element: HTMLImageElement) => {
    const box = element.getBoundingClientRect();
    return Math.min(box.width, box.height * element.naturalWidth / element.naturalHeight);
  });
}

async function expectImageLoaded(projectImage: Locator) {
  await projectImage.scrollIntoViewIfNeeded();

  await expect
    .poll(() =>
      projectImage.evaluate((element) => {
        const imageElement = element as HTMLImageElement;

        return imageElement.complete && imageElement.naturalWidth > 0;
      }),
    )
    .toBe(true);
}
