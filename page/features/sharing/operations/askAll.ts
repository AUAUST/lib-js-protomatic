import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { describeRefusals } from "#page/features/sharing/utils/describeRefusals.ts";
import type { Askings, OtherPages } from "#page/features/sharing/apis";

/**
 * Has all pages heard save, resolving to what the author is told when one did
 * not, `null` otherwise.
 */
export async function askAll(
  others: OtherPages,
  askings: Askings,
  onSilent: (page: string) => void,
): Promise<string | null> {
  const ended = await awaitAll(
    map([...others.heard()], async ([page, { name }]) => {
      const ending = await askings.ask(page);

      if (ending === "silent") {
        onSilent(page);
      }

      return { name, ending };
    }),
  );

  return describeRefusals(ended);
}
