import { expect, test } from "vitest";

import { repeat } from "@auaust/toolkit/string";

import { compareText } from "#reporting/checks/utils/compareText.ts";

test("words added past the end of a long text are shown", () => {
  const text = repeat("word ", 60);

  const [change] = compareText(text, `${text}added`);

  expect(change).toMatch(/^text “…[^”]+” → “…[^”]+added”$/u);
});
