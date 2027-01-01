import type { ViteDevServer } from "vite";

import { isPlainObject, isString } from "@auaust/toolkit";
import { find, some } from "@auaust/toolkit/array";

import { findBuildErrors } from "#reporting/checks/operations/findBuildErrors.ts";
import { readText } from "#reporting/checks/operations/readText.ts";
import { describeFailure } from "#reporting/checks/utils/describeFailure.ts";
import type { EditedFile, EditError } from "#reporting/checks/types";

/**
 * The errors of the files `edited`, with `sent`, the one the server told its
 * pages last, `null` when it told none.
 */
export async function findErrors(
  server: ViteDevServer,
  edited: readonly EditedFile[],
  served: ReadonlyMap<string, string>,
  sent: unknown,
): Promise<readonly EditError[]> {
  const built = await findBuildErrors(server, edited, served, readText);

  if (sent === null) {
    return built;
  }

  const file = isPlainObject(sent) && isString(sent.id) ? sent.id : null;

  const told = describeFailure(
    sent,
    file,
    find(edited, (edit) => edit.file === file),
    file === null ? "" : await readText(file),
  );

  return some(built, ({ message }) => message === told.message)
    ? built
    : [...built, told];
}
