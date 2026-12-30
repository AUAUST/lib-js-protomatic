import { map } from "@auaust/toolkit/array";

import type { BarAction } from "#page/features/bar";
import type { OfferedAction } from "#page/features/sharing/types";

export function describeAction(action: BarAction): OfferedAction {
  const { actions, aside, gathering, onType, run, ...shown } = action;

  return {
    ...shown,
    ...(actions && { actions: map(actions(), describeAction) }),
    ...(aside && {
      aside: { text: aside.text, label: aside.label },
    }),
    ...(gathering && { isGathered: gathering.isDone }),
    isRun: run !== undefined,
    isTyped: onType !== undefined,
  };
}
