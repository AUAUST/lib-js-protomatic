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

test("a text written away from its element is told apart, with its place", () => {
  const { writeMarkup } = createPlaceWriter((file) => file, "full");

  function placed(trait: string, file: string) {
    return {
      trait,
      places: [
        {
          file,
          line: 1,
          text: "",
        },
      ],
      isPart: false,
    };
  }

  expect(
    writeMarkup({
      found: placed("class hero", "hero.liquid"),
      others: [placed("text “Shoes”", "content.json")],
      scripts: [],
      isLoaded: true,
    }),
  ).toBe("Written: hero.liquid:1 (class hero; text “Shoes” in content.json:1)");
});
