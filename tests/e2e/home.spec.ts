import { expect, test } from "@playwright/test";
import {
  expectNoBrowserIssues,
  watchBrowserIssues,
} from "./browserIssues";

const expectedRole = "Full Stack Developer";
const expectedRoleLines = ["FULL", "STACK", "DEVELOPER"];
const expectedSiteTitle = `Héctor Vargas · ${expectedRole}`;
const expectedSocialImageAlt =
  `Héctor Vargas, ${expectedRole} at hivvan.dev.`;

const expectedSecondaryHeroText = [
  "email",
  "> hivvancode@gmail.com",
  "github",
  "> github.com/hivvandev",
  "hivvan.dev",
  "OUTPUT / IDENTITY",
  "> BACKEND SYSTEMS WITH JAVA AND PYTHON.",
  "DATA INTEGRITY. EXPLICIT STATE.",
  "READY",
  "~/toolbox",
  "toolbox",
  "Java",
  "Spring Boot",
  "Python",
  "PostgreSQL",
  "Docker",
  "React",
  "JavaScript",
  "CSS",
];

const projectsTitleViewports = [
  { label: "desktop", width: 1440, height: 800 },
  { label: "mobile", width: 390, height: 844 },
] as const;

test("renders identity, projects and contact paths", async ({ page }) => {
  const issues = watchBrowserIssues(page);
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Héctor V." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "PROJECTS" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 3, name: "Forge" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 3, name: "Lens" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 3, name: "Tracer" }),
  ).toBeVisible();
  await expect(page.getByText("hivvan.dev", { exact: true })).toBeVisible();
  const hero = page.locator(".personal-hero");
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
  const technologyFiles = toolbox
    .getByRole("list", { name: "Technology files" })
    .locator("li");
  const heroName = page.getByRole("heading", {
    level: 1,
    name: "Héctor V.",
  });
  const heroRole = page.locator(".hero-role-display");
  const roleLines = page.locator(".hero-role-line");
  const projectsTitle = page.getByRole("heading", {
    level: 2,
    name: "PROJECTS",
  });
  const projectsTitleLine = page.locator(".projects-title-line");
  const projects = page.locator(".projects-section");
  const footer = page.locator(".footer-contact");
  const footerLabel = footer.getByText("contact", { exact: true });
  const footerEmail = footer.getByRole("link", {
    name: "hivvancode@gmail.com",
    exact: true,
  });

  await expect(hero).toHaveCSS("background-color", "rgb(220, 81, 11)");
  await expect(heroRole).not.toHaveAttribute("aria-label");
  await expect(
    page.getByText(expectedRole, { exact: true }),
  ).toHaveClass("visually-hidden");
  await expect(heroName).toHaveAttribute("aria-describedby", "home-role");
  await expect(
    heroName.getByText("Héctor V.", { exact: true }),
  ).toHaveClass("visually-hidden");
  await expect.poll(async () => {
    const roleText = await roleLines.allTextContents();

    return roleText.map((text) => text.trim());
  }).toEqual(expectedRoleLines);
  await expect(heroRole).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(heroRole).toHaveCSS("font-weight", "900");
  await expect(heroName).toHaveCSS("color", "rgb(36, 128, 5)");
  const heroNameFontSize = Number.parseFloat(
    await heroName.evaluate(
      (element) => getComputedStyle(element).fontSize,
    ),
  );

  expect(heroNameFontSize).toBeGreaterThanOrEqual(110);
  expect(heroNameFontSize).toBeLessThanOrEqual(112);
  await expect(heroName).toHaveCSS("font-weight", "900");
  await expect(
    heroName.locator(".hero-name-character").first(),
  ).toHaveCSS(
    "text-shadow",
    /rgb\(13, 63, 5\) -3\.\d+px 3\.\d+px 0px/,
  );
  expect(
    await heroName.evaluate(
      (element) => getComputedStyle(element).fontFamily,
    ),
  ).toContain("tektur");
  await expect(projectsTitle).toHaveCSS("color", "rgb(36, 128, 5)");
  await expect(projectsTitle).toHaveCSS("font-size", "60px");
  await expect(projectsTitle).toHaveCSS("font-weight", "800");
  await expect(projectsTitle).toHaveCSS(
    "text-shadow",
    "rgb(13, 63, 5) -2px 2px 0px",
  );
  await expect(projectsTitleLine).toHaveCSS(
    "background-color",
    "rgb(220, 81, 11)",
  );
  expect(
    await projectsTitle.evaluate(
      (element) => getComputedStyle(element).fontFamily,
    ),
  ).toContain("tektur");
  await expect(projects).toHaveCSS("border-bottom-width", "0px");
  await expect(footerLabel).toHaveCSS("color", "rgb(220, 81, 11)");
  await expect(footerEmail).toHaveCSS("color", "rgb(220, 81, 11)");
  await expect(footerEmail).toHaveCSS("font-size", "15.04px");

  await footerEmail.hover();
  await expect(footerEmail).toHaveCSS("color", "rgb(0, 166, 62)");

  const lineWidth = await projectsTitleLine.evaluate(
    (element) => element.parentElement?.offsetWidth ?? 0,
  );
  const viewportWidth = await page.evaluate(
    () => document.documentElement.clientWidth,
  );

  expect(lineWidth).toBe(viewportWidth);
  await expect(heroActions).toBeVisible();
  await expect(introWindow).toBeVisible();
  await expect(toolbox).toBeVisible();
  await expect(technologyFiles).toHaveCount(8);
  await expect(
    toolbox.locator(".technology-file-document"),
  ).toHaveCount(8);
  const firstTechnologyName = toolbox
    .locator(".technology-file-name")
    .first();

  expect(
    Number.parseFloat(
      await firstTechnologyName.evaluate(
        (element) => getComputedStyle(element).fontSize,
      ),
    ),
  ).toBeGreaterThan(14);
  await expect(firstTechnologyName).toHaveCSS("text-align", "center");
  await expect(firstTechnologyName).toHaveCSS("font-weight", "900");
  await expect(technologyFiles).toHaveText([
    "Java",
    "Spring Boot",
    "Python",
    "PostgreSQL",
    "Docker",
    "React",
    "JavaScript",
    "CSS",
  ]);
  expect(
    await heroRole.evaluate(
      (element) => getComputedStyle(element).fontFamily,
    ),
  ).toContain("tektur");
  const lensStack = page.getByLabel(
    "Lens technologies: Java 21, Spring Boot, PostgreSQL, " +
      "Flyway, React 19, Docker",
  );

  await expect(lensStack).toBeVisible();
  await expect(
    lensStack.locator(".project-technology-label"),
  ).toHaveText([
    "Java 21",
    "Spring Boot",
    "PostgreSQL",
    "Flyway",
    "React 19",
    "Docker",
  ]);
  const forgeStack = page.getByLabel(
    "Forge technologies: Python 3.14, FastAPI, PostgreSQL 18, " +
      "SQLAlchemy 2, Alembic, React 19, Docker",
  );

  await expect(forgeStack).toBeVisible();
  await expect(
    forgeStack.locator(".project-technology-label"),
  ).toHaveText([
    "Python 3.14",
    "FastAPI",
    "PostgreSQL 18",
    "SQLAlchemy 2",
    "Alembic",
    "React 19",
    "Docker",
  ]);
  const firstTechnology = technologyFiles.first();
  const firstTechnologyIcon = firstTechnology.locator(
    ".technology-file-icon",
  );

  expect(
    await firstTechnologyIcon.evaluate(
      (element) => getComputedStyle(element).maskImage,
    ),
  ).toContain("/technologies/java.svg");
  await firstTechnology.hover();
  await expect(firstTechnology).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(firstTechnologyName).toHaveCSS(
    "text-decoration-line",
    "none",
  );

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBe(0);

  const heroBox = await hero.boundingBox();

  if (!heroBox) {
    throw new Error("Hero is not measurable.");
  }

  expect(heroBox.x).toBe(0);
  expect(heroBox.width).toBe(1440);
  expect(heroBox.height).toBeGreaterThanOrEqual(1000);

  const actionsBox = await heroActions.boundingBox();
  const introWindowBox = await introWindow.boundingBox();

  if (!actionsBox || !introWindowBox) {
    throw new Error("Hero topbar is not measurable.");
  }

  expect(actionsBox.x).toBeLessThan(introWindowBox.x);
  expect(actionsBox.y).toBeLessThan(heroBox.height * 0.1);
  expect(introWindowBox.x).toBeGreaterThanOrEqual(736);
  expect(introWindowBox.x).toBeLessThanOrEqual(744);
  expect(introWindowBox.y).toBeGreaterThanOrEqual(58);
  expect(introWindowBox.y).toBeLessThanOrEqual(62);
  expect(introWindowBox.width).toBeGreaterThanOrEqual(448);
  expect(introWindowBox.width).toBeLessThanOrEqual(512);

  const nameBox = await heroName.boundingBox();
  const fullBox = await page
    .locator(".hero-role-line")
    .first()
    .boundingBox();
  const developerBox = await page
    .locator(".hero-role-line")
    .nth(2)
    .boundingBox();

  if (!nameBox || !fullBox || !developerBox) {
    throw new Error("Hero title composition is not measurable.");
  }

  expect(nameBox.y).toBeLessThan(developerBox.y + developerBox.height);
  expect(nameBox.y + nameBox.height).toBeGreaterThan(developerBox.y);

  const roleLinePositions = await page
    .locator(".hero-role-line")
    .evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().x),
    );
  const nameBottom = nameBox.y + nameBox.height;
  const developerBottom = developerBox.y + developerBox.height;
  const verticalOverlap = developerBottom - nameBox.y;
  const nameIndent = nameBox.x - fullBox.x;
  const averageFullCharacterWidth = fullBox.width / 4;
  const fullOffset = fullBox.y - heroBox.y;

  expect(new Set(roleLinePositions.map(Math.round)).size).toBe(1);
  expect(fullOffset).toBeGreaterThan(heroBox.height * 0.24);
  expect(fullOffset).toBeLessThan(heroBox.height * 0.29);
  expect(nameIndent).toBeGreaterThan(
    averageFullCharacterWidth * 0.5,
  );
  expect(nameIndent).toBeLessThan(
    averageFullCharacterWidth * 1.5,
  );
  expect(verticalOverlap).toBeGreaterThan(nameBox.height * 0.42);
  expect(verticalOverlap).toBeLessThan(nameBox.height * 0.58);
  expect(nameBottom).toBeGreaterThan(developerBottom);

  const toolboxBox = await toolbox.boundingBox();

  if (!toolboxBox) {
    throw new Error("Technology toolbox is not measurable.");
  }

  expect(toolboxBox.y).toBeGreaterThan(nameBottom);
  expect(toolboxBox.width).toBe(1408);
  expect(toolboxBox.width).toBeGreaterThan(developerBox.width);
  expect(toolboxBox.y + toolboxBox.height).toBeLessThanOrEqual(
    heroBox.y + heroBox.height,
  );

  const technologyGeometry = await technologyFiles.evaluateAll(
    (elements) =>
      elements.map((element) => {
        const box = element.getBoundingClientRect();

        return {
          height: Math.round(box.height),
          y: Math.round(box.y),
        };
      }),
  );

  expect(new Set(technologyGeometry.map(({ y }) => y)).size).toBe(1);
  expect(
    new Set(technologyGeometry.map(({ height }) => height)).size,
  ).toBe(1);

  const technologyListBox = await toolbox
    .getByRole("list", { name: "Technology files" })
    .boundingBox();

  if (!technologyListBox) {
    throw new Error("Technology file list is not measurable.");
  }

  expect(technologyListBox.y + technologyListBox.height).toBeLessThan(
    toolboxBox.y + toolboxBox.height * 0.9,
  );

  const emailLink = page.getByRole("link", { name: "email", exact: true });
  const githubLink = page.getByRole("link", {
    name: "github",
    exact: true,
  });

  await expect(emailLink).toHaveAttribute(
    "href",
    "mailto:hivvancode@gmail.com",
  );
  await expect(githubLink).toHaveAttribute(
    "href",
    "https://github.com/hivvandev",
  );
  await expect(githubLink).toHaveAttribute("target", "_blank");
  await expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");
  await expect(emailLink).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(emailLink).toHaveCSS("font-size", "14px");
  await expect(emailLink).toHaveCSS("text-transform", "uppercase");
  await expect(githubLink).toHaveCSS("text-transform", "uppercase");

  const emailItem = heroActions
    .locator(".hero-action-item")
    .filter({ has: emailLink });
  const emailOutput = emailItem.locator(".hero-action-output");

  await expect(emailOutput).toHaveCSS("color", "rgb(0, 0, 0)");
  await emailLink.hover();
  await expect(emailLink).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(emailLink).toHaveCSS("color", "rgb(241, 221, 211)");
  await expect(emailOutput).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(emailOutput).toHaveCSS("opacity", "1");

  expectNoBrowserIssues(issues);
});

