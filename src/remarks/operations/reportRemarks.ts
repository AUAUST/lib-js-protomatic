import { resolve } from "node:path";

import { flatMap, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore, listOpen, marksOf } from "#comments";
import { remarksIn } from "#remarks/utils/remarksIn.ts";
import { writeRemark } from "#remarks/utils/writeRemark.ts";
import { print, quote } from "#reports";

/**
 * Prints the remarks on Protomatic still open, then remembers them as printed,
 * so that marking one as handled leaves open what its author changed since.
 */
export async function reportRemarks(folder: string): Promise<void> {
  const savedIn = remarksIn(folder);

  const store = createCommentStore(resolve(savedIn));

  const [file, handled] = await awaitAll([store.read(), store.readHandled()]);

  const open = listOpen(file, handled);

  if (open.length === 0) {
    return void (await print(
      `No remark on Protomatic is open in ${folder}.\n`,
    ));
  }

  const words = map([savedIn, ...map(open, ({ id }) => id)], quote);

  await print(
    join(
      [
        `Remarks on Protomatic itself, for whoever maintains it: ${open.length} open. They ask nothing of the design.`,
        ...flatMap(open, (remark) => writeRemark(remark, file)),
        "",
        "Once forwarded, mark them as handled, leaving out any that is not:",
        `pnpm protomatic handle ${join(words, " ")}`,
        "",
      ],
      "\n",
    ),
  );

  await store.saveReported({
    at: new Date().toISOString(),
    comments: marksOf(file.comments),
  });
}
