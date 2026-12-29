import type { Page } from "playwright-core";

import { isError } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/string";

/**
 * What the browser tool says of a page left while it was read.
 */
const left = "context was destroyed";

/**
 * Reads `page`, again on each page it leaves for meanwhile.
 */
export async function readLasting<Result>(
  page: Page,
  read: (page: Page) => Promise<Result>,
): Promise<Result> {
  for (;;) {
    try {
      return await read(page);
    } catch (error) {
      if (!isError(error) || !includes(error.message, left)) {
        throw error;
      }

      await page.waitForLoadState();
    }
  }
}
