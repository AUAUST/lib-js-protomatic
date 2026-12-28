import type { PageState } from "#states";

interface Step {
  address: string;
  window: { width: number; height: number } | null;
  colorScheme: "light" | "dark" | null;
  /**
   * `null` when none is kept, the page then opened at its address alone.
   */
  state: PageState | null;
}

/**
 * Writes the code putting a page on a step. A blank page at its address takes
 * the state first, so no script runs before it, then a reload.
 */
export function composeStepScript(step: Step): string {
  return `async (page) => {
  const { address, window: size, colorScheme, state } = ${JSON.stringify(step)};
  if (size) await page.setViewportSize(size);
  if (colorScheme) await page.emulateMedia({ colorScheme });
  if (!state) {
    await page.goto(address);
    return;
  }
  const blank = (route) => route.fulfill({ contentType: "text/html", headers: { "cache-control": "no-store" }, body: "<!doctype html>" });
  await page.route(() => true, blank);
  try {
    await page.goto(address);
    await page.evaluate(({ session, local }) => {
      for (const [storage, entries] of [[sessionStorage, session], [localStorage, local]]) {
        storage.clear();
        for (const [key, value] of Object.entries(entries)) storage.setItem(key, value);
      }
    }, state);
  } finally {
    await page.unrouteAll();
  }
  await page.reload();
}
`;
}
