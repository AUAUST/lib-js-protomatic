import { isArray, isNumber } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";

import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type { AlikeElements, ElementReach, OtherLook } from "#notes/types";

function listOf(value: unknown): readonly Record<string, unknown>[] {
  return map(isArray(value) ? value : [], fieldsOf);
}

function countOf(value: unknown): number {
  return isNumber(value) ? value : 0;
}

function readLook({ label, count, gaps }: Record<string, unknown>): OtherLook {
  return {
    label: textOf(label),
    count: countOf(count),
    gaps: map(listOf(gaps), ({ name, value, commented }) => {
      return {
        name: textOf(name),
        value: textOf(value),
        commented: textOf(commented),
      };
    }),
  };
}

function readAlike(value: unknown): AlikeElements | null {
  const { job, looks, rest } = fieldsOf(value);

  return textOf(job) === ""
    ? null
    : {
        job: textOf(job),
        looks: map(listOf(looks), readLook),
        rest: countOf(rest),
      };
}

/**
 * Reads what a comment tells of the reach of its element, `null` when it tells
 * none, as one an earlier version saved.
 */
export function readReach(value: unknown): ElementReach | null {
  const { rules, alike } = fieldsOf(value);

  return isArray(rules)
    ? {
        rules: flatMap(listOf(rules), ({ selector, drawn }) => {
          return isNumber(drawn) ? [{ selector: textOf(selector), drawn }] : [];
        }),
        alike: readAlike(alike),
      }
    : null;
}
