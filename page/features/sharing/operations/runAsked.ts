import {
  readMode,
  type BarExtension,
  type BarOutcome,
} from "#page/features/bar";
import { findAction } from "#page/features/sharing/utils/findAction.ts";
import { listActions } from "#page/features/sharing/utils/listActions.ts";
import type { AskedAction } from "#page/features/sharing/types";

/**
 * Does in this page what was pressed in the shared bar, nothing once it is
 * no longer offered.
 */
export async function runAsked(
  extensions: readonly BarExtension[],
  asked: AskedAction,
): Promise<BarOutcome | null> {
  if (asked.what === "leave") {
    readMode(extensions)?.leave();

    return null;
  }

  const offered = asked.what === "mode"
    ? (readMode(extensions)?.actions ?? [])
    : listActions(extensions);

  const action = findAction(offered, asked.path);

  if (asked.what === "gather") {
    return (await action?.gathering?.run()) ?? null;
  }

  if (!action || action.isDisabled) {
    return null;
  }

  if (asked.what === "aside") {
    action.aside?.run();
  } else if (asked.what === "type") {
    action.onType?.(asked.text);
  } else {
    return (await action.run?.()) ?? null;
  }

  return null;
}
