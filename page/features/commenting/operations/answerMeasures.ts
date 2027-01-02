import { answerChecks } from "#page/reading/measures";
import type { CommentClient } from "#page/authoring/client";
import type { Keeping } from "#page/authoring/keeping";
import type { Tracker } from "#page/authoring/tracking";
import type { CommentPlaces } from "#page/features/commenting/apis";

/**
 * Measures the commented elements whenever a check asks, never in a trial.
 */
export function answerMeasures(
  { elementOf }: Tracker,
  { recordOf }: CommentPlaces,
  { client, keeping }: { client: CommentClient; keeping: Keeping },
): void {
  if (keeping.isTrial) {
    return;
  }

  answerChecks({
    elementOf,
    recordOf,
    answer: client.answer,
  });
}
