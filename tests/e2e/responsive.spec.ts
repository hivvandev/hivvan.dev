import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  expectElementReachable,
  measureAncestorVisibleAreaRatio,
  measureCoveredAreaRatio,
  measureElement,
  readDocumentWidth,
  readHorizontalScrollRegions,
  setRootTextScale,
  type ViewportSize,
} from "./layoutAssertions";
import {
  expectNoBrowserIssues,
  watchBrowserIssues,
} from "./browserIssues";

const desktopHeroViewports: ViewportSize[] = [
  { width: 1920, height: 1080 },
  { width: 1536, height: 864 },
  { width: 1440, height: 900 },
  { width: 1440, height: 800 },
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
  { width: 1024, height: 600 },
];

const wrappedProjectViewports = desktopHeroViewports.filter(
  ({ width }) => width >= 1280,
);

const portraitMobileViewports: ViewportSize[] = [
  { width: 430, height: 932 },
  { width: 430, height: 656 },
  { width: 390, height: 844 },
  { width: 375, height: 667 },
  { width: 320, height: 568 },
];

const projectStackViewports: ViewportSize[] = [
  { width: 620, height: 900 },
  ...portraitMobileViewports,
];

const mobileViewports: ViewportSize[] = [
  ...portraitMobileViewports,
  { width: 844, height: 390 },
  { width: 667, height: 375 },
];

const textResizeViewports: ViewportSize[] = [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
];

const heroWindowViewBox = {
  height: 380,
  width: 960,
} as const;

const reflowTextSelector = [
  ".hero-action-output",
  ".technology-file-name",
  ".project-editorial-summary",
  ".project-media-window-header",
  ".project-media-name",
  ".project-technical-detail h4",
  ".project-technical-detail p",
  ".project-technology-label",
  ".footer-contact a",
].join(", ");

type TechnologySegmentGeometry = {
  bottom: number;
  clipPath: string;
  height: number;
  labelFits: boolean;
  labelLineCount: number;
  left: number;
  right: number;
  top: number;
  width: number;
};

async function measureProjectMediaSilhouette(project: Locator) {
  return project.evaluate((element) => {
    const frame = element.querySelector<SVGSVGElement>(
      ".project-media-window-frame",
    );
    const shapes = Array.from(
      element.querySelectorAll<SVGGraphicsElement>(
        ".project-media-window-surface, " +
          ".project-media-window-shadow",
      ),
    );

    if (!frame || shapes.length === 0) {
      throw new Error("Project media silhouette is not measurable.");
    }

    const frameRectangle = frame.getBoundingClientRect();
    const viewBoxWidth = frame.viewBox.baseVal.width;
    const shapeBounds = shapes.map((shape) => shape.getBBox());
    const drawingLeft = Math.min(
      ...shapeBounds.map((bounds) => bounds.x),
    );
    const drawingRight = Math.max(
      ...shapeBounds.map((bounds) => bounds.x + bounds.width),
    );
    const isMirrored =
      element.getAttribute("data-media-position") === "left";
    const visualLeft = isMirrored
      ? viewBoxWidth - drawingRight
      : drawingLeft;
    const visualRight = isMirrored
      ? viewBoxWidth - drawingLeft
      : drawingRight;
    const scale = frameRectangle.width / viewBoxWidth;

    return {
      width: (visualRight - visualLeft) * scale,
      x: frameRectangle.x + visualLeft * scale,
    };
  });
}

async function measureTechnologySegments(
  page: Page,
  projectName: "forge" | "lens" | "tracer",
): Promise<TechnologySegmentGeometry[]> {
  return page
    .locator(
      `[data-project="${projectName}"] .project-technology-segment`,
    )
    .evaluateAll((segments) => {
      const countTextLines = (element: Element) => {
        const range = document.createRange();

        range.selectNodeContents(element);

        return Array.from(range.getClientRects()).filter(
          ({ height, width }) => height > 0 && width > 0,
        ).length;
      };

      return segments.map((segment) => {
        const segmentRectangle = segment.getBoundingClientRect();
        const label = segment.querySelector(
          ".project-technology-label",
        );
        const labelRectangle = label?.getBoundingClientRect();

        return {
          bottom: segmentRectangle.bottom,
          clipPath: getComputedStyle(segment).clipPath,
          height: segmentRectangle.height,
          labelFits: Boolean(
            labelRectangle &&
              labelRectangle.left >= segmentRectangle.left - 1 &&
              labelRectangle.right <= segmentRectangle.right + 1 &&
              labelRectangle.top >= segmentRectangle.top - 1 &&
              labelRectangle.bottom <= segmentRectangle.bottom + 1,
          ),
          labelLineCount: label ? countTextLines(label) : 0,
          left: segmentRectangle.left,
          right: segmentRectangle.right,
          top: segmentRectangle.top,
          width: segmentRectangle.width,
        };
      });
    });
}

function formatViewport({ width, height }: ViewportSize) {
  return `${width}x${height}`;
}

function isCloseTo(actual: number, expected: number, tolerance = 1) {
  return Math.abs(actual - expected) <= tolerance;
}

async function readFrameShape(shape: Locator) {
  return shape.evaluate((element) => {
    const style = getComputedStyle(element);

    return {
      path: element.getAttribute("d"),
      shapeRendering: style.shapeRendering.toLowerCase(),
      strokeWidth: style.strokeWidth,
      vectorEffect: style.vectorEffect,
    };
  });
}

