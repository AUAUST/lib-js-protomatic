import type { Answer } from "#exchange";

/**
 * Whether an agent asked its author something they have not answered.
 */
export function isAwaiting(answer: Answer | null): boolean {
  return answer?.state === "awaiting";
}
