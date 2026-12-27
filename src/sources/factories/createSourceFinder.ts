import { createSourceReader } from "#sources/factories/createSourceReader.ts";
import { findMarkup } from "#sources/operations/findMarkup.ts";
import { findRules } from "#sources/operations/findRules.ts";
import type { SourceFinder } from "#sources/apis";
import type { SourceScope } from "#sources/types";

export function createSourceFinder(scope: SourceScope): SourceFinder {
  const reader = createSourceReader(scope);

  return {
    findRules: (rules, address) => findRules(rules, address, reader),
    findMarkup: (element, address) => findMarkup(element, address, reader),
  };
}
