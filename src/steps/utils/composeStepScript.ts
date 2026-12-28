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
 * Writes the code putting a session on a step, in a page of its own. A blank
 * page takes the state first, so no script runs before it.
 */
export function composeStepScript(step: Step): string {
  return `async (held) => {
  const { address, window: size, colorScheme, state } = ${JSON.stringify(step)};
  const context = held.context();
  const before = context.pages();
  const page = await context.newPage();
  for (const other of before) await other.close();
  await context.unrouteAll();
  await context.clearCookies();
  if (size) await page.setViewportSize(size);
  if (colorScheme) await page.emulateMedia({ colorScheme });
  const blank = (route) => route.fulfill({ contentType: "text/html", headers: { "cache-control": "no-store" }, body: "<!doctype html>" });
  await page.route(() => true, blank);
  try {
    await page.goto(address);
    await page.evaluate(async ({ session, local }) => {
      for (const worker of (await navigator.serviceWorker?.getRegistrations()) ?? []) await worker.unregister();
      for (const { name } of await indexedDB.databases()) indexedDB.deleteDatabase(name);
      for (const [storage, entries] of [[sessionStorage, session], [localStorage, local]]) {
        storage.clear();
        for (const [key, value] of Object.entries(entries)) storage.setItem(key, value);
      }
    }, state ?? { session: {}, local: {} });
  } finally {
    await page.unrouteAll();
  }
  if (state) {
    await page.reload();
  } else {
    await page.goto("about:blank");
    await page.goto(address);
  }
}
`;
}
