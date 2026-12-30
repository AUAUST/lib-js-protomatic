import { shadowRootsIn } from "#page/reading/elements/utils/shadowRootsIn.ts";

/**
 * The document and every open shadow root in it, each found by reading
 * the whole page.
 */
export function listRoots(): readonly (Document | ShadowRoot)[] {
  return [document, ...shadowRootsIn(document)];
}
