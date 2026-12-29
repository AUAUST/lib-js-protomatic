import { filter, find, join, map, some } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { textNames } from "#notes/constants";
import type { PageComment } from "#page/authoring/client";

function follow(before: string, text: string): string {
  return join(
    filter([before, text], (part) => part !== ""),
    "\n\n",
  );
}

/**
 * What a comment changes to hold a text under the name its author gave it, after
 * what it says there already.
 */
export function addText(
  comment: PageComment,
  name: string,
  text: string,
): Partial<PageComment> {
  const own = find(keys(textNames), (key) => textNames[key] === name);

  if (own !== undefined) {
    return { [own]: follow(comment[own], text) };
  }

  const { kinds } = comment;

  return {
    kinds: some(kinds, (kind) => kind.name === name)
      ? map(kinds, (kind) => {
          return kind.name === name
            ? { name, text: follow(kind.text, text) }
            : kind;
        })
      : [...kinds, { name, text }],
  };
}
