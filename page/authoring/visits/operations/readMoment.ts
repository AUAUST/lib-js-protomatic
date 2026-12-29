import { last } from "@auaust/toolkit/array";
import { round } from "@auaust/toolkit/math";

import { readPersona } from "#page/authoring/visits/operations/readPersona.ts";
import { readVariant } from "#page/authoring/visits/operations/readVariant.ts";
import { readName } from "#page/reading/elements";
import { hostName } from "#page/reading/host";
import type { Moment } from "#page/authoring/client";

const dialogs = `dialog[open], [popover]:popover-open:not(${hostName})`;

export function readMoment(): Moment {
  const dialog = last([...document.querySelectorAll(dialogs)]);

  return {
    window: { width: innerWidth, height: innerHeight },
    scroll: { x: round(scrollX), y: round(scrollY) },
    colorScheme: matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
    dialog: dialog ? readName(dialog) : null,
    persona: readPersona()?.name ?? null,
    variant: readVariant()?.name ?? null,
  };
}
