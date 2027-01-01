import { map } from "@auaust/toolkit/array";

import type { PageComment, Tag } from "#notes/types";

/**
 * All a comment and its replies are tagged with, never what they say.
 */
export function tagsOf({ entries, replies }: PageComment): readonly Tag[] {
  return map([...entries, ...replies], ({ tag }) => tag);
}
