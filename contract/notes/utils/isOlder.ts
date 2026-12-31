interface Version {
  changed?: string;
  draft?: unknown;
}

/**
 * Whether one version of a comment came before another. Closing a comment finishes
 * it without dating it anew, so a draft comes before the finished one of its date.
 */
export function isOlder(one: Version, other: Version): boolean {
  const { changed = "" } = one;

  const { changed: otherChanged = "" } = other;

  return changed === otherChanged
    ? one.draft === true && other.draft === false
    : changed < otherChanged;
}
