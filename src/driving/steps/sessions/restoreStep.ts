import type { Page, Route } from "playwright-core";

import type { SessionStep } from "#driving/steps/types";

function answerBlank(route: Route): Promise<void> {
  return route.fulfill({
    contentType: "text/html",
    headers: { "cache-control": "no-store" },
    body: "<!doctype html>",
  });
}

/**
 * Puts the session of `held` on a step, in a page of its own. A blank page takes
 * the state first, so no script runs before it. Waits for whichever page has
 * loaded last, the step's own being free to leave before it has.
 */
export async function restoreStep(
  { address, window: size, colorScheme, state, restore }: SessionStep,
  held: Page,
): Promise<void> {
  const context = held.context();

  const before = context.pages();

  const page = await context.newPage();

  for (const other of before) {
    await other.close();
  }

  await context.unrouteAll();

  await context.clearCookies();

  if (size) {
    await page.setViewportSize(size);
  }

  if (colorScheme) {
    await page.emulateMedia({ colorScheme });
  }

  await page.route(() => true, answerBlank);

  try {
    await page.goto(address);

    await page.evaluate(restore);
  } finally {
    await page.unrouteAll();
  }

  if (state) {
    await page.reload({ waitUntil: "commit" });
  } else {
    await page.goto("about:blank");

    await page.goto(address, { waitUntil: "commit" });
  }

  await page.waitForLoadState();
}
