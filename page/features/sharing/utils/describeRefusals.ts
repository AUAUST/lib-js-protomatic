import { filter, join, map } from "@auaust/toolkit/array";

import type { AskEnding } from "#page/features/sharing/types";

interface Ended {
  name: string;
  ending: AskEnding;
}

const texts = {
  silent: "did not answer: press Send again to send without it.",
  refused: "could not save what it holds, kept in that page.",
  left: "closed before all it held was saved: press Send again to send without it.",
} as const;

/**
 * What the author is told of the pages that did not save, `null` when all did.
 */
export function describeRefusals(ended: readonly Ended[]): string | null {
  const told = map(ended, ({ name, ending }) => {
    return ending === "saved" ? null : `“${name}” ${texts[ending]}`;
  });

  const refusals = filter(told, (text) => text !== null);

  return refusals.length === 0 ? null : join(["Not sent.", ...refusals], " ");
}
