import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  createSourceFinder,
  type SourceFinder,
  type SourceScope,
} from "#project/sources";
import { createStateStore } from "#records/states";
import { readTraits } from "#reporting/reports/utils/readTraits.ts";
import type { KeptPage } from "#exchange";
import type { CommentEntry, LocatedComment } from "#reporting/reports/types";

async function locate(
  comment: CommentEntry,
  finder: SourceFinder,
  kept: KeptPage | null,
): Promise<LocatedComment> {
  const { address, source } = comment;

  const [markup, rules, parentRules] = await awaitAll([
    finder.findMarkup(readTraits(comment, kept?.loaded ?? null), address),
    source && finder.findRules(source.rules, address),
    source?.parent ? finder.findRules(source.parent.rules, address) : null,
  ]);

  return {
    ...comment,
    markup,
    rules,
    parentRules,
    storageLeftOut: kept?.leftOut ?? [],
  };
}

/**
 * Finds where the element of each comment is written, `scope` being `null` when
 * the server told nothing of its files.
 */
export function locateComments(
  comments: readonly CommentEntry[],
  scope: SourceScope | null,
): Promise<readonly LocatedComment[]> {
  const finder = scope && createSourceFinder(scope);

  const states = scope?.states === undefined
    ? null
    : createStateStore(scope.states);

  return awaitAll(
    map(comments, async (comment) => {
      const kept = states && (await states.read(comment.id));

      if (!finder || !comment.element || !URL.canParse(comment.address)) {
        return {
          ...comment,
          markup: null,
          rules: null,
          parentRules: null,
          storageLeftOut: kept?.leftOut ?? [],
        };
      }

      return locate(comment, finder, kept);
    }),
  );
}
