import { isNumber } from "@auaust/toolkit";

import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { readJudgement } from "#notes/utils/readJudgement.ts";
import { readReplies } from "#notes/utils/readReplies.ts";
import { textOf } from "#notes/utils/textOf.ts";
import { readLeftOut } from "#privacy";
import type { Note, SavedNote } from "#notes/types";

/**
 * What anything written holds, whatever it is about.
 */
export function readNote(saved: SavedNote): Note {
  const {
    page,
    draft,
    replies,
    judgement,
    window,
    scroll,
    colorScheme,
    dialog,
    persona,
    variant,
    leftOut,
  } = fieldsOf(saved);

  const { width, height } = fieldsOf(window);

  const { x, y } = fieldsOf(scroll);

  return {
    id: saved.id,
    visit: saved.visit,
    page: textOf(page),
    draft: draft === true,
    written: textOf(saved.written),
    changed: textOf(saved.changed),
    replies: readReplies(replies),
    judgement: readJudgement(judgement),
    window: isNumber(width) && isNumber(height) ? { width, height } : null,
    scroll: isNumber(x) && isNumber(y) ? { x, y } : null,
    colorScheme: colorScheme === "light" || colorScheme === "dark"
      ? colorScheme
      : null,
    dialog: textOf(dialog) || null,
    persona: textOf(persona) || null,
    variant: textOf(variant) || null,
    leftOut: readLeftOut(leftOut),
  };
}
