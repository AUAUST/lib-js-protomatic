import { isPrivate } from "#page/reading/privacy/operations/isPrivate.ts";

/**
 * The title of the page, empty when the project names it private.
 */
export function readTitle(): string {
  const title = document.querySelector("title");

  return title && isPrivate(title) ? "" : document.title;
}
