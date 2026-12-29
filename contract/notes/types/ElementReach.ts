import type { AlikeElements } from "#notes/types/AlikeElements.ts";
import type { RuleReach } from "#notes/types/RuleReach.ts";

/**
 * What of its page a change to an element would concern, read when it is picked.
 */
export interface ElementReach {
  /**
   * The rules drawing it, each selector once.
   */
  rules: readonly RuleReach[];
  /**
   * `null` when nothing tells which elements do its job.
   */
  alike: AlikeElements | null;
}
