import type { Page } from "playwright-core";

import { includes } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import type { SessionInit } from "#driving/driver/types";

/**
 * Has each context a session's code creates run the script too, then calls the
 * project's own modules, as the browser tool does.
 */
export async function initPage(
  { script, pages }: SessionInit,
  { page }: { page: Page },
): Promise<void> {
  const browser = page.context().browser();

  if (browser && !includes(keys(browser), "newContext")) {
    const newContext = browser.newContext.bind(browser);

    browser.newContext = async (...parameters) => {
      const context = await newContext(...parameters);

      await context.addInitScript({ path: script });

      return context;
    };
  }

  const { createRequire } = process.getBuiltinModule("node:module");

  for (const path of pages) {
    await createRequire(path)(path).default({ page });
  }
}
