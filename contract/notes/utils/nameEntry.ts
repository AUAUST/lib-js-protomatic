import { join, some } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";
import { toLowerCase } from "@auaust/toolkit/string";

import { commentName, textNames } from "#notes/constants";
import type { Tag } from "#notes/types";

/**
 * What an entry means as an agent reads it, its author's own names as
 * they wrote them.
 */
export function nameEntry(tag: Tag): string {
  const [name = "", ...precise] = tag[0] === commentName ? tag.slice(1) : tag;

  const isOwn = (
    tag[0] === commentName && !some(values(textNames), (own) => own === name)
  );

  return join([isOwn ? name : toLowerCase(name), ...precise], " › ");
}
