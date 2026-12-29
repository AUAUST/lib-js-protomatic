import { map } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { fromEntries } from "@auaust/toolkit/object";

import { readComment, type SavedNote } from "#notes";
import type { Step } from "#driving/steps";
import type { OpenedStep } from "#reporting/checks/types";

/**
 * Opens once the steps that are the same.
 */
export function groupSteps(
  comments: readonly { comment: SavedNote; step: Step }[],
): readonly OpenedStep[] {
  const groups = groupByToMap(comments, ({ step }) => JSON.stringify(step));

  return map([...groups.values()], (group) => {
    const [{ step }] = group;

    return {
      step,
      elements: fromEntries(
        map(group, ({ comment }) => {
          return [comment.id, readComment(comment).element] as const;
        }),
      ),
    };
  });
}
