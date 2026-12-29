import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, onTestFinished, test } from "vitest";

import { captureProgram, checkProgram } from "@auaust/extendo/testing";

import { protomatic } from "#bin/protomatic";

test("every command is declared soundly", async () => {
  await checkProgram(protomatic);
});

test("commands chain with --next", async () => {
  const folder = await mkdtemp(join(tmpdir(), "protomatic-chain-"));

  onTestFinished(() => rm(folder, { recursive: true }));

  await writeFile(
    join(folder, "comments.json"),
    JSON.stringify({
      sessions: [],
      visits: [],
      comments: [{ id: "first" }, { id: "second" }],
    }),
  );

  const { failure } = await captureProgram(protomatic, [
    "answer",
    folder,
    "first",
    "--state",
    "done",
    "--next",
    "answer",
    folder,
    "second",
    "--state",
    "awaiting",
    "--note",
    "Which one?",
  ]);

  expect(failure).toBeUndefined();

  expect(
    JSON.parse(await readFile(join(folder, "answers.json"), "utf-8")),
  ).toMatchObject({
    comments: {
      first: { state: "done", note: "" },
      second: { state: "awaiting", note: "Which one?" },
    },
  });
});

test("a comment an earlier version marked as handled reads as done, and no unknown state is taken", async () => {
  const folder = await mkdtemp(join(tmpdir(), "protomatic-former-"));

  onTestFinished(() => rm(folder, { recursive: true }));

  await writeFile(
    join(folder, "comments.json"),
    JSON.stringify({
      sessions: [],
      visits: [],
      comments: [{ id: "first", changed: "then" }],
    }),
  );

  await writeFile(
    join(folder, "handled.json"),
    JSON.stringify({
      comments: { first: "then" },
    }),
  );

  const { output } = await captureProgram(protomatic, ["comments", folder]);

  expect(output).toContain("all 1 saved are done");

  const { failure } = await captureProgram(protomatic, [
    "answer",
    folder,
    "first",
    "--state",
    "finished",
  ]);

  expect(failure).toBeDefined();
});
