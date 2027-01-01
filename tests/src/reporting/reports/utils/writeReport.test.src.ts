import { expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { readCommentEntry } from "#reporting/reports/utils/readCommentEntry.ts";
import { writeExchange } from "#reporting/reports/utils/writeExchange.ts";
import { writeReport } from "#reporting/reports/utils/writeReport.ts";

test("rules written on one line are each told in full", () => {
  const saved = { id: "one", visit: "first" };

  const file = {
    sessions: [],
    visits: [],
    comments: [saved],
  };

  const rules = map(["color: red", "color: blue"], (text, index) => {
    return {
      file: "/shop/page.css",
      selector: `.rule-${index}`,
      key: `.rule-${index}`,
      conditions: [],
      declarations: [{ line: 1, text }],
      isCertain: true,
    };
  });

  const report = writeReport(
    [
      {
        ...readCommentEntry(saved, file, {}),
        source: {
          label: "p",
          box: {
            x: 0,
            y: 0,
            width: 1,
            height: 1,
          },
          style: null,
          rules: [],
          id: "",
          classes: [],
          attributes: {},
          texts: [],
          around: [],
          parent: null,
          unread: [],
        },
        markup: null,
        rules: {
          found: rules,
          missing: [],
        },
        parentRules: null,
        uses: null,
        storageLeftOut: [],
      },
    ],
    {
      opening: "",
      verdicts: [],
      pending: [],
      savedIn: "comments",
      from: "/shop",
      folders: [],
      scales: [],
      room: null,
    },
  );

  expect(report).toContain("page.css:1 .rule-0 { color: red }");
  expect(report).toContain(":1 .rule-1 { color: blue }");
});

test("a shortened exchange keeps the last entry of each side", () => {
  const exchange = [
    {
      speaker: "agent",
      state: "awaiting",
      note: "Which?",
      at: "1",
    },
    {
      speaker: "author",
      at: "2",
      reply: null,
    },
    {
      speaker: "agent",
      state: "awaiting",
      note: "Sure?",
      at: "3",
    },
    {
      speaker: "author",
      at: "4",
      reply: null,
    },
  ] as const;

  expect(writeExchange(exchange, "lines")).toEqual([
    "Agent, awaiting its author since 3: Sure?",
    "Author, 4: changed the comment",
  ]);

  expect(writeExchange(exchange, "full")).toHaveLength(4);
});
