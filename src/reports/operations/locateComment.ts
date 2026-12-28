import { awaitAll } from "@auaust/toolkit/async";

import { readTraits } from "#reports/utils/readTraits.ts";
import type { CommentEntry, LocatedComment } from "#reports/types";
import type { SourceFinder } from "#sources";

export async function locateComment(
  comment: CommentEntry,
  finder: SourceFinder | null,
): Promise<LocatedComment> {
  const { address, source } = comment;

  if (!finder || !URL.canParse(address)) {
    return {
      ...comment,
      markup: null,
      rules: null,
      parentRules: null,
    };
  }

  const [markup, rules, parentRules] = await awaitAll([
    finder.findMarkup(readTraits(comment), address),
    source && finder.findRules(source.rules, address),
    source?.parent ? finder.findRules(source.parent.rules, address) : null,
  ]);

  return {
    ...comment,
    markup,
    rules,
    parentRules,
  };
}
