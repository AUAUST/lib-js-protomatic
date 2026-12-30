import { includes } from "@auaust/toolkit/string";

/**
 * Whether a path is of the project itself, not of what it installs.
 */
export function isOwn(path: string): boolean {
  return !includes(path, "/node_modules/");
}
