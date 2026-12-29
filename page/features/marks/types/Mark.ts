import type { Answer } from "#exchange";
import type { PageComment } from "#page/authoring/client";

export interface Mark {
  comment: PageComment;
  element: Element;
  /**
   * What an agent answered to it as it stands, `null` when nothing.
   */
  answer: Answer | null;
}
