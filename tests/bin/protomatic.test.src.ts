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
    "handle",
    folder,
    "first",
    "--next",
    "handle",
    folder,
    "second",
  ]);

  expect(failure).toBeUndefined();

  expect(
    JSON.parse(await readFile(join(folder, "handled.json"), "utf-8")),
  ).toEqual({
    comments: { first: "", second: "" },
  });
});
