import { isArray } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";

import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type { Reply } from "#notes/types";

export function readReplies(value: unknown): readonly Reply[] {
  const replies = map(isArray(value) ? value : [], (reply) => {
    const { text, changed } = fieldsOf(reply);

    return { text: textOf(text), changed: textOf(changed) };
  });

  return filter(replies, ({ text }) => text !== "");
}
