import { map } from "@auaust/toolkit/array";

import { readVariant } from "#page/authoring/visits";
import { mergeStatuses, readMode, type BarExtension } from "#page/features/bar";
import { describeAction } from "#page/features/sharing/utils/describeAction.ts";
import { listActions } from "#page/features/sharing/utils/listActions.ts";
import type { PageOffer } from "#page/features/sharing/types";

export function describePage(
  extensions: readonly BarExtension[],
  usedAt: number,
): PageOffer {
  const variant = readVariant();

  const mode = readMode(extensions);

  return {
    name: `${document.title || location.pathname}${variant ? `, ${variant.name}` : ""}`,
    address: location.href,
    usedAt,
    status: mergeStatuses(extensions),
    actions: map(listActions(extensions), describeAction),
    mode: (
      mode && {
        title: mode.title,
        actions: map(mode.actions, describeAction),
      }
    ),
  };
}
