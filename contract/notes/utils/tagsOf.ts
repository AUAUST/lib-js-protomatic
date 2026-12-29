import { filter, map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { commentName, textNames } from "#notes/constants";
import { tagOf } from "#notes/utils/tagOf.ts";
import type { PageComment, Tag } from "#notes/types";

/**
 * All a comment is tagged with, never what it says.
 */
export function tagsOf(comment: PageComment): readonly Tag[] {
  const { kinds, reactions } = comment;

  const written = filter(keys(textNames), (name) => trim(comment[name]) !== "");

  return [
    ...map(written, (name) => [commentName, textNames[name]]),
    ...map(kinds, ({ name }) => [commentName, name]),
    ...map(reactions, tagOf),
  ];
}
