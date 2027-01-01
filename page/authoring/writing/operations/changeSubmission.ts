import { dateEntries, type Entry } from "#notes";
import { readNextChange } from "#page/authoring/comments";
import type { Note, Submission } from "#page/authoring/client";

function readSaid(
  note: Note & { entries?: readonly Entry[] },
): readonly Entry[] | null {
  return note.entries ?? null;
}

/**
 * What is written once its author changed it now, each entry and reply they
 * changed and a judgement they gave taking the same date.
 */
export function changeSubmission<Kept extends Note>(
  written: Submission<Kept>,
  change: Partial<Kept>,
): Submission<Kept> {
  const { changed: former, replies } = written.comment;

  const changed = readNextChange(former);

  const comment = { ...written.comment, ...change };

  const { judgement } = comment;

  const entries = readSaid(comment);

  return {
    ...written,
    comment: {
      ...comment,
      changed,
      ...(entries && {
        entries: dateEntries(entries, readSaid(written.comment) ?? [], changed),
      }),
      replies: dateEntries(comment.replies, replies, changed),
      judgement: judgement?.changed === ""
        ? { ...judgement, changed }
        : judgement,
    },
  };
}
