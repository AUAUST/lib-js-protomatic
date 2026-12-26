import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import contributions from "@auaust/protomatic/agents";

test.each(contributions.instructions)(
  "ships the text of the $name $kind",
  async ({ kind, name }) => {
    const text = import.meta.resolve(
      `@auaust/protomatic/metalbrain/${kind}s/${name}.md`,
    );

    await expect(readFile(fileURLToPath(text), "utf-8")).resolves.toContain(
      "description: ",
    );
  },
);
