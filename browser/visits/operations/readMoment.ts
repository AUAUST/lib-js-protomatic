import type { Moment } from "../../client/index.ts";
import { readName } from "../../elements/index.ts";
import { hostName } from "../../host/index.ts";

const dialogs = `dialog[open], [popover]:popover-open:not(${hostName})`;

export function readMoment(): Moment {
  const dialog = [...document.querySelectorAll(dialogs)].at(-1);

  return {
    window: { width: innerWidth, height: innerHeight },
    scroll: { x: Math.round(scrollX), y: Math.round(scrollY) },
    colorScheme: matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
    dialog: dialog ? readName(dialog) : null,
  };
}
