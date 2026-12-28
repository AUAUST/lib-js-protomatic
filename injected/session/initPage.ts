import type { Browser, Page } from "playwright-core";

import type { SessionInit } from "../../src/driver/types/SessionInit.ts";

const { createRequire } = process.getBuiltinModule("node:module");

const extended = new WeakSet<Browser>();

/**
 * Has each context a session's code creates run the script too, then calls the
 * project's own modules, as the browser tool does.
 */
export default async function initPage(
  { script, pages }: SessionInit,
  { page }: { page: Page },
): Promise<void> {
  const browser = page.context().browser();

  if (browser && !extended.has(browser)) {
    const newContext = browser.newContext.bind(browser);

    extended.add(browser);

    browser.newContext = async (...parameters) => {
      const context = await newContext(...parameters);

      await context.addInitScript({ path: script });

      return context;
    };
  }

  for (const path of pages) {
    await createRequire(path)(path).default({ page });
  }
}
