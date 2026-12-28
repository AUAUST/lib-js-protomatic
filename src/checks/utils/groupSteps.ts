import { map } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { fromEntries } from "@auaust/toolkit/object";

import type { OpenedStep } from "#checks/types";
import type { SavedComment } from "#comments";
import type { Step } from "#steps";

/**
 * Opens once the steps that are the same.
 */
export function groupSteps(
  comments: readonly { comment: SavedComment; step: Step }[],
): readonly OpenedStep[] {
  const groups = groupByToMap(comments, ({ step }) => JSON.stringify(step));

  return map([...groups.values()], (group) => {
    const [{ step }] = group;

    return {
      step,
      elements: fromEntries(
        map(group, ({ comment }) => {
          return [
            comment.id,
            "element" in comment ? comment.element : null,
          ] as const;
        }),
      ),
    };
  });
}
