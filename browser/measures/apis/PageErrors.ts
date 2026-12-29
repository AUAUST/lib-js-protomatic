import type { PageError } from "../../../contract/exchange/index.ts";

/**
 * The errors thrown since the page loaded or was last updated.
 */
export interface PageErrors {
  all: () => readonly PageError[];
}
