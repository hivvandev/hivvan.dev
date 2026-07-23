import { expect, type Locator, type Page } from "@playwright/test";

type ElementRectangle = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ViewportSize = {
  width: number;
  height: number;
};

export async function measureElement(
  locator: Locator,
  elementName: string,
): Promise<ElementRectangle> {
  const rectangle = await locator.boundingBox();

  if (!rectangle) {
    throw new Error(`${elementName} has no measurable rectangle.`);
  }

  return rectangle;
}

export function measureCoveredAreaRatio(
  target: ElementRectangle,
  coveringElement: ElementRectangle,
) {
  const overlapWidth = Math.max(
    0,
    Math.min(target.x + target.width, coveringElement.x + coveringElement.width) -
      Math.max(target.x, coveringElement.x),
  );
  const overlapHeight = Math.max(
    0,
    Math.min(target.y + target.height, coveringElement.y + coveringElement.height) -
      Math.max(target.y, coveringElement.y),
  );
  const targetArea = target.width * target.height;

  return targetArea === 0 ? 0 : (overlapWidth * overlapHeight) / targetArea;
}

export async function measureAncestorVisibleAreaRatio(locator: Locator) {
  return locator.evaluate((element) => {
    const elementRectangle = element.getBoundingClientRect();
    let visibleLeft = elementRectangle.left;
    let visibleRight = elementRectangle.right;
    let visibleTop = elementRectangle.top;
    let visibleBottom = elementRectangle.bottom;
    let ancestor = element.parentElement;

    while (ancestor) {
      const ancestorRectangle = ancestor.getBoundingClientRect();
      const style = getComputedStyle(ancestor);
      const clipsHorizontally =
        style.overflowX === "hidden" || style.overflowX === "clip";
      const clipsVertically =
        style.overflowY === "hidden" || style.overflowY === "clip";

      if (clipsHorizontally) {
        visibleLeft = Math.max(visibleLeft, ancestorRectangle.left);
        visibleRight = Math.min(visibleRight, ancestorRectangle.right);
      }

      if (clipsVertically) {
        visibleTop = Math.max(visibleTop, ancestorRectangle.top);
        visibleBottom = Math.min(visibleBottom, ancestorRectangle.bottom);
      }

      ancestor = ancestor.parentElement;
    }

    const elementArea = elementRectangle.width * elementRectangle.height;
    const visibleWidth = Math.max(0, visibleRight - visibleLeft);
    const visibleHeight = Math.max(0, visibleBottom - visibleTop);

    return elementArea === 0
      ? 0
      : (visibleWidth * visibleHeight) / elementArea;
  });
}

export async function expectElementReachable(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  await expect(locator).toBeInViewport({ ratio: 0.95 });
}

export async function setRootTextScale(page: Page, scale: number) {
  await page.evaluate(async (requestedScale) => {
    const root = document.documentElement;
    const rootFontSize = Number.parseFloat(getComputedStyle(root).fontSize);

    root.style.fontSize = `${rootFontSize * requestedScale}px`;
    await document.fonts.ready;

    // WebKit can apply the resized font metrics one frame after the root style changes.
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
  }, scale);
}

export async function readDocumentWidth(page: Page) {
  return page.evaluate(() => ({
    bodyWidth: document.body.scrollWidth,
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }));
}

export async function readHorizontalScrollRegions(locator: Locator) {
  return locator.evaluateAll((elements) =>
    elements.map((element) => {
      const focusableDescendant = element.querySelector(
        'a[href], button:not([disabled]), input:not([disabled]), ' +
          'select:not([disabled]), textarea:not([disabled]), ' +
          '[tabindex]:not([tabindex="-1"])',
      );

      return {
        accessibleName:
          element.getAttribute("aria-label") ?? element.className,
        clientWidth: element.clientWidth,
        isKeyboardReachable: element.tabIndex >= 0 || Boolean(focusableDescendant),
        scrollWidth: element.scrollWidth,
      };
    }),
  );
}
