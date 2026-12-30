import type { BarOutcome } from "#page/features/bar";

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
  /**
   * Saves what this page holds, for another one to send, and resolves to what
   * the author is told when it cannot.
   */
  gather(): Promise<BarOutcome | null>;
}