test.describe("hero layout across desktop viewports", () => {
  for (const viewport of desktopHeroViewports) {
    test(`keeps meaningful hero content readable at ${formatViewport(viewport)}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");

      const heroName = page.getByRole("heading", {
        level: 1,
        name: "Héctor V.",
      });
      const primaryScreen = page.locator(".hero-primary-screen");
      const toolbox = page.getByRole("group", {
        name: "Technology toolbox",
      });
      const hero = page.locator(".personal-hero");
      const roleLines = page.locator(".hero-role-line");
      const backendLine = roleLines.first();
      const heroActions = page.getByRole("navigation", {
        name: "Primary portfolio actions",
      });
      const introWindow = page.getByRole("img", {
        name:
          "hivvan.dev. BACKEND SYSTEMS WITH JAVA AND PYTHON. " +
          "DATA INTEGRITY. EXPLICIT STATE.",
      });
      const heroRectangle = await measureElement(hero, "Hero");
      const nameRectangle = await measureElement(heroName, "Hero name");
      const toolboxRectangle = await measureElement(toolbox, "Technology toolbox");
      const introRectangle = await measureElement(introWindow, "Hero intro");
      const backendRectangle = await measureElement(
        backendLine,
        "Backend role line",
      );
      const nameCoveredAreaRatio = measureCoveredAreaRatio(
        nameRectangle,
        toolboxRectangle,
      );
      const roleLineVisibleAreaRatios = await Promise.all(
        [0, 1, 2].map((index) =>
          measureAncestorVisibleAreaRatio(roleLines.nth(index)),
        ),
      );
      const widths = await readDocumentWidth(page);
      const toolboxBottomGap =
        heroRectangle.y + heroRectangle.height -
        (toolboxRectangle.y + toolboxRectangle.height);
      const layoutContract = {
        actionsAreUnclipped:
          (await measureAncestorVisibleAreaRatio(heroActions)) >= 0.99,
        documentFitsViewport:
          widths.documentWidth <= widths.viewportWidth + 1 &&
          widths.bodyWidth <= widths.viewportWidth + 1,
        heroCoversViewport: heroRectangle.height >= viewport.height - 1,
        heroFitsInitialViewport:
          heroRectangle.y + heroRectangle.height <= viewport.height + 1,
        introDoesNotCoverRole:
          measureCoveredAreaRatio(backendRectangle, introRectangle) <= 0.01,
        introIsUnclipped:
          (await measureAncestorVisibleAreaRatio(introWindow)) >= 0.99,
        nameCoveredAreaIsAcceptable: nameCoveredAreaRatio <= 0.01,
        nameIsUnclipped:
          (await measureAncestorVisibleAreaRatio(heroName)) >= 0.99,
        roleIsUnclipped:
          roleLineVisibleAreaRatios.every((ratio) => ratio >= 0.99),
        toolboxIsBelowName:
          toolboxRectangle.y >= nameRectangle.y + nameRectangle.height - 1,
        toolboxIsUnclipped:
          (await measureAncestorVisibleAreaRatio(toolbox)) >= 0.99,
        toolboxLeavesVisibleHeroEdge:
          toolboxBottomGap >= 7 && toolboxBottomGap <= 25,
        toolboxStaysInsideHero:
          toolboxRectangle.y + toolboxRectangle.height <=
          heroRectangle.y + heroRectangle.height + 1,
        toolboxStaysInInitialViewport:
          toolboxRectangle.y + toolboxRectangle.height <=
          viewport.height - 7,
      };

      await expect(primaryScreen).toHaveCSS("display", "contents");
      expect(layoutContract).toEqual({
        actionsAreUnclipped: true,
        documentFitsViewport: true,
        heroCoversViewport: true,
        heroFitsInitialViewport: true,
        introDoesNotCoverRole: true,
        introIsUnclipped: true,
        nameCoveredAreaIsAcceptable: true,
        nameIsUnclipped: true,
        roleIsUnclipped: true,
        toolboxIsBelowName: true,
        toolboxIsUnclipped: true,
        toolboxLeavesVisibleHeroEdge: true,
        toolboxStaysInsideHero: true,
        toolboxStaysInInitialViewport: true,
      });
    });
  }
});

test.describe("mobile hero composition", () => {
  for (const viewport of portraitMobileViewports) {
    test(`keeps the role dominant at ${formatViewport(viewport)}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");

      const hero = page.locator(".personal-hero");
      const primaryScreen = page.locator(".hero-primary-screen");
      const topbar = page.locator(".hero-topbar");
      const introWindow = page.getByRole("img", {
        name:
          "hivvan.dev. BACKEND SYSTEMS WITH JAVA AND PYTHON. " +
          "DATA INTEGRITY. EXPLICIT STATE.",
      });
      const introLabel = page.locator(".hero-intro-label");
      const introDomain = page.locator(".hero-intro-domain");
      const introCopy = page.locator(".hero-intro-copy");
      const introStatus = page.locator(".hero-intro-status");
      const introShadow = introWindow.locator(".hero-intro-shadow");
      const introSurface = introWindow.locator(".hero-intro-surface");
      const introRule = introWindow.locator(".hero-intro-rule");
      const actionLinks = page.locator(".hero-action-item a");
      const emailAction = actionLinks.first();
      const githubAction = actionLinks.nth(1);
      const emailOutput = page.locator(".hero-action-output").first();
      const roleDisplay = page.locator(".hero-role-display");
      const roleLines = page.locator(".hero-role-line");
      const backendLine = roleLines.first();
      const softwareLine = roleLines.nth(1);
      const developerLine = roleLines.nth(2);
      const heroName = page.getByRole("heading", {
        level: 1,
        name: "Héctor V.",
      });
      const toolbox = page.getByRole("group", {
        name: "Technology toolbox",
      });
      const toolboxHeader = page.locator(".hero-toolbox-header");
      const desktopToolboxTitle = page.locator(
        ".hero-toolbox-title-desktop",
      );
      const mobileToolboxTitle = page.locator(
        ".hero-toolbox-title-mobile",
      );
      const toolboxControl = page.locator(".hero-toolbox-controls span").first();
      const toolboxStripe = page.locator(".hero-toolbox-stripes span").first();
      const toolboxShadow = page.locator(".hero-toolbox-shadow");
      const toolboxSurface = page.locator(".hero-toolbox-surface");
      const toolboxRule = page.locator(".hero-toolbox-rule");
      const technologyDocument = page.locator(".technology-file-document").first();
      const technologyIcon = page.locator(".technology-file-icon").first();
      const firstTechnologyRow = page.locator(".technology-file").first();
      const secondTechnologyRow = page.locator(".technology-file").nth(4);
      const projects = page.locator(".projects-section");
      const heroRectangle = await measureElement(hero, "Hero");
      const topbarRectangle = await measureElement(topbar, "Hero topbar");
      const introRectangle = await measureElement(
        introWindow,
        "Hero intro",
      );
      const emailActionRectangle = await measureElement(
        emailAction,
        "Email action",
      );
      const githubActionRectangle = await measureElement(
        githubAction,
        "GitHub action",
      );
      const emailOutputRectangle = await measureElement(
        emailOutput,
        "Email output",
      );
      const roleRectangle = await measureElement(
        roleDisplay,
        "Hero role",
      );
      const backendRectangle = await measureElement(
        backendLine,
        "Backend role line",
      );
      const softwareRectangle = await measureElement(
        softwareLine,
        "Software role line",
      );
      const developerRectangle = await measureElement(
        developerLine,
        "Developer role line",
      );
      const nameRectangle = await measureElement(heroName, "Hero name");
      const toolboxRectangle = await measureElement(
        toolbox,
        "Technology toolbox",
      );
      const toolboxControlRectangle = await measureElement(
        toolboxControl,
        "Toolbox control",
      );
      const toolboxStripeRectangle = await measureElement(
        toolboxStripe,
        "Toolbox stripe",
      );
      const technologyDocumentRectangle = await measureElement(
        technologyDocument,
        "Technology document",
      );
      const technologyIconRectangle = await measureElement(
        technologyIcon,
        "Technology icon",
      );
      const firstTechnologyRowRectangle = await measureElement(
        firstTechnologyRow,
        "First technology row",
      );
      const secondTechnologyRowRectangle = await measureElement(
        secondTechnologyRow,
        "Second technology row",
      );
      const projectsRectangle = await measureElement(projects, "Projects");
      const roleFontFamily = await roleDisplay.evaluate(
        (element) => getComputedStyle(element).fontFamily,
      );
      const nameFontFamily = await heroName.evaluate(
        (element) => getComputedStyle(element).fontFamily,
      );
      const roleLineVisibleAreaRatios = await Promise.all(
        [0, 1, 2].map((index) =>
          measureAncestorVisibleAreaRatio(roleLines.nth(index)),
        ),
      );
      const developerBottom =
        developerRectangle.y + developerRectangle.height;
      const emailActionBottom =
        emailActionRectangle.y + emailActionRectangle.height;
      const contactOutputGap =
        emailOutputRectangle.y - emailActionBottom;
      const actionsBottom =
        emailOutputRectangle.y + emailOutputRectangle.height;
      const introToRoleGap =
        backendRectangle.y -
        (introRectangle.y + introRectangle.height);
      const toolboxBottom =
        toolboxRectangle.y + toolboxRectangle.height;
      const toolboxContentBottomGap =
        toolboxBottom -
        (secondTechnologyRowRectangle.y + secondTechnologyRowRectangle.height);
      const toolboxShadowDepth = await toolbox.evaluate((element) => {
        const shadow = element.querySelector<SVGGraphicsElement>(
          ".hero-toolbox-shadow",
        );
        const surface = element.querySelector<SVGGraphicsElement>(
          ".hero-toolbox-surface",
        );

        if (!shadow || !surface) {
          return Number.NaN;
        }

        const measureScreenBottom = (shape: SVGGraphicsElement) => {
          const bounds = shape.getBBox();
          const matrix = shape.getScreenCTM();

          if (!matrix) {
            return Number.NaN;
          }

          return new DOMPoint(
            bounds.x + bounds.width,
            bounds.y + bounds.height,
          ).matrixTransform(matrix).y;
        };

        return measureScreenBottom(shadow) - measureScreenBottom(surface);
      });
      const introFrame = {
        rule: await readFrameShape(introRule),
        shadow: await readFrameShape(introShadow),
        surface: await readFrameShape(introSurface),
      };
      const toolboxFrame = {
        rule: await readFrameShape(toolboxRule),
        shadow: await readFrameShape(toolboxShadow),
        surface: await readFrameShape(toolboxSurface),
      };
      const toolboxGap =
        toolboxRectangle.y - (nameRectangle.y + nameRectangle.height);
      const technologyRowGap =
        secondTechnologyRowRectangle.y -
        (firstTechnologyRowRectangle.y + firstTechnologyRowRectangle.height);
      const actionGap =
        githubActionRectangle.x -
        (emailActionRectangle.x + emailActionRectangle.width);
      const toolboxFrameUnit =
        toolboxRectangle.width / heroWindowViewBox.width;
      const toolboxHeaderFontSize = Number.parseFloat(
        await toolboxHeader.evaluate(
          (element) => getComputedStyle(element).fontSize,
        ),
      );
      const introFontSizes = await Promise.all(
        [introDomain, introCopy, introStatus].map((element) =>
          element.evaluate((node) =>
            Number.parseFloat(getComputedStyle(node).fontSize),
          ),
        ),
      );
      const usesTallMobileComposition = viewport.height >= 740;

      await expect(desktopToolboxTitle).toBeHidden();
      await expect(mobileToolboxTitle).toBeVisible();
      await expect(mobileToolboxTitle).toHaveText("toolbox");
      await expect(primaryScreen).toHaveCSS("display", "contents");

      const layoutContract = {
        actionLinksAreGrouped:
          Math.abs(emailActionRectangle.y - githubActionRectangle.y) <= 1 &&
          actionGap >= 0 &&
          actionGap <= 24,
        actionsDoNotCoverIntro:
          measureCoveredAreaRatio(
            emailOutputRectangle,
            introRectangle,
          ) <= 0.01,
        emailOutputFollowsActions:
          contactOutputGap >= 0 && contactOutputGap <= 12,
        heroEndsAtViewport:
          Math.abs(
            heroRectangle.y + heroRectangle.height - viewport.height,
          ) <= 1,
        introIsSecondary:
          introRectangle.width <=
          heroRectangle.width * (usesTallMobileComposition ? 0.57 : 0.55),
        introHasMobilePresence:
          introRectangle.width >=
            viewport.width * (usesTallMobileComposition ? 0.505 : 0.475) &&
          heroRectangle.x + heroRectangle.width -
            (introRectangle.x + introRectangle.width) >=
            4,
        introDoesNotCoverRole:
          [backendRectangle, softwareRectangle, developerRectangle].every(
            (roleRectangle) =>
              measureCoveredAreaRatio(
                roleRectangle,
                introRectangle,
              ) <= 0.01,
          ),
        introFollowsContact:
          introRectangle.y >= actionsBottom &&
          introRectangle.y - actionsBottom <=
            Math.max(56, viewport.height * 0.1),
        nameIsUnclipped:
          (await measureAncestorVisibleAreaRatio(heroName)) >= 0.99,
        nameOverlaysFinalRoleLine:
          nameRectangle.y < developerBottom &&
          nameRectangle.y + nameRectangle.height > developerRectangle.y,
        projectsFollowToolbox: projectsRectangle.y >= toolboxBottom,
        roleIsUnclipped:
          roleLineVisibleAreaRatios.every((ratio) => ratio >= 0.99),
        roleIsCentered:
          Math.abs(
            roleRectangle.x + roleRectangle.width / 2 -
              viewport.width / 2,
          ) <= 1,
        roleUsesAvailableWidth:
          developerRectangle.width >= viewport.width * 0.9 &&
          developerRectangle.width <= viewport.width * 0.94,
        roleStartsBelowTopbar:
          backendRectangle.y >= topbarRectangle.y + topbarRectangle.height,
        roleFollowsIntro:
          introToRoleGap >= 8 &&
          introToRoleGap <=
            viewport.height * (usesTallMobileComposition ? 0.16 : 0.2),
        nameIsCentered:
          Math.abs(
            nameRectangle.x + nameRectangle.width / 2 -
              roleRectangle.x - roleRectangle.width / 2,
          ) <= 1,
        toolboxFollowsTitle:
          toolboxGap >= 23 && toolboxGap <= 25,
        toolboxDetailsMatchWindow:
          isCloseTo(toolboxHeaderFontSize, 20 * toolboxFrameUnit) &&
          isCloseTo(toolboxControlRectangle.width, 20 * toolboxFrameUnit) &&
          isCloseTo(toolboxStripeRectangle.width, 216 * toolboxFrameUnit) &&
          isCloseTo(
            toolboxStripeRectangle.height,
            5 * toolboxFrameUnit,
            0.75,
          ) &&
          technologyDocumentRectangle.width >= 14 &&
          technologyIconRectangle.width >= 8,
        windowTypographyIsProportional:
          isCloseTo(introFontSizes[0], 22) &&
          isCloseTo(introFontSizes[1], 34) &&
          isCloseTo(introFontSizes[2], 18),
        toolboxFrameMatchesIntro:
          toolboxFrame.shadow.path === introFrame.shadow.path &&
          toolboxFrame.surface.path === introFrame.surface.path &&
          toolboxFrame.rule.path === introFrame.rule.path &&
          toolboxFrame.shadow.shapeRendering ===
            introFrame.shadow.shapeRendering &&
          toolboxFrame.surface.shapeRendering ===
            introFrame.surface.shapeRendering &&
          toolboxFrame.surface.strokeWidth ===
            introFrame.surface.strokeWidth &&
          toolboxFrame.surface.vectorEffect ===
            introFrame.surface.vectorEffect &&
          toolboxFrame.rule.shapeRendering ===
            introFrame.rule.shapeRendering &&
          toolboxFrame.rule.strokeWidth === introFrame.rule.strokeWidth &&
          toolboxFrame.rule.vectorEffect === introFrame.rule.vectorEffect,
        toolboxHasBottomBreathingRoom:
          toolboxContentBottomGap >= toolboxRectangle.width * 0.05 &&
          toolboxContentBottomGap <= toolboxRectangle.width * 0.18,
        toolboxMatchesIntroProportion: isCloseTo(
          toolboxRectangle.width / toolboxRectangle.height,
          heroWindowViewBox.width / heroWindowViewBox.height,
          0.01,
        ),
        toolboxShadowIsProportional:
          isCloseTo(toolboxShadowDepth, 32 * toolboxFrameUnit),
        toolboxRowsAreSeparated:
          technologyRowGap >= 3 && technologyRowGap <= 12,
        toolboxStaysInInitialViewport:
          toolboxBottom <= viewport.height - 24,
        toolboxStaysInsideHero:
          toolboxBottom <= heroRectangle.y + heroRectangle.height + 1,
        outputIdentityIsHidden:
          await introLabel.evaluate(
            (element) => getComputedStyle(element).display === "none",
          ),
        usesDesktopDisplayTypeface:
          roleFontFamily.toLowerCase().includes("tektur") &&
          nameFontFamily.toLowerCase().includes("tektur"),
      };

      expect(layoutContract).toEqual({
        actionLinksAreGrouped: true,
        actionsDoNotCoverIntro: true,
        emailOutputFollowsActions: true,
        heroEndsAtViewport: true,
        introDoesNotCoverRole: true,
        introFollowsContact: true,
        introHasMobilePresence: true,
        introIsSecondary: true,
        nameIsUnclipped: true,
        nameOverlaysFinalRoleLine: true,
        outputIdentityIsHidden: true,
        projectsFollowToolbox: true,
        roleIsUnclipped: true,
        roleFollowsIntro: true,
        roleIsCentered: true,
        roleUsesAvailableWidth: true,
        roleStartsBelowTopbar: true,
        nameIsCentered: true,
        toolboxFollowsTitle: true,
        toolboxDetailsMatchWindow: true,
        toolboxFrameMatchesIntro: true,
        toolboxHasBottomBreathingRoom: true,
        toolboxMatchesIntroProportion: true,
        toolboxRowsAreSeparated: true,
        toolboxShadowIsProportional: true,
        toolboxStaysInInitialViewport: true,
        toolboxStaysInsideHero: true,
        usesDesktopDisplayTypeface: true,
        windowTypographyIsProportional: true,
      });
    });
  }
});

