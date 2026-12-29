import { createRequire } from "node:module";

import { expect, test } from "vitest";

import { createToolLoader } from "#driving/driver/operations/createToolLoader.ts";

test("the types of the browser are those of the release the browser tool uses", () => {
  const path = "playwright-core/package.json";

  const { version: typed } = createRequire(import.meta.url)(path);

  const { version: used } = createToolLoader()(path);

  expect(typed).toBe(used);
});
