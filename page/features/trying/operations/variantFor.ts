import { at } from "@auaust/toolkit/array";
import { toNumber } from "@auaust/toolkit/number";

import { listVariants } from "#page/authoring/visits";
import { variantBeforeKey } from "#page/authoring/visits/constants";

/**
 * How far each key steps through the variants.
 */
const steps: Partial<Record<string, number>> = {
  ArrowRight: 1,
  ArrowLeft: -1,
};

/**
 * The name a key stands for, by a place, by the one shown before, or by the one
 * next to the one at the place `shown`, going round.
 */
export function variantFor(code: string, shown: number): string | null {
  const variants = listVariants();

  const step = steps[code];

  if (step !== undefined) {
    const { length } = variants;

    return length < 2
      ? null
      : (at(variants, (shown + step) % length)?.name ?? null);
  }

  const [, digit] = /^Digit(\d)$/u.exec(code) ?? [];

  if (digit === undefined) {
    return null;
  }

  return digit === "0"
    ? sessionStorage.getItem(variantBeforeKey)
    : (at(variants, toNumber(digit) - 1)?.name ?? null);
}
