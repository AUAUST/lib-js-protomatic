import { freeze } from "@auaust/toolkit/object";
import type { InstructionEntry } from "@auaust/metalbrain/instructions";

/**
 * What the package contributes to the agents of a project listing it.
 */
export const agentContributions = freeze({
  instructions: [
    {
      kind: "skill",
      name: "designer",
      category: "workflow",
      invocation: "explicit",
      readings: {
        "shared/dispatching": "always",
        "shared/worktree-dispatch": "always",
        "shared/handoffs": "always",
        "shared/foreign-checkouts": "condition",
        "shared/review": "condition",
      },
    },
  ],
} as const) satisfies { readonly instructions: readonly InstructionEntry[] };
