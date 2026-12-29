import type { Page, Route } from "playwright-core";

import type { PageState } from "../../src/states/types/PageState.ts";
import type { Step } from "../../src/steps/types/Step.ts";

function answerBlank(route: Route): Promise<void> {
  return route.fulfill({
    contentType: "text/html",
    headers: { "cache-control": "no-store" },
    body: "<!doctype html>",
  });
}

/**
 * Runs in the page, so it reaches nothing of this module.
 */
async function restoreState({ session, local }: PageState): Promise<void> {
  const workers = await navigator.serviceWorker?.getRegistrations();

  for (const worker of workers ?? []) {
    await worker.unregister();
  }

  for (const { name } of await indexedDB.databases()) {
    if (name !== undefined) {
      indexedDB.deleteDatabase(name);
    }
  }

  for (const [storage, entries] of [
    [sessionStorage, session],
    [localStorage, local],
  ] as const) {
    storage.clear();

    for (const [key, value] of Object.entries(entries)) {
      storage.setItem(key, value);
    }
  }
}

/**
 * Puts the session of `held` on a step, in a page of its own. A blank page takes
 * the state first, so no script runs before it. Waits for whichever page has
 * loaded last, the step's own being free to leave before it has.
 */
export default async function restoreStep(
  { address, window: size, colorScheme, state }: Step,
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

    await page.evaluate(
      restoreState,
      state ?? {
        session: {},
        local: {},
      },
    );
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
