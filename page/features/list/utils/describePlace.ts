import { filter, join } from "@auaust/toolkit/array";

import type { PageComment } from "#page/authoring/client";
import type { Standing } from "#page/authoring/tracking";

/**
 * Tells where a comment listed apart from its page and variant is, `""` when it
 * is on the page shown, whatever its variant.
 */
export function describePlace(
  { page, variant }: PageComment,
  standing: Standing,
): string {
  if (standing === "gone") {
    return `left on variant ${variant}, now gone`;
  }

  const parts = filter(
    [standing === "page" && page, variant !== null && `variant ${variant}`],
    (part) => part !== false,
  );

  return parts.length === 0 ? "" : `on ${join(parts, ", ")}`;
}
