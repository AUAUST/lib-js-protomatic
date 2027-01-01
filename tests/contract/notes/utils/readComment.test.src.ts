import { expect, test } from "vitest";

import { readComment, readRemark } from "#notes";
import { said } from "#tests/helpers/said.ts";

const saved = {
  id: "a",
  visit: "visit",
  written: "1",
  changed: "3",
};

test("a comment of the former form holds each of its words as entries, dated as it was written", () => {
  const former = {
    ...saved,
    confident: "Surely",
    unsure: "Maybe",
    remember: "One day",
    code: "In the data",
    kinds: [
      {
        name: "Question",
        text: "A title?",
      },
    ],
    reactions: [
      {
        verdict: "bad",
        subject: "Spacing",
        point: "Too close",
        text: "To the price",
      },
      {
        verdict: "good",
        subject: null,
        point: null,
      },
    ],
    replies: [
      {
        text: "Not yet",
        changed: "3",
      },
    ],
  };

  const { entries, replies } = readComment(former);

  expect(entries).toEqual([
    { ...said("Confident", "Surely"), changed: "1" },
    { ...said("Unsure", "Maybe"), changed: "1" },
    { ...said("Later", "One day"), changed: "1" },
    { ...said("Code", "In the data"), changed: "1" },
    { ...said("Question", "A title?"), changed: "1" },
    { ...said("Bad · Spacing · Too close", "To the price"), changed: "1" },
    { ...said("Good"), changed: "1" },
  ]);

  expect(replies).toEqual([{ ...said("Confident", "Not yet"), changed: "3" }]);
});

test("a comment holding entries reads as it was written, a reply without words included", () => {
  const written = {
    entries: [
      { ...said("Unsure", "Bluer"), changed: "1" },
      { ...said("Unsure", "Larger"), changed: "2" },
      { ...said("Bad · Spacing · Too close · Top"), changed: "2" },
    ],
    replies: [{ ...said("Good"), changed: "3" }],
  };

  expect(readComment({ ...saved, ...written })).toMatchObject(written);
});

test("a reply to a remark means nothing more than its words", () => {
  const replies = [{ text: "Still there", changed: "3" }];

  expect(readRemark({ ...saved, replies }).replies).toEqual([
    {
      tag: [],
      text: "Still there",
      changed: "3",
    },
  ]);
});
