import { choiceNames } from "#notes/constants";
import { build } from "#page/interface/dom";
import type { Attachment } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

function summarize({ verdict }: PageComment): string {
  return verdict ? choiceNames[verdict.choice] : "";
}

/**
 * Tells the verdict a comment holds, which the variants' switcher alone changes.
 */
export function createVerdict(): Attachment {
  const element = build("p", { hidden: true });

  return {
    element,
    style: "",
    fill(comment) {
      element.textContent = summarize(comment);
      element.hidden = comment.verdict === null;
    },
    read: () => {
      return {};
    },
    isBlank: ({ verdict }) => verdict === null,
    summarize,
  };
}
