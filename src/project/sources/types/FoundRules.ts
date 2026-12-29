import type { FoundRule } from "#project/sources/types/FoundRule.ts";
import type { MissingRules } from "#project/sources/types/MissingRules.ts";

export interface FoundRules {
  found: readonly FoundRule[];
  missing: readonly MissingRules[];
}
