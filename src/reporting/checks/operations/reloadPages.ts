import { resolve } from "node:path";

import { isNumber, isPlainObject } from "@auaust/toolkit";

import { routes } from "#exchange/constants";
import { askServer } from "#foundation/calls";
import { print } from "#foundation/printing";
import { createCommentStore } from "#records/comments";
import { reachedScope } from "#reporting/checks/utils/reachedScope.ts";
import type { Reloading } from "#reporting/checks/types";

const patience = 15_000;

function isReloading(value: unknown): value is Reloading {
  return (
    isPlainObject(value) && isNumber(value.asked) && isNumber(value.reloaded)
  );
}

function describe({ asked, reloaded }: Reloading): string {
  if (asked === 0) {
    return "No page to reload: none is open on the server";
  }

  return reloaded === asked
    ? `Reloaded: ${asked} open, what is being written in the layer kept`
    : `Reloaded: ${reloaded} of ${asked} open, the others not back in time`;
}

/**
 * Reloads every page open on the server the comments came from, the process
 * ending as failed when one is not back in time.
 *
 * @throws {Error} When that server does not answer.
 */
export async function reloadPages(folder: string): Promise<void> {
  const { server } = reachedScope(
    folder,
    await createCommentStore(resolve(folder)).readScope(),
  );

  const reloading = await askServer(server, routes.reloadPages, { patience });

  if (!isReloading(reloading)) {
    throw new Error(`${server} told nothing of its pages`);
  }

  await print(`${describe(reloading)}\n`);

  if (reloading.reloaded < reloading.asked) {
    process.exitCode = 1;
  }
}
