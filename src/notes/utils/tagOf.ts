import { filter } from "@auaust/toolkit/array";

import { verdictNames } from "#notes/constants";
import type { Reaction, Tag } from "#notes/types";

export function tagOf({ verdict, subject, point }: Reaction): Tag {
  return filter(
    [verdictNames[verdict], subject, point],
    (name) => name !== null,
  );
}
