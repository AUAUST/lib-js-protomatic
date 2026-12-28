import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { readTraits } from "#reports/utils/readTraits.ts";
import {
  createSourceFinder,
  type SourceFinder,
  type SourceScope,
} from "#sources";
import { createStateStore } from "#states";
import type { CommentEntry, LocatedComment } from "#reports/types";

async function locate(
  comment: CommentEntry,
  finder: SourceFinder,
  loaded: readonly string[] | null,
): Promise<LocatedComment> {
  const { address, source } = comment;

  const [markup, rules, parentRules] = await awaitAll([
    finder.findMarkup(readTraits(comment, loaded), address),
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
      if (!finder || comment.isWholePage || !URL.canParse(comment.address)) {
        return {
          ...comment,
          markup: null,
          rules: null,
          parentRules: null,
        };
      }

      const kept = states && (await states.read(comment.id));

      return locate(comment, finder, kept?.loaded ?? null);
    }),
  );
}