test.describe("narrow viewport reachability", () => {
  for (const viewport of mobileViewports) {
    test(`keeps the page reachable at ${formatViewport(viewport)}`, async ({ page }) => {
      const issues = watchBrowserIssues(page);

      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const response = await page.goto("/");

      expect(response?.status()).toBe(200);

      const documentWidth = await readDocumentWidth(page);

      expect(documentWidth).toEqual({
        bodyWidth: viewport.width,
        documentWidth: viewport.width,
        viewportWidth: viewport.width,
      });

      await expectElementReachable(
        page.getByRole("heading", { level: 1, name: "Héctor V." }),
      );
      await expectElementReachable(
        page.getByRole("group", { name: "Technology toolbox" }),
      );
      await expectElementReachable(
        page.getByRole("heading", { level: 2, name: "PROJECTS" }),
      );
      await expectElementReachable(page.locator(".footer-contact"));

      expectNoBrowserIssues(issues);
    });
  }
});

test.describe("text resize", () => {
  for (const viewport of textResizeViewports) {
    test(`keeps meaningful content available at 200% in ${formatViewport(viewport)}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await setRootTextScale(page, 2);

      const heroName = page.getByRole("heading", {
        level: 1,
        name: "Héctor V.",
      });
      const roleLines = page.locator(".hero-role-line");
      const heroActions = page.getByRole("navigation", {
        name: "Primary portfolio actions",
      });
      const introWindow = page.getByRole("img", {
        name:
          "hivvan.dev. BACKEND SYSTEMS WITH JAVA AND PYTHON. " +
          "DATA INTEGRITY. EXPLICIT STATE.",
      });
      const toolbox = page.getByRole("group", {
        name: "Technology toolbox",
      });
      const projectsTitle = page.getByRole("heading", {
        level: 2,
        name: "PROJECTS",
      });
      const projectTitles = page.getByRole("heading", { level: 3 });
      const projectCopy = page.locator(
        ".project-editorial-summary, .project-technical-detail",
      );
      const footer = page.locator(".footer-contact");
      const skipLink = page.getByRole("link", { name: "Skip to content" });
      const emailLink = page.getByRole("link", { name: "email" });
      const widths = await readDocumentWidth(page);
      const broadContentContainersDoNotClip = await page
        .locator(
          "body, .personal-hero, .project-editorial-layout, " +
            ".project-technical-detail, .footer-contact",
        )
        .evaluateAll((elements) =>
          elements.every((element) => {
            const style = getComputedStyle(element);
            const clipsHorizontally =
              style.overflowX === "hidden" || style.overflowX === "clip";
            const clipsVertically =
              style.overflowY === "hidden" || style.overflowY === "clip";

            return !clipsHorizontally && !clipsVertically;
          }),
        );
      const roleLineVisibleRatios = await Promise.all(
        [0, 1, 2].map((index) =>
          measureAncestorVisibleAreaRatio(roleLines.nth(index)),
        ),
      );
      const projectTitleVisibleRatios = await Promise.all(
        [0, 1].map((index) =>
          measureAncestorVisibleAreaRatio(projectTitles.nth(index)),
        ),
      );
      const projectCopyVisibleRatios = await Promise.all(
        [0, 1, 2, 3].map((index) =>
          measureAncestorVisibleAreaRatio(projectCopy.nth(index)),
        ),
      );
      const mediaNamesFit = await page
        .locator(".project-media-name")
        .evaluateAll((elements) =>
          elements.every(
            (element) =>
              element.scrollWidth <= element.clientWidth + 1 &&
              element.scrollHeight <= element.clientHeight + 1,
          ),
        );
      const toolboxFileViolations = await page
        .locator(".technology-file")
        .evaluateAll((files) =>
          files.flatMap((file) => {
            const fileRectangle = file.getBoundingClientRect();
            const documentRectangle = file
              .querySelector(".technology-file-document")
              ?.getBoundingClientRect();
            const nameRectangle = file
              .querySelector(".technology-file-name")
              ?.getBoundingClientRect();

            if (!documentRectangle || !nameRectangle) {
              return [{ name: file.textContent?.trim() }];
            }

            const fits =
              documentRectangle.top >= fileRectangle.top - 2 &&
              nameRectangle.top >= documentRectangle.bottom - 1 &&
              nameRectangle.bottom <= fileRectangle.bottom + 1;

            if (fits) {
              return [];
            }

            return [
              {
                documentBottom: documentRectangle.bottom,
                documentTop: documentRectangle.top,
                fileBottom: fileRectangle.bottom,
                fileTop: fileRectangle.top,
                name: file.textContent?.trim(),
                nameBottom: nameRectangle.bottom,
                nameTop: nameRectangle.top,
              },
            ];
          }),
        );
      const horizontalTextOverflow = await page
        .locator(reflowTextSelector)
        .evaluateAll((elements) =>
          elements.flatMap((element) => {
            const overflowsHorizontally =
              element.scrollWidth > element.clientWidth + 1;

            if (!overflowsHorizontally) {
              return [];
            }

            return [
              {
                className: element.className,
                clientHeight: element.clientHeight,
                clientWidth: element.clientWidth,
                scrollHeight: element.scrollHeight,
                scrollWidth: element.scrollWidth,
                text: element.textContent?.trim(),
              },
            ];
          }),
        );
      const readingOrderIsStable = await page
        .locator(".app-shell")
        .evaluate((appShell) => {
          const sections = [
            appShell.querySelector(".personal-hero"),
            appShell.querySelector(".projects-section"),
            appShell.querySelector(".footer-contact"),
          ];

          return sections.every((section, index) => {
            const nextSection = sections[index + 1];

            if (!section) {
              return false;
            }

            if (!nextSection) {
              return true;
            }

            return Boolean(
              section.compareDocumentPosition(nextSection) &
                Node.DOCUMENT_POSITION_FOLLOWING,
            );
          });
        });

      await emailLink.focus();
      const focusedActionVisibleRatio =
        await measureAncestorVisibleAreaRatio(emailLink);
      await skipLink.focus();
      await expect(skipLink).toBeInViewport({ ratio: 1 });
      const skipLinkRectangle = await measureElement(skipLink, "Skip link");
      const resizeContract = {
        actionsAreUnclipped:
          (await measureAncestorVisibleAreaRatio(heroActions)) >= 0.99,
        broadContentContainersDoNotClip,
        documentFitsViewport:
          widths.documentWidth <= widths.viewportWidth + 1 &&
          widths.bodyWidth <= widths.viewportWidth + 1,
        focusedActionIsUnclipped: focusedActionVisibleRatio >= 0.99,
        horizontalTextOverflow,
        introIsUnclipped:
          (await measureAncestorVisibleAreaRatio(introWindow)) >= 0.99,
        mediaNamesFit,
        nameIsUnclipped:
          (await measureAncestorVisibleAreaRatio(heroName)) >= 0.99,
        projectCopyIsUnclipped:
          projectCopyVisibleRatios.every((ratio) => ratio >= 0.99),
        projectTitlesAreUnclipped:
          projectTitleVisibleRatios.every((ratio) => ratio >= 0.99),
        projectsTitleIsUnclipped:
          (await measureAncestorVisibleAreaRatio(projectsTitle)) >= 0.99,
        readingOrderIsStable,
        roleIsUnclipped:
          roleLineVisibleRatios.every((ratio) => ratio >= 0.99),
        skipLinkIsVisible:
          skipLinkRectangle.x >= 0 &&
          skipLinkRectangle.y >= 0 &&
          skipLinkRectangle.x + skipLinkRectangle.width <= viewport.width &&
          skipLinkRectangle.y + skipLinkRectangle.height <= viewport.height,
        toolboxIsUnclipped:
          (await measureAncestorVisibleAreaRatio(toolbox)) >= 0.99,
        toolboxFileViolations,
        footerIsUnclipped:
          (await measureAncestorVisibleAreaRatio(footer)) >= 0.99,
      };

      expect(resizeContract).toEqual({
        actionsAreUnclipped: true,
        broadContentContainersDoNotClip: true,
        documentFitsViewport: true,
        focusedActionIsUnclipped: true,
        horizontalTextOverflow: [],
        introIsUnclipped: true,
        mediaNamesFit: true,
        nameIsUnclipped: true,
        projectCopyIsUnclipped: true,
        projectTitlesAreUnclipped: true,
        projectsTitleIsUnclipped: true,
        readingOrderIsStable: true,
        roleIsUnclipped: true,
        skipLinkIsVisible: true,
        toolboxIsUnclipped: true,
        toolboxFileViolations: [],
        footerIsUnclipped: true,
      });
    });
  }
});

test("keeps every Forge technical summary readable at 200%", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await setRootTextScale(page, 2);

  const forgeProject = page.locator(".project-entry").filter({
    has: page.getByRole("heading", { level: 3, name: "Forge" }),
  });
  const technicalSummary = forgeProject.locator(
    ".project-technical-detail h4",
  );
  const topicSummaries = [
    ["Versioning", "Every execution uses a fixed pipeline version."],
    ["Ownership", "Only the current worker can advance an execution."],
    ["Retry", "Retries survive worker replacement."],
    ["Recovery", "Receipts show whether a batch was committed."],
    ["Crash demo", "The bundled demo verifies the recovery path."],
  ] as const;

  for (const [label, summary] of topicSummaries) {
    await forgeProject.getByRole("tab", { name: label }).click();
    await expect(technicalSummary).toHaveText(summary);

    const dimensions = await technicalSummary.evaluate((element) => ({
      clientHeight: element.clientHeight,
      clientWidth: element.clientWidth,
      scrollHeight: element.scrollHeight,
      scrollWidth: element.scrollWidth,
    }));

    expect(
      dimensions.scrollWidth,
      `${label} should fit horizontally at 200%.`,
    ).toBeLessThanOrEqual(dimensions.clientWidth);
    expect(
      dimensions.scrollHeight - dimensions.clientHeight,
      `${label} should fit vertically at 200%.`,
    ).toBeLessThanOrEqual(2);
  }
});

test("keeps the Lens status above its wrapped desktop title", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const viewport of wrappedProjectViewports) {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const lensProject = page.locator(".project-entry").filter({
      has: page.getByRole("heading", { level: 3, name: "Lens" }),
    });
    const statusRectangle = await measureElement(
      lensProject.locator(".project-status"),
      "Lens status",
    );
    const titleRectangle = await measureElement(
      lensProject.getByRole("heading", { level: 3, name: "Lens" }),
      "Lens title",
    );

    expect(
      statusRectangle.y + statusRectangle.height,
      `Lens status should clear the title at ${formatViewport(viewport)}.`,
    ).toBeLessThanOrEqual(titleRectangle.y + 1);
  }
});

test.describe("mobile reading flow", () => {
  test("keeps toolbox labels readable", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const viewport of mobileViewports) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const labelFontSizes = await page
        .locator(".technology-file-name")
        .evaluateAll((elements) =>
          elements.map((element) =>
            Number.parseFloat(getComputedStyle(element).fontSize),
          ),
        );
      const toolboxRectangle = await measureElement(
        page.getByRole("group", { name: "Technology toolbox" }),
        "Technology toolbox",
      );
      const labelsStayInsideToolbox = await page
        .locator(".technology-file-name")
        .evaluateAll(
          (elements, toolboxBottom) =>
            elements.every((element) => {
              const rectangle = element.getBoundingClientRect();

              return rectangle.bottom <= toolboxBottom - 8;
            }),
          toolboxRectangle.y + toolboxRectangle.height,
        );
      const usesPortraitMobileScale = viewport.width <= 620;
      const labelsUseIntendedScale = labelFontSizes.every((fontSize) =>
        usesPortraitMobileScale
          ? fontSize >= 9 && fontSize <= 10
          : fontSize >= 11,
      );

      expect(
        labelsUseIntendedScale,
        `Toolbox labels should use the intended scale at ${formatViewport(viewport)}.`,
      ).toBe(true);
      expect(
        labelsStayInsideToolbox,
        `Toolbox labels should stay inside the frame at ${formatViewport(viewport)}.`,
      ).toBe(true);
    }
  });

  test("left-aligns project copy in narrow columns", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const viewport of mobileViewports) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const textAlignments = await page
        .locator(".project-technical-detail p")
        .evaluateAll((elements) =>
          elements.map((element) => getComputedStyle(element).textAlign),
        );

      expect(
        textAlignments.every(
          (textAlign) =>
            textAlign !== "justify" && textAlign !== "justify-all",
        ),
        `Project copy should be left-aligned at ${formatViewport(viewport)}.`,
      ).toBe(true);
    }
  });

  test("aligns mobile project copy with the complete media windows", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const viewport of projectStackViewports) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const projects = page.locator(".project-entry");

      for (const project of await projects.all()) {
        const heading = project.locator(".project-editorial-heading");
        const titleRow = project.locator(".project-title-row");
        const title = titleRow.getByRole("heading", { level: 3 });
        const summary = project.locator(".project-editorial-summary");
        const projectName = await title.innerText();
        const headingRectangle = await measureElement(
          heading,
          "Project heading",
        );
        const titleRowRectangle = await measureElement(
          titleRow,
          "Project title row",
        );
        const summaryRectangle = await measureElement(
          summary,
          "Project summary",
        );
        const mediaVisualRectangle =
          await measureProjectMediaSilhouette(project);

        expect(
          Math.abs(
            titleRowRectangle.x + titleRowRectangle.width / 2 -
              (summaryRectangle.x + summaryRectangle.width / 2),
          ),
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(headingRectangle.width - summaryRectangle.width),
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(summaryRectangle.x - mediaVisualRectangle.x),
          `${projectName} copy should start at the media silhouette.`,
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(
            summaryRectangle.x + summaryRectangle.width -
              (mediaVisualRectangle.x + mediaVisualRectangle.width),
          ),
          `${projectName} copy should end at the media silhouette.`,
        ).toBeLessThanOrEqual(1);
        await expect(title).toHaveCSS("text-align", "center");
        await expect(summary).toHaveCSS("text-align", "left");
      }

      const lensProject = projects.filter({
        has: page.getByRole("heading", { level: 3, name: "Lens" }),
      });
      const lensLead = lensProject.locator(
        ".project-editorial-summary-lead",
      );
      const lensBody = lensProject.locator(
        ".project-editorial-summary-body",
      );

      await expect(lensLead).toHaveCSS("display", "inline");
      await expect(lensLead).toHaveCSS("white-space", "normal");
      await expect(lensBody).toHaveCSS("display", "inline");
    }
  });
});

test("keeps the selected mobile topic visible inside its named rail", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const lensProject = page.locator(".project-entry").filter({
    has: page.getByRole("heading", { level: 3, name: "Lens" }),
  });
  const rail = lensProject.locator(".project-technical-tab-rail");
  const tablist = lensProject.getByRole("tablist", {
    name: "Lens technical topics",
  });
  const tabs = tablist.getByRole("tab");
  const firstTab = tabs.first();
  const lastTab = tabs.last();

  await expect(rail).toHaveAttribute("data-overflow-left", "false");
  await expect(rail).toHaveAttribute("data-overflow-right", "true");
  await expect.poll(() =>
    rail.evaluate((element) =>
      getComputedStyle(element, "::after").opacity,
    ),
  ).toBe("1");

  const tapTargetsMeetMinimum = await tabs.evaluateAll((elements) =>
    elements.every((element) => {
      const rectangle = element.getBoundingClientRect();

      return rectangle.width >= 44 && rectangle.height >= 44;
    }),
  );

  expect(tapTargetsMeetMinimum).toBe(true);

  await firstTab.focus();
  await firstTab.press("End");
  await expect(lastTab).toBeFocused();
  await expect(lastTab).toHaveAttribute("aria-selected", "true");
  await expect(rail).toHaveAttribute("data-overflow-left", "true");
  await expect(rail).toHaveAttribute("data-overflow-right", "false");

  const lastTabFits = await lastTab.evaluate((tab, tablistElement) => {
    if (!(tablistElement instanceof HTMLElement)) {
      return false;
    }

    const tabRectangle = tab.getBoundingClientRect();
    const tablistRectangle = tablistElement.getBoundingClientRect();

    return (
      tabRectangle.left >= tablistRectangle.left - 1 &&
      tabRectangle.right <= tablistRectangle.right + 1
    );
  }, await tablist.elementHandle());

  expect(lastTabFits).toBe(true);

  await lastTab.press("Home");
  await expect(firstTab).toBeFocused();
  await expect(firstTab).toHaveAttribute("aria-selected", "true");
  await expect(rail).toHaveAttribute("data-overflow-left", "false");
  await expect(rail).toHaveAttribute("data-overflow-right", "true");

  await lastTab.click();
  await expect(lastTab).toHaveAttribute("aria-selected", "true");
  await expect(rail).toHaveAttribute("data-overflow-left", "true");
  await expect(rail).toHaveAttribute("data-overflow-right", "false");

  await lastTab.click();
  await expect(firstTab).toHaveAttribute("aria-selected", "true");
  await expect(rail).toHaveAttribute("data-overflow-left", "false");
  await expect(rail).toHaveAttribute("data-overflow-right", "true");
});

test("keeps the signal band behind every mobile technical topic", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const viewport of portraitMobileViewports) {
    await page.setViewportSize(viewport);
    await page.goto("/");

    for (const projectName of ["Forge", "Lens", "Tracer"]) {
      const project = page.locator(".project-entry").filter({
        has: page.getByRole("heading", {
          level: 3,
          name: projectName,
        }),
      });
      const tabs = project.locator(".project-technical-tabs");
      const signalBand = tabs.locator(
        ".project-technical-signal-band",
      );
      const lastTab = tabs.getByRole("tab").last();

      await lastTab.scrollIntoViewIfNeeded();
      await tabs.evaluate((element) => {
        element.scrollLeft = element.scrollWidth;
      });

      const tabsWidth = await tabs.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        signalBandWidth:
          element
            .querySelector(".project-technical-signal-band")
            ?.getBoundingClientRect().width ?? 0,
      }));
      const bandRectangle = await measureElement(
        signalBand,
        `${projectName} signal band`,
      );
      const lastTabRectangle = await measureElement(
        lastTab,
        `${projectName} last technical topic`,
      );

      expect(
        tabsWidth.signalBandWidth,
        `${projectName} signal band should cover its mobile scroll width.`,
      ).toBeGreaterThanOrEqual(tabsWidth.scrollWidth - 1);
      expect(bandRectangle.x).toBeLessThanOrEqual(
        lastTabRectangle.x + 1,
      );
      expect(
        bandRectangle.x + bandRectangle.width,
      ).toBeGreaterThanOrEqual(
        lastTabRectangle.x + lastTabRectangle.width - 1,
      );
    }
  }
});

test("makes every overflowing mobile region keyboard reachable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const viewport of mobileViewports) {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const regions = await readHorizontalScrollRegions(
      page.locator(".project-technical-tabs, .project-technology-bar"),
    );
    const inaccessibleRegions = regions.filter(
      (region) =>
        region.scrollWidth > region.clientWidth + 1 &&
        !region.isKeyboardReachable,
    );
    const technologyBars = regions.filter((region) =>
      region.accessibleName.includes("technologies:"),
    );
    const widths = await readDocumentWidth(page);

    expect(
      inaccessibleRegions,
      `Overflow regions should be keyboard reachable at ${formatViewport(viewport)}.`,
    ).toEqual([]);
    expect(
      technologyBars.every(
        (region) => region.scrollWidth <= region.clientWidth + 1,
      ),
      `Technology labels should wrap at ${formatViewport(viewport)}.`,
    ).toBe(true);
    expect(
      widths.documentWidth <= widths.viewportWidth + 1 &&
        widths.bodyWidth <= widths.viewportWidth + 1,
      `The document should not overflow at ${formatViewport(viewport)}.`,
    ).toBe(true);
  }
});

test("centers the mobile project technology matrices", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const viewport of projectStackViewports) {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const forgeSegments = await measureTechnologySegments(page, "forge");
    const lensSegments = await measureTechnologySegments(page, "lens");
    const tracerSegments = await measureTechnologySegments(page, "tracer");
    const [
      forgePython,
      forgeFastApi,
      forgePostgresql,
      forgeSqlAlchemy,
      forgeAlembic,
      forgeReact,
      forgeDocker,
    ] = forgeSegments;
    const [
      lensJava,
      lensSpring,
      lensPostgresql,
      lensFlyway,
      lensReact,
      lensDocker,
    ] = lensSegments;
    const [
      tracerJava,
      tracerSpring,
      tracerSqlite,
      tracerFlyway,
      tracerJdbc,
      tracerThymeleaf,
      tracerJpackage,
    ] = tracerSegments;
    const forgeWidths = forgeSegments.map(({ width }) => width);
    const lensWidths = lensSegments.map(({ width }) => width);
    const tracerWidths = tracerSegments.map(({ width }) => width);
    const forgeClipPath = await page
      .locator('[data-project="forge"]')
      .evaluate((element) => getComputedStyle(element).clipPath);
    const lensClipPath = await page
      .locator('[data-project="lens"]')
      .evaluate((element) => getComputedStyle(element).clipPath);
    const tracerClipPath = await page
      .locator('[data-project="tracer"]')
      .evaluate((element) => getComputedStyle(element).clipPath);

    expect(forgeSegments).toHaveLength(7);
    expect(lensSegments).toHaveLength(6);
    expect(tracerSegments).toHaveLength(7);
    expect(Math.max(...forgeWidths) - Math.min(...forgeWidths)).toBeLessThanOrEqual(1);
    expect(Math.max(...lensWidths) - Math.min(...lensWidths)).toBeLessThanOrEqual(1);
    expect(Math.max(...tracerWidths) - Math.min(...tracerWidths)).toBeLessThanOrEqual(1);
    expect(forgeSegments.every(({ labelFits }) => labelFits)).toBe(true);
    expect(lensSegments.every(({ labelFits }) => labelFits)).toBe(true);
    expect(tracerSegments.every(({ labelFits }) => labelFits)).toBe(true);

    expect(Math.abs(forgePython.left - forgeSqlAlchemy.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(forgeFastApi.left - forgeAlembic.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(forgePostgresql.left - forgeReact.left)).toBeLessThanOrEqual(1);
    expect(forgeFastApi.top).toBe(forgePython.top);
    expect(forgePostgresql.top).toBe(forgePython.top);
    expect(forgeSqlAlchemy.top).toBeGreaterThanOrEqual(forgePython.bottom);
    expect(forgeAlembic.top).toBe(forgeSqlAlchemy.top);
    expect(forgeReact.top).toBe(forgeSqlAlchemy.top);
    expect(forgeSqlAlchemy.top - forgePython.bottom).toBeCloseTo(2, 2);
    expect(forgeDocker.top).toBe(forgePython.top);
    expect(Math.abs(forgeDocker.bottom - forgeSqlAlchemy.bottom)).toBeLessThanOrEqual(1);
    expect(forgeDocker.left).toBeGreaterThan(forgePostgresql.left);

    expect(Math.abs(lensJava.left - lensReact.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(lensSpring.left - lensDocker.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(lensPostgresql.left - lensFlyway.left)).toBeLessThanOrEqual(1);
    expect(lensFlyway.top).toBeGreaterThanOrEqual(lensPostgresql.bottom);
    expect(lensReact.top).toBe(lensFlyway.top);
    expect(lensDocker.top).toBe(lensFlyway.top);

    expect(Math.abs(tracerJava.left - tracerFlyway.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(tracerSpring.left - tracerThymeleaf.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(tracerSqlite.left - tracerJpackage.left)).toBeLessThanOrEqual(1);
    expect(tracerSpring.top).toBe(tracerJava.top);
    expect(tracerSqlite.top).toBe(tracerJava.top);
    expect(tracerFlyway.top).toBeGreaterThanOrEqual(tracerJava.bottom);
    expect(tracerThymeleaf.top).toBe(tracerFlyway.top);
    expect(tracerJpackage.top).toBe(tracerFlyway.top);
    expect(tracerFlyway.top - tracerJava.bottom).toBeLessThanOrEqual(2);
    expect(tracerJdbc.top).toBe(tracerJava.top);
    expect(Math.abs(tracerJdbc.bottom - tracerFlyway.bottom)).toBeLessThanOrEqual(1);
    expect(tracerJdbc.left).toBeGreaterThan(tracerSqlite.left);
    expect(tracerJdbc.labelLineCount).toBe(2);

    expect(forgeClipPath).not.toBe("none");
    expect(lensClipPath).not.toBe("none");
    expect(tracerClipPath).not.toBe("none");
  }
});
