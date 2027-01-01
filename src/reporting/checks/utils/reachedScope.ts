import type { SourceScope } from "#project/sources";

/**
 * The scope of `folder`, its server known.
 *
 * @throws {Error} When no Send has told its server yet.
 */
export function reachedScope(folder: string, scope: SourceScope | null) {
  if (!scope?.server) {
    throw new Error(`${folder} names no server: press Send in a page first`);
  }

  return { ...scope, server: scope.server };
}
