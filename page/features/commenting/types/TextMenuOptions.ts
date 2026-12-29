import type { Tag } from "#notes";

export interface TextMenuOptions {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * The tags to offer, in order.
   */
  listTags(): readonly Tag[];
  /**
   * Told the name its author gave the text, once for each opening.
   */
  onChoose(id: string, name: string): void;
}
