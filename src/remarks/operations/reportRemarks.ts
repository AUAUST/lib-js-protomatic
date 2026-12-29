import { resolve } from "node:path";

import { flatMap, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore, listOpen, marksOf } from "#comments";
import { print, quote } from "#printing";
import { remarksIn } from "#remarks/utils/remarksIn.ts";
import { writeRemark } from "#remarks/utils/writeRemark.ts";
import { writeTags } from "#remarks/utils/writeTags.ts";
import { createTagStore } from "#tags";

/**
 * Prints the remarks on Protomatic still open and the tags used, then remembers
 * them as printed, so that marking one as handled leaves open what its
 * author changed since.
 */
export async function reportRemarks(folder: string): Promise<void> {
  const savedIn = remarksIn(folder);

  const store = createCommentStore(resolve(savedIn));

  const [file, handled, used] = await awaitAll([
    store.read(),
    store.readHandled(),
    createTagStore(resolve(savedIn)).list(),
  ]);

  const tags = writeTags(used);

  const open = listOpen(file, handled);

  if (open.length === 0) {
    return void (await print(
      join(
        [`No remark on Protomatic is open in ${folder}.`, ...tags, ""],
        "\n",
      ),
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
        ...tags,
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