test("shows one hero contact output when focus and hover differ", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const emailLink = page.getByRole("link", { name: "email", exact: true });
  const githubLink = page.getByRole("link", {
    name: "github",
    exact: true,
  });
  const outputs = page.locator(".hero-action-output");
  const emailOutput = outputs.first();
  const githubOutput = outputs.nth(1);

  await emailLink.focus();
  await githubLink.hover();

  await expect(emailOutput).toHaveCSS("opacity", "0");
  await expect(emailOutput).toHaveCSS("visibility", "hidden");
  await expect(githubOutput).toHaveCSS("opacity", "1");
  await expect(githubOutput).toHaveCSS("visibility", "visible");

  await githubLink.focus();
  await emailLink.hover();

  await expect(emailOutput).toHaveCSS("opacity", "1");
  await expect(emailOutput).toHaveCSS("visibility", "visible");
  await expect(githubOutput).toHaveCSS("opacity", "0");
  await expect(githubOutput).toHaveCSS("visibility", "hidden");
});

test("keeps the contact label static and the email link interactive", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");

  const footer = page.locator(".footer-contact");
  const label = footer.getByText("contact", { exact: true });
  const email = footer.getByRole("link", {
    name: "hivvancode@gmail.com",
    exact: true,
  });
  const restingLabelColor = await label.evaluate(
    (element) => getComputedStyle(element).color,
  );
  const restingEmailColor = await email.evaluate(
    (element) => getComputedStyle(element).color,
  );
  const emailHitArea = await email.boundingBox();

  if (!emailHitArea) {
    throw new Error("Footer email hit area is not measurable.");
  }

  await expect(footer).toHaveAttribute("id", "contact");
  await expect(footer).toBeInViewport();
  await expect(label).not.toHaveAttribute("role");
  await expect(label).not.toHaveAttribute("tabindex");
  expect(emailHitArea.height).toBeGreaterThanOrEqual(36);
  await label.hover();
  await expect(label).toHaveCSS("color", restingLabelColor);

  await email.hover();
  await expect(email).toHaveCSS("color", "rgb(0, 166, 62)");
  await page.mouse.move(1, 1);
  await expect(email).toHaveCSS("color", restingEmailColor);

  expectNoBrowserIssues(issues);
});

