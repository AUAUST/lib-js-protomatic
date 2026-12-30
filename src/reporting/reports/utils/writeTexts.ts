import { filter, map } from "@auaust/toolkit/array";

import type { PageComment } from "#notes";

/**
 * Each text of a comment after its name, none when it is empty.
 */
export function writeTexts(comment: PageComment): readonly string[] {
  const texts = map(
    filter(["confident", "unsure", "remember", "code"] as const, (name) => {
      return comment[name] !== "";
    }),
    (name) => {
      return `${name}: ${comment[name]}`;
    },
  );

  const own = map(comment.kinds, ({ name, text }) => `${name}: ${text}`);

  return [...texts, ...own];
}
