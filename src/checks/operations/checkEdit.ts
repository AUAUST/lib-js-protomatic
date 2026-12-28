import { resolve } from "node:path";

import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { find } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { askServer } from "#calls";
import { writeCheck } from "#checks/utils/writeCheck.ts";
import { createCommentStore, type SavedComment } from "#comments";
import { print, shortenPath } from "#reports";
import type { EditCheck } from "#checks/types";

const patience = 15_000;

function isEditCheck(value: unknown): value is EditCheck {
  return isPlainObject(value) && isArray(value.errors) && isArray(value.edited);
}

function nameOf(comments: readonly SavedComment[], id: string): string {
  const comment = find(comments, (saved) => saved.id === id);

  const element = comment && "element" in comment ? comment.element : null;

  return isPlainObject(element) && isString(element.name) ? element.name : id;
}

/**
 * Prints what the edits made since the last report did, the process ending as
 * failed when they left an error.
 *
 * @throws {Error} When the server the comments came from does not answer.
 */
export async function checkEdit(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [
    { comments },
    scope,
  ] = await awaitAll([store.read(), store.readScope()]);

  if (!scope?.server) {
    throw new Error(`${folder} names no server: press Send in a page first`);
  }

  const check = await askServer(scope.server, "check", {
    method: "GET",
    patience,
  });

  if (!isEditCheck(check)) {
    throw new Error(`${scope.server} answered no check`);
  }

  const text = writeCheck(check, {
    nameOf: (id) => nameOf(comments, id),
    pathOf: (file) => shortenPath(file, process.cwd(), scope.folders).path,
  });

  await print(text);

  if (check.errors.length > 0) {
    process.exitCode = 1;
  }
}
