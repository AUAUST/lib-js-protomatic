import type { LeftOut } from "../../../contract/privacy/types/LeftOut.ts";
import { shadowRootsIn } from "../../elements/index.ts";
import { leaveOutPrivate, readPrivacy } from "../../privacy/index.ts";

/**
 * What the project keeps private that the page holds, or `written` does.
 */
export function readLeftOut(written: unknown): LeftOut {
  const parameters = new Set<string>();

  leaveOutPrivate(written, (name) => parameters.add(name));

  const { elements } = readPrivacy();

  const roots = elements.length > 0
    ? [document, ...shadowRootsIn(document)]
    : [];

  return {
    elements: elements.filter((selector) => {
      return roots.some((root) => root.querySelector(selector));
    }),
    parameters: [...parameters],
  };
}
