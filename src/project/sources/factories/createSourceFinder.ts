import { createSourceReader } from "#project/sources/factories/createSourceReader.ts";
import { findMarkup } from "#project/sources/operations/findMarkup.ts";
import { findRules } from "#project/sources/operations/findRules.ts";
import type { SourceFinder } from "#project/sources/apis";
import type { SourceScope } from "#project/sources/types";

export function createSourceFinder(scope: SourceScope): SourceFinder {
  const reader = createSourceReader(scope);

  return {
    findRules: (rules, address) => findRules(rules, address, reader),
    findMarkup: (element, address) => findMarkup(element, address, reader),
  };
}
