import { flatMap } from "@auaust/toolkit/array";

import { listDefaultTags, tagsOf, type Tag } from "#notes";
import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

/**
 * Those of the project after the default ones, those not sent yet last.
 */
export function listOfferedTags(
  book: CommentBook<PageComment>,
): readonly Tag[] {
  return [...listDefaultTags(), ...book.tags(), ...flatMap(book.all(), tagsOf)];
}
