import { filter, join } from "@auaust/toolkit/array";

import type { PageComment } from "#page/authoring/client";
import type { Standing } from "#page/authoring/tracking";

/**
 * Tells where a comment is, `""` when it is on the page and the variant shown.
 */
export function describePlace(
  { page, variant }: PageComment,
  standing: Standing,
): string {
  if (standing === "gone") {
    return `left on variant ${variant}, now gone`;
  }

  if (standing === "here") {
    return "";
  }

  const parts = filter(
    [standing === "page" && page, variant !== null && `variant ${variant}`],
    (part) => part !== false,
  );

  return `on ${join(parts, ", ")}`;
}
