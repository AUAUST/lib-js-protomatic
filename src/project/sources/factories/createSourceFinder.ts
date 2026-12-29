import { getOrSet } from "@auaust/toolkit/maplike";

import { createSourceReader } from "#project/sources/factories/createSourceReader.ts";
import { findMarkup } from "#project/sources/operations/findMarkup.ts";
import { findRules } from "#project/sources/operations/findRules.ts";
import { findUses } from "#project/sources/operations/findUses.ts";
import type { SourceFinder } from "#project/sources/apis";
import type { RuleUses, SourceScope } from "#project/sources/types";

export function createSourceFinder(scope: SourceScope): SourceFinder {
  const reader = createSourceReader(scope);

  const uses = new Map<string, Promise<RuleUses>>();

  return {
    findRules: (rules, address) => findRules(rules, address, reader),
    findMarkup: (element, address) => findMarkup(element, address, reader),
    findUses: (selector) => {
      return getOrSet(uses, selector, () => findUses(selector, reader));
    },
  };
}
