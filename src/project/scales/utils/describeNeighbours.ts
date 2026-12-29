import {
  findIndex,
  flatMap,
  join,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { escapeRegExp, raw, split } from "@auaust/toolkit/string";

import type { ScaleSteps } from "#project/scales/types";

function describe(
  form: string,
  step: ScaleSteps["steps"][number] | undefined,
): readonly string[] {
  return step ? [`${form.replace("*", () => step[0])} ${step[1]}`] : [];
}

/**
 * Each step this code uses, with the ones just below and above it.
 */
export function describeNeighbours(
  code: string,
  scales: readonly ScaleSteps[],
): readonly string[] {
  const described = flatMap(scales, ({ written, steps }) => {
    return flatMap(written, (form) => {
      const [before = "", after = ""] = split(form, "*");

      const pattern = new RegExp(
        raw`(?<![\w-])${escapeRegExp(before)}(?<name>[\w.-]+)${escapeRegExp(after)}(?![\w-])`,
        "gu",
      );

      return flatMap([...code.matchAll(pattern)], ({ groups }) => {
        const at = findIndex(steps, ([name]) => name === groups?.name);

        const around = flatMap([steps[at - 1], steps[at + 1]], (step) => {
          return describe(form, step);
        });

        return at === -1
          ? []
          : `${join(describe(form, steps[at]), "")} (next: ${join(around, ", ")})`;
      });
    });
  });

  return toDeduplicated(described);
}
