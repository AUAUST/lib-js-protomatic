import { map } from "@auaust/toolkit/array";

import type { BarAction, BarOutcome } from "#page/features/bar";
import type { Asked, OfferedAction } from "#page/features/sharing/types";

/**
 * Makes an action of a page one of the shared bar, `ask` doing in the page
 * what is pressed.
 */
export function restoreAction(
  offered: OfferedAction,
  ask: (asked: Asked) => Promise<BarOutcome | null>,
  under: readonly string[] = [],
): BarAction {
  const { actions, aside, isGathered: _, isRun, isTyped, ...shown } = offered;

  const path = [...under, offered.id];

  return {
    ...shown,
    ...(actions && {
      actions: () => {
        return map(actions, (action) => restoreAction(action, ask, path));
      },
    }),
    ...(aside && {
      aside: { ...aside, run: () => void ask({ what: "aside", path }) },
    }),
    ...(isRun && { run: () => ask({ what: "run", path }) }),
    ...(isTyped && {
      onType: (text: string) => {
        return void ask({
          what: "type",
          path,
          text,
        });
      },
    }),
  };
}
