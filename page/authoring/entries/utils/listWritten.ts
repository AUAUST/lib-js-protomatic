import { filter, flatMap, map, some } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { isReaction, writeTag, type Entry, type Tag } from "#notes";
import { commentName, textNames } from "#notes/constants";

const ownTags: readonly Tag[] = map(values(textNames), (name) => {
  return [commentName, name];
});

function isOwn({ tag }: Entry): boolean {
  return some(ownTags, (own) => writeTag(own) === writeTag(tag));
}

/**
 * The entries given a field, in the order of the panel, empty ones included for
 * each text always offered and the name `started`.
 */
export function listWritten(
  entries: readonly Entry[],
  started: string | null,
): readonly Entry[] {
  const texts = filter(entries, ({ tag }) => !isReaction(tag));

  const own = flatMap(ownTags, (tag) => {
    const held = filter(texts, (entry) => {
      return writeTag(entry.tag) === writeTag(tag);
    });

    return held.length > 0
      ? held
      : [
          {
            tag,
            text: "",
            changed: "",
          },
        ];
  });

  const shown = [...own, ...filter(texts, (entry) => !isOwn(entry))];

  const begun = started === null ? null : [commentName, started];

  const isHeld = (
    begun === null ||
    some(shown, ({ tag }) => writeTag(tag) === writeTag(begun))
  );

  return [
    ...shown,
    ...(isHeld
      ? []
      : [
          {
            tag: begun,
            text: "",
            changed: "",
          },
        ]),
    ...filter(entries, ({ tag }) => isReaction(tag)),
  ];
}
