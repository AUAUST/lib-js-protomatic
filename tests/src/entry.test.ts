import { expect, test } from "vitest";

import * as library from "@auaust/protomatic";

test("the package entry loads", () => {
  expect(library).toBeDefined();
});