test("reveals secondary hero text as one coordinated sequence", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  const secondaryText = page.locator("[data-hero-reveal]");

  await expect(secondaryText).toHaveCount(expectedSecondaryHeroText.length);
  await expect
    .poll(
      () =>
        secondaryText.evaluateAll((elements) =>
          elements.every((element) => {
            const text = element.textContent?.trim() ?? "";

            return text.length > 0 && /^[ _]+$/.test(text);
          }),
        ),
      { timeout: 2_000 },
    )
    .toBe(true);
  await expect
    .poll(
      async () =>
        (await secondaryText.allTextContents()).map((text) => text.trim()),
      { timeout: 5_000 },
    )
    .toEqual(expectedSecondaryHeroText);
  await expect(page.locator("#projects [data-hero-reveal]")).toHaveCount(0);

  expectNoBrowserIssues(issues);
});

for (const viewport of projectsTitleViewports) {
  test(`reveals the projects title once from the left on ${viewport.label}`, async ({
    page,
  }) => {
    const issues = watchBrowserIssues(page);

    await page.setViewportSize(viewport);
    await page.goto("/");

    const projectsTitle = page.getByRole("heading", {
      level: 2,
      name: "PROJECTS",
    });
    const characters = projectsTitle.locator(
      ".projects-title-character",
    );
    const line = projectsTitle.locator(".projects-title-line");

    await expect(characters).toHaveCount(8);
    await expect(projectsTitle).not.toBeInViewport();
    await expect
      .poll(() =>
        characters.evaluateAll((elements) =>
          elements.every(
            (element) => element.getBoundingClientRect().right < 0,
          ),
        ),
      )
      .toBe(true);
    await expect
      .poll(() =>
        line.evaluate((element) => {
          const transform = getComputedStyle(element).transform;

          return new DOMMatrixReadOnly(transform).m11;
        }),
      )
      .toBeLessThan(0.01);

    await projectsTitle.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        characters.evaluateAll((elements) =>
          elements.every((element) => {
            const transform = getComputedStyle(element).transform;

            if (transform === "none") {
              return true;
            }

            return Math.abs(new DOMMatrixReadOnly(transform).m41) < 0.5;
          }),
        ),
      )
      .toBe(true);
    await expect
      .poll(() =>
        line.evaluate((element) => {
          const transform = getComputedStyle(element).transform;

          return new DOMMatrixReadOnly(transform).m11;
        }),
      )
      .toBeGreaterThan(0.99);

    await page.evaluate(() => window.scrollTo(0, 0));
    await projectsTitle.scrollIntoViewIfNeeded();
    expect(
      await characters.evaluateAll((elements) =>
        elements.every((element) => {
          const transform = getComputedStyle(element).transform;

          if (transform === "none") {
            return true;
          }

          return Math.abs(new DOMMatrixReadOnly(transform).m41) < 0.5;
        }),
      ),
    ).toBe(true);

    expectNoBrowserIssues(issues);
  });
}

