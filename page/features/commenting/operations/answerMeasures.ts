import { answerChecks } from "#page/reading/measures";
import type { CommentClient } from "#page/authoring/client";
import type { Tracker } from "#page/authoring/tracking";
import type { CommentPlaces } from "#page/features/commenting/apis";

/**
 * Measures the commented elements whenever a check asks.
 */
export function answerMeasures(
  { elementOf }: Tracker,
  { recordOf }: CommentPlaces,
  { answer }: CommentClient,
): void {
  answerChecks({
    elementOf,
    recordOf,
    answer,
  });
}
