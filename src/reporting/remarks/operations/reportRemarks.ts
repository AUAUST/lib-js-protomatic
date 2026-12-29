import { resolve } from "node:path";

import { flatMap, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { print, quote } from "#foundation/printing";
import { createCommentStore, listOpen, marksOf } from "#records/comments";
import { createTagStore } from "#records/tags";
import { remarksIn } from "#reporting/remarks/utils/remarksIn.ts";
import { writeRemark } from "#reporting/remarks/utils/writeRemark.ts";
import { writeTags } from "#reporting/remarks/utils/writeTags.ts";

/**
 * Prints the remarks on Protomatic still open and the tags used, then
 * remembers them as printed, so that answering one leaves open what its
 * author changed since.
 */
export async function reportRemarks(folder: string): Promise<void> {
  const savedIn = remarksIn(folder);

  const store = createCommentStore(resolve(savedIn));

  const [file, answers, used] = await awaitAll([
    store.read(),
    store.readAnswers(),
    createTagStore(resolve(savedIn)).list(),
  ]);

  const tags = writeTags(used);

  const open = listOpen(file, answers);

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
        ...flatMap(open, (remark) => writeRemark(remark, file, answers)),
        "",
        "Once forwarded, answer them as done, leaving out any that is not:",
        `pnpm protomatic answer ${join(words, " ")} --state done`,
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