test("keeps the server-rendered home meaningful", async ({ request }) => {
  const response = await request.get("/");
  const html = await response.text();
  const imagePreloads = html.match(
    /<link rel="preload" as="image"[^>]*>/g,
  ) ?? [];
  const fontPreloads = html.match(
    /<link rel="preload"[^>]*as="font"[^>]*>/g,
  ) ?? [];

  expect(response.status()).toBe(200);
  expect(html).toContain("Héctor V.");
  expect(html).toContain(expectedRole);
  expect(html).toContain(">Forge</h3>");
  expect(html).toContain(">Lens</h3>");
  expect(html).toContain(">Tracer</h3>");
  expect(html.indexOf(">Forge</h3>")).toBeLessThan(
    html.indexOf(">Lens</h3>"),
  );
  expect(html.indexOf(">Lens</h3>")).toBeLessThan(
    html.indexOf(">Tracer</h3>"),
  );
  expect(imagePreloads).toHaveLength(0);
  expect(fontPreloads).toHaveLength(3);
});

test("keeps the hero readable when reduced motion is requested", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const nameCharacters = page.locator(".hero-name-character");
  const roleLines = page.locator(".hero-role-line");
  const projectsTitleCharacters = page.locator(
    ".projects-title-character",
  );
  const projectsTitleLine = page.locator(".projects-title-line");
  const secondaryText = page.locator("[data-hero-reveal]");
  const projectBars = page.locator(".project-technology-bar");
  const stackTokens = page.locator(".project-technology-label");

  await expect(nameCharacters).toHaveCount(9);
  await expect(roleLines).toHaveCount(3);
  await expect(projectsTitleCharacters).toHaveCount(8);
  await expect(secondaryText).toHaveCount(expectedSecondaryHeroText.length);
  await expect(projectBars).toHaveCount(3);
  expect(
    (await roleLines.allTextContents()).map((text) => text.trim()),
  ).toEqual(expectedRoleLines);
  expect(
    (await secondaryText.allTextContents()).map((text) => text.trim()),
  ).toEqual(expectedSecondaryHeroText);

  for (const element of [
    nameCharacters.first(),
    roleLines.first(),
    projectsTitleCharacters.first(),
    projectsTitleCharacters.last(),
    projectsTitleLine,
    secondaryText.first(),
    secondaryText.last(),
    stackTokens.first(),
    stackTokens.last(),
  ]) {
    await expect(element).not.toHaveAttribute("style");
  }

  expectNoBrowserIssues(issues);
});

