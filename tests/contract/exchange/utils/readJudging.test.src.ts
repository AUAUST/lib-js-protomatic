import { expect, test } from "vitest";

import { readExchange, readJudgement, readJudging } from "#exchange";

const done = {
  state: "done",
  note: "",
  at: "2",
  changed: "1",
  edit: "whole",
} as const;

const reply = { text: "Smaller", changed: "3" };

test("a reply leaves the choice offered, goes with it, and asks again once it is taken back", () => {
  const replied = {
    id: "a",
    changed: "3",
    replies: [reply],
  };

  const dropped = {
    ...replied,
    changed: "4",
    judgement: {
      choice: "drop",
      on: "3",
      changed: "4",
    },
  } as const;

  const takenBack = {
    ...replied,
    changed: "5",
    judgement: {
      choice: null,
      on: "3",
      changed: "5",
    },
  };

  const answers = { a: done };

  expect(readJudging(replied, answers)).toBe("adjusted");

  expect(readJudging(dropped, answers)).toBe("drop");

  expect(readJudging(takenBack, answers)).toBe("adjusted");

  expect(readExchange(dropped, answers).slice(1)).toMatchObject([
    {
      reply: { text: "Smaller" },
    },
    {
      choice: "drop",
    },
  ]);

  expect(readExchange(takenBack, answers).slice(1)).toMatchObject([
    {
      reply: { text: "Smaller" },
    },
  ]);
});

test("a choice stands until done answers it, words written once closed asking something new", () => {
  const kept = {
    id: "a",
    changed: "3",
    judgement: {
      choice: "keep",
      on: "1",
      changed: "3",
    },
  } as const;

  const written = { ...kept, changed: "6" };

  const taken = {
    a: {
      state: "taken",
      note: "",
      at: "4",
      changed: "3",
      earlier: [done],
    },
  } as const;

  const closed = {
    a: {
      ...done,
      changed: "3",
      earlier: [done],
    },
  };

  expect(readJudgement(written, taken)).toBe("keep");

  expect(readJudgement(kept, closed)).toBe("keep");

  expect(readJudging(kept, closed)).toBeNull();

  expect(readJudgement(written, closed)).toBeNull();

  const again = {
    a: {
      ...done,
      changed: "6",
      earlier: [done, closed.a],
    },
  };

  expect(readJudging(written, again)).toBe("due");

  expect(
    readJudging(written, {
      a: {
        state: "done",
        note: "",
        at: "2",
        changed: "6",
      },
    }),
  ).toBeNull();
});
