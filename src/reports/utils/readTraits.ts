import { namesIn, type ElementNames, type ElementTraits } from "#sources";
import type { CommentEntry } from "#reports/types";

/**
 * What code may write of a commented element. One saved without the names of
 * those around it has them read from its selector and what else it tells.
 */
export function readTraits(
  { source, tag, text, path, customElement }: CommentEntry,
  loaded: readonly string[] | null,
): ElementTraits {
  const [own, ...holders] = namesIn(path);

  const around: readonly ElementNames[] = (
    source?.around ?? [
      ...namesIn(source?.parent?.label ?? ""),
      ...holders,
      ...namesIn(customElement ?? ""),
    ]
  );

  return {
    tag,
    id: source?.id ?? own?.id ?? "",
    classes: source?.classes ?? own?.classes ?? [],
    attributes: source?.attributes ?? own?.attributes ?? {},
    texts: source?.texts ?? [text.replace(/…$/u, "")],
    around,
    loaded,
  };
}
