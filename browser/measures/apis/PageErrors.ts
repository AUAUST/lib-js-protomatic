import type { PageError } from "../../../src/checks/types/PageError.ts";

/**
 * The errors thrown since the page loaded or was last updated.
 */
export interface PageErrors {
  all: () => readonly PageError[];
}
