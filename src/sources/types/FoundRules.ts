import type { FoundRule } from "#sources/types/FoundRule.ts";
import type { MissingRules } from "#sources/types/MissingRules.ts";

export interface FoundRules {
  found: readonly FoundRule[];
  missing: readonly MissingRules[];
}
