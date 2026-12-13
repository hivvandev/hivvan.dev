import { expect, test } from "@playwright/test";
import { watchBrowserIssues } from "./browserIssues";

const removedCvPaths = [
  "/cv",
  "/resume",
  "/cv/hector-vargas-cv-en.pdf",
  "/cv/hector-vargas-cv-es.pdf",
];

test("keeps project aliases as temporary redirects", async ({ request }) => {
  for (const path of ["/projects", "/lens"]) {
    const response = await request.get(path, {
      maxRedirects: 0,
    });

    expect(response.status(), path).toBe(307);
    expect(response.headers().location, path).toBe("/#projects");
  }
});

test("keeps removed CV routes private", async ({ request }) => {
  for (const path of removedCvPaths) {
    const response = await request.get(path, {
      maxRedirects: 0,
    });

    expect(response.status(), path).toBe(404);
  }
});

test("serves unknown routes as noindex 404 pages", async ({ page }) => {
  const issues = watchBrowserIssues(page);
  const response = await page.goto("/not-a-real-portfolio-page");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "404" }),
  ).toBeVisible();
  await expect(page.locator(".not-found-domain")).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator(".not-found-copy")).toHaveCSS(
    "color",
    "rgb(244, 250, 249)",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);

  // Browsers may surface the intentional document 404 as a resource error.
  expect(
    issues.consoleMessages.every((message) => message.includes("404")),
  ).toBe(true);
  expect(issues.pageErrors).toEqual([]);
  expect(issues.requestFailures).toEqual([]);
});

test("serves the local security-header baseline", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  const contentSecurityPolicy = headers["content-security-policy"];

  expect(response.status()).toBe(200);
  expect(contentSecurityPolicy).toContain("default-src 'self'");
  expect(contentSecurityPolicy).toContain("frame-ancestors 'none'");
  expect(contentSecurityPolicy).toContain("frame-src 'none'");
  expect(contentSecurityPolicy).toContain("object-src 'none'");
  expect(contentSecurityPolicy).toContain("script-src-attr 'none'");
  expect(contentSecurityPolicy).toContain("style-src 'self'");
  expect(contentSecurityPolicy).toContain(
    "style-src-attr 'unsafe-inline'",
  );
  expect(contentSecurityPolicy).toContain("worker-src 'none'");
  expect(contentSecurityPolicy).not.toContain("'unsafe-eval'");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["referrer-policy"]).toBe(
    "strict-origin-when-cross-origin",
  );
  expect(headers["strict-transport-security"]).toBe("max-age=31536000");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("serves only the selected project image quality", async ({ request }) => {
  const imagePath =
    "/_next/image?url=%2Fprojects%2Flens%2Fdashboard.png&w=640";
  const acceptedImage = await request.get(`${imagePath}&q=85`, {
    headers: {
      accept: "image/webp",
    },
  });
  const rejectedImage = await request.get(`${imagePath}&q=95`, {
    headers: {
      accept: "image/webp",
    },
  });

  expect(acceptedImage.status()).toBe(200);
  expect(acceptedImage.headers()["content-type"]).toBe("image/webp");
  expect(rejectedImage.status()).toBe(400);
});

test("serves public metadata and project assets", async ({ request }) => {
  const paths = [
    "/robots.txt",
    "/sitemap.xml",
    "/opengraph-image.png",
    "/projects/purchase-reconciliation/invoice-comparison.png",
    "/projects/purchase-reconciliation/invoice-reading.png",
    "/projects/purchase-reconciliation/follow-up-history.png",
    "/projects/purchase-reconciliation/review-report.png",
    "/projects/purchase-reconciliation/duplicate-delivery.png",
    "/projects/forge/recovery-proof.png",
    "/projects/forge/key-activity.png",
    "/projects/forge/pipeline-detail.png",
    "/projects/forge/overview.png",
    "/projects/lens/dashboard.png",
    "/technologies/java.svg",
    "/technologies/spring-boot.svg",
    "/technologies/python.svg",
    "/technologies/postgresql.svg",
    "/technologies/docker.svg",
    "/technologies/react.svg",
    "/technologies/javascript.svg",
    "/technologies/css3.svg",
  ];

  for (const path of paths) {
    const response = await request.get(path);

    expect(response.status(), path).toBe(200);
  }
});
