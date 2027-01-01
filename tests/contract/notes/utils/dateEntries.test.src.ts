import { expect, test } from "vitest";

import { dateEntries } from "#notes";
import { said } from "#tests/helpers/said.ts";

const sure = { ...said("Confident", "Larger"), changed: "1" };

const unsure = { ...said("Unsure", "Bluer"), changed: "2" };

const twice = { ...said("Confident", "Larger"), changed: "3" };

const former = [sure, unsure, twice];

test("entries keep their dates around one removed, and around one added", () => {
  const added = { ...said("Later", "Wider"), changed: "" };

  expect(dateEntries([unsure, added, twice], former, "4")).toEqual([
    unsure,
    { ...added, changed: "4" },
    twice,
  ]);
});

test("an entry with other words, or another meaning, takes the date of the change", () => {
  expect(
    dateEntries(
      [
        { ...sure, text: "Smaller" },
        { ...unsure, tag: said("Code").tag },
        twice,
      ],
      former,
      "4",
    ),
  ).toMatchObject([{ changed: "4" }, { changed: "4" }, { changed: "3" }]);
});

test("an entry read without its date takes back its own, once for two alike", () => {
  const undated = { ...sure, changed: "" };

  expect(dateEntries([undated, undated, undated], former, "4")).toMatchObject([
    { changed: "1" },
    { changed: "3" },
    { changed: "4" },
  ]);
});
