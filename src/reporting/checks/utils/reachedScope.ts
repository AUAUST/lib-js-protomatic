import type { SourceScope } from "#project/sources";

/**
 * The scope of `folder`, its server known.
 *
 * @throws {Error} When no Send has told its server yet, or it told no address.
 */
export function reachedScope(folder: string, scope: SourceScope | null) {
  if (!scope) {
    throw new Error(`${folder} names no server: press Send in a page first`);
  }

  if (scope.server === null) {
    throw new Error(
      `The server of the last Send in ${folder} told no address of its own, as one run inside another: it cannot be reached`,
    );
  }

  return { ...scope, server: scope.server };
}