test("publishes canonical and social metadata for the home page", async ({
  page,
}) => {
  const issues = watchBrowserIssues(page);

  await page.goto("/");

  await expect(page).toHaveTitle(expectedSiteTitle);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://hivvan.dev",
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://hivvan.dev",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://hivvan.dev/opengraph-image.png",
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    expectedSiteTitle,
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    expectedSocialImageAlt,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
    "content",
    expectedSiteTitle,
  );
  await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute(
    "content",
    expectedSocialImageAlt,
  );

  expectNoBrowserIssues(issues);
});

test.describe("mobile layout", () => {
  const mobileViewport = {
    width: 390,
    height: 844,
  };

  test.use({
    viewport: mobileViewport,
  });

  test("keeps the document inside the viewport", async ({ page }) => {
    const issues = watchBrowserIssues(page);

    await page.goto("/");

    const heroBox = await page.locator(".personal-hero").boundingBox();

    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));

    expect(widths).toEqual({
      viewport: mobileViewport.width,
      document: mobileViewport.width,
      body: mobileViewport.width,
    });
    expect(heroBox?.width).toBe(mobileViewport.width);
    expect(heroBox?.height).toBeGreaterThanOrEqual(
      mobileViewport.height - 1,
    );
    expectNoBrowserIssues(issues);
  });
});
