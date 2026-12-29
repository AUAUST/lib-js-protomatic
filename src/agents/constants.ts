import { freeze } from "@auaust/toolkit/object";
import type { InstructionDefinition } from "@auaust/metalbrain/instructions";

const metalbrain = "@auaust/metalbrain";

/**
 * What the package contributes to the agents of a project listing it.
 */
export const agentContributions = freeze({
  instructions: {
    version: "2.0",
    entries: [
      {
        kind: "skill",
        name: "designer",
        category: "workflow",
        invocation: "explicit",
        title: "Designer",
        description: "Work in progress. Design an interface with the user in a live loop, each round giving them something to try and judge, and improve this way of working each round. Use only when the user invokes it.",
        body: {
          text: "skills/designer",
          slots: {
            "answering": {
              kind: "read",
              need: "condition",
              documents: [{ text: "skills/designer/answering" }],
            },
            "building": {
              kind: "read",
              need: "condition",
              documents: [{ text: "skills/designer/building" }],
            },
            "dispatching": {
              kind: "read",
              need: "always",
              documents: [{ package: metalbrain, document: "dispatching" }],
            },
            "worktree-dispatch": {
              kind: "read",
              need: "always",
              documents: [
                { package: metalbrain, document: "worktree-dispatch" },
              ],
            },
            "review": {
              kind: "read",
              need: "condition",
              documents: [{ package: metalbrain, document: "review" }],
            },
            "foreign-checkouts": {
              kind: "read",
              need: "condition",
              documents: [
                { package: metalbrain, document: "foreign-checkouts" },
              ],
            },
          },
        },
      },
    ],
  },
} as const) satisfies {
  readonly instructions: {
    readonly version: string;
    readonly entries: readonly InstructionDefinition[];
  };
};
