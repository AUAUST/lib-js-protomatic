import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { runIn } from "#tests/helpers/runIn.ts";

/**
 * What an agent runs and reads for the project whose comments are in the
 * folder `getFolder` tells.
 */
export function createCommands(getFolder: () => string) {
  const protomatic = runIn();

  async function readSaved(name: string) {
    return JSON.parse(await readFile(join(getFolder(), name), "utf-8"))
      .comments;
  }

  return {
    protomatic,
    readComments: () => readSaved("comments.json"),
    readRemarks: () => readSaved("tool/comments.json"),
    checkEdit: () => protomatic("check", getFolder()),
    answer: (
      ids: readonly string[],
      state = "done",
      note = "",
      ...options: readonly string[]
    ) => {
      return protomatic(
        "answer",
        getFolder(),
        ...ids,
        `--state=${state}`,
        `--note=${note}`,
        ...options,
      );
    },
    waitForSend: (signal?: AbortSignal) => {
      return runIn(undefined, { signal })("wait", getFolder());
    },
    printOpen: (folder = getFolder()) => protomatic("comments", folder),
  };
}
