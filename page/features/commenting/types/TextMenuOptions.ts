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
   * The text whose name is chosen.
   */
  text(): string;
  /**
   * Told the name its author gave the text, once for each opening, and tells
   * whether the comment took it.
   */
  onChoose(id: string, name: string): boolean;
}
