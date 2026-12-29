import { filter, join, map, some } from "@auaust/toolkit/array";

import { isTagUnder, listDefaultTags, writeTag } from "#notes";
import type { TagCount } from "#records/tags";

/**
 * Tells the tags used and the default ones never used, nothing before
 * the first is.
 */
export function writeTags(used: readonly TagCount[]): readonly string[] {
  if (used.length === 0) {
    return [];
  }

  const defaults = listDefaultTags();

  const known = map(defaults, writeTag);

  const unused = filter(defaults, (tag) => {
    return !some(used, (each) => isTagUnder(tag, each.tag));
  });

  return [
    "",
    "Tags used in the comments sent, each with how many hold it, those marked * named in this project:",
    ...map(used, ({ tag, count }) => {
      const name = writeTag(tag);

      return `- ${name}${
        some(known, (each) => {
          return each === name;
        })
          ? ""
          : " *"
      }: ${count}`;
    }),
    ...(unused.length === 0
      ? []
      : [`Default tags never used: ${join(map(unused, writeTag), ", ")}`]),
    "",
  ];
}
