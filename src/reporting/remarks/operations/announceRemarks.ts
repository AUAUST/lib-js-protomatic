import { resolve } from "node:path";

import { awaitAll } from "@auaust/toolkit/async";

import { print, quote } from "#foundation/printing";
import { createCommentStore, listOpen } from "#records/comments";
import { remarksIn } from "#reporting/remarks/utils/remarksIn.ts";

/**
 * Tells in one line how many remarks on Protomatic are open, nothing when none.
 */
export async function announceRemarks(folder: string): Promise<void> {
  const store = createCommentStore(resolve(remarksIn(folder)));

  const [file, handled] = await awaitAll([store.read(), store.readHandled()]);

  const { length } = listOpen(file, handled);

  if (length > 0) {
    await print(
      `\nApart from the design, ${length === 1 ? "1 remark on Protomatic itself is" : `${length} remarks on Protomatic itself are`} open: \`pnpm protomatic remarks ${quote(folder)}\` prints ${length === 1 ? "it" : "them"}.\n`,
    );
  }
}
