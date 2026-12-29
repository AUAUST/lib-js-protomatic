import { map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";

import type { Answers } from "#exchange";
import type { FormerAnswers } from "#records/comments/types";

/**
 * Reads each comment marked as handled as done.
 */
export function readFormerAnswers(former: FormerAnswers | null): Answers {
  return fromEntries(
    map(entries(former?.comments ?? {}), ([id, changed]) => {
      return [
        id,
        {
          state: "done",
          note: "",
          at: null,
          changed,
        },
      ] as const;
    }),
  );
}
