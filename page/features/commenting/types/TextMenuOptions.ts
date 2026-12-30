import type { Tag } from "#notes";
import type { Reaction } from "#page/authoring/client";

export interface TextMenuOptions {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * The reactions a comment holds now.
   */
  reactionsOf(id: string): readonly Reaction[];
  /**
   * The tags to offer, in order.
   */
  listTags(): readonly Tag[];
  /**
   * The text whose place is chosen.
   */
  text(): string;
  /**
   * Told the name or reaction given to the text, once an opening, telling
   * whether the comment took it.
   */
  onChoose(id: string, place: string | Reaction): boolean;
}
