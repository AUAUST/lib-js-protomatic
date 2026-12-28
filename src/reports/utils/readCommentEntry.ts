import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { filter, find, join, map } from "@auaust/toolkit/array";

import { isOnWholePage, type CommentFile, type SavedComment } from "#comments";
import { wholePage } from "#comments/constants";
import { isElementSource } from "#sources";
import type { CommentEntry, Reaction } from "#reports/types";

type Fields = Readonly<Record<string, unknown>>;

function fieldsOf(value: unknown): Fields {
  return isPlainObject(value) ? value : {};
}

function textOf(value: unknown): string {
  return isString(value) ? value : "";
}

function readReactions(value: unknown): readonly Reaction[] {
  return map(isArray(value) ? value : [], (reaction) => {
    const { verdict, subject, point } = fieldsOf(reaction);

    return {
      verdict: textOf(verdict),
      subject: textOf(subject) || null,
      point: textOf(point) || null,
    };
  });
}

function writeMoment({ window, colorScheme, dialog }: Fields): string {
  const { width, height } = fieldsOf(window);

  return join(
    [
      `window ${String(width)}×${String(height)}`,
      textOf(colorScheme),
      isString(dialog) ? `open: ${dialog}` : "no dialog open",
    ],
    ", ",
  );
}

/**
 * Reads a comment with the visit and session it was left in.
 */
export function readCommentEntry(
  comment: SavedComment,
  { visits, sessions }: CommentFile,
): CommentEntry {
  const fields = fieldsOf(comment);

  const visit = find(visits, ({ id }) => id === comment.visit);

  const session = find(sessions, ({ id }) => id === visit?.session);

  const element = fieldsOf(fields.element);

  const isWholePage = isOnWholePage(comment);

  return {
    id: comment.id,
    confident: textOf(fields.confident),
    unsure: textOf(fields.unsure),
    remember: textOf(fields.remember),
    reactions: readReactions(fields.reactions),
    isDraft: fields.draft === true,
    address: textOf(fieldsOf(visit).address),
    moment: writeMoment(fields),
    facts: map(
      filter(
        map([session, visit, comment], (entry) => {
          return fieldsOf(entry).facts ?? null;
        }),
        (facts) => facts !== null,
      ),
      (facts) => JSON.stringify(facts),
    ),
    isWholePage,
    name: isWholePage ? wholePage : textOf(element.name),
    tag: textOf(element.tag),
    path: textOf(element.path),
    customElement: textOf(element.customElement) || null,
    text: textOf(element.text),
    source: isElementSource(fields.source) ? fields.source : null,
  };
}
