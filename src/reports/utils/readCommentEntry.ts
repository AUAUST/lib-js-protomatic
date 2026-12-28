import { isPlainObject, isString } from "@auaust/toolkit";

import { isElementSource } from "#sources";
import type { CommentFile, SavedComment } from "#comments";
import type { CommentEntry, Reaction } from "#reports/types";

type Fields = Readonly<Record<string, unknown>>;

function fieldsOf(value: unknown): Fields {
  return isPlainObject(value) ? value : {};
}

function textOf(value: unknown): string {
  return isString(value) ? value : "";
}

function readReactions(value: unknown): readonly Reaction[] {
  return (Array.isArray(value) ? value : []).map((reaction) => {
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

  return [
    `window ${String(width)}×${String(height)}`,
    textOf(colorScheme),
    isString(dialog) ? `open: ${dialog}` : "no dialog open",
  ].join(", ");
}

/**
 * Reads a comment with the visit and session it was left in.
 */
export function readCommentEntry(
  comment: SavedComment,
  { visits, sessions }: CommentFile,
): CommentEntry {
  const fields = fieldsOf(comment);

  const visit = visits.find(({ id }) => id === comment.visit);

  const session = sessions.find(({ id }) => id === visit?.session);

  const element = fieldsOf(fields.element);

  return {
    id: comment.id,
    confident: textOf(fields.confident),
    unsure: textOf(fields.unsure),
    remember: textOf(fields.remember),
    reactions: readReactions(fields.reactions),
    isDraft: fields.draft === true,
    address: textOf(fieldsOf(visit).address),
    moment: writeMoment(fields),
    facts: [session, visit, comment]
      .map((entry) => {
        return fieldsOf(entry).facts ?? null;
      })
      .filter((facts) => facts !== null)
      .map((facts) => JSON.stringify(facts)),
    name: textOf(element.name),
    tag: textOf(element.tag),
    path: textOf(element.path),
    customElement: textOf(element.customElement) || null,
    text: textOf(element.text),
    source: isElementSource(fields.source) ? fields.source : null,
  };
}
