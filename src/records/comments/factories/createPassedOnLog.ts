import { map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import { createJsonFolder } from "#foundation/files";
import type { Answers } from "#exchange";
import type { SavedNote } from "#notes";
import type { PassedOnLog } from "#records/comments/apis";
import type { PassedOn } from "#records/comments/types";

const passedOnFile = "passed-on.json";

export function createPassedOnLog(folder: string): PassedOnLog {
  const files = createJsonFolder(folder);

  function read(): Promise<PassedOn | null> {
    return files.read(passedOnFile);
  }

  async function add(
    comments: readonly SavedNote[],
    answers: Answers,
  ): Promise<void> {
    const kept = await read();

    const added = map(comments, ({ id, changed = "" }) => {
      return [id, { at: answers[id]?.at ?? null, changed }] as const;
    });

    await files.write(passedOnFile, {
      comments: { ...kept?.comments, ...fromEntries(added) },
    });
  }

  return { read, add };
}
