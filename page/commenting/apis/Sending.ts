import type { BarOutcome } from "#page/bar";

/**
 * Telling the agent the author is done, once all they wrote is saved.
 */
export interface Sending {
  /**
   * `failed` until a later Send succeeds.
   */
  state(): "idle" | "busy" | "failed";
  /**
   * Resolves to what the author is told, a failure included.
   */
  send(): Promise<BarOutcome>;
}
