import type { Entry, Tag } from "#notes";

export interface TextMenuOptions {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * The entries a comment holds now.
   */
  entriesOf(id: string): readonly Entry[];
  /**
   * The tags to offer, in order.
   */
  listTags(): readonly Tag[];
  /**
   * The text whose place is chosen.
   */
  text(): string;
  /**
   * Told the meaning given to the text, once an opening, telling whether
   * the comment took it.
   */
  onChoose(id: string, tag: Tag): boolean;
}
