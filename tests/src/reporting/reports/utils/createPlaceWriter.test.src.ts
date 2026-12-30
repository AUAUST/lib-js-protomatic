import { expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { createPlaceWriter } from "#reporting/reports/utils/createPlaceWriter.ts";

test("files merely holding the text of an element are counted, never named", () => {
  const { writeMarkup } = createPlaceWriter((file) => file, "full");

  const text = {
    trait: "text",
    places: map([1, 2, 3, 4], (line) => {
      return {
        file: "legal.md",
        line,
        text: "Total",
      };
    }),
    isPart: false,
  };

  expect(
    writeMarkup({
      found: null,
      others: [text],
      scripts: [],
      isLoaded: true,
    }),
  ).toBe("Written: not told: text in 4 places");
});
