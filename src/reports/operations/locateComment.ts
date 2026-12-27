import type { CommentEntry, LocatedComment } from "#reports/types";
import type { SourceFinder } from "#sources";

export async function locateComment(
  comment: CommentEntry,
  finder: SourceFinder | null,
): Promise<LocatedComment> {
  const { address, source, tag, text } = comment;

  if (!finder || !URL.canParse(address)) {
    return {
      ...comment,
      markup: null,
      rules: null,
      parentRules: null,
    };
  }

  const [markup, rules, parentRules] = await Promise.all([
    finder.findMarkup(
      {
        tag,
        id: source?.id ?? "",
        classes: source?.classes ?? [],
        texts: source?.texts ?? [text.replace(/…$/u, "")],
      },
      address,
    ),
    source && finder.findRules(source.rules, address),
    source?.parent ? finder.findRules(source.parent.rules, address) : null,
  ]);

  return {
    ...comment,
    markup,
    rules,
    parentRules,
  };
}
