import { map } from "@auaust/toolkit/array";

import { choiceNames } from "#notes/constants";
import { build, buildButton } from "#page/interface/dom";
import type { Judgement } from "#notes";
import type { Attachment } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

const style = `
.editor .judgement {
  display: flex;
  gap: 6px;
  padding-top: 8px;
}
.editor .judgement [aria-pressed="true"] {
  outline: 2px solid currentColor;
}
`;

/**
 * Lets the author keep or drop what an agent did, the book telling what there is
 * to judge; the choice made is given again to take it back.
 */
export function createJudgement(
  { judging }: Pick<CommentBook<PageComment>, "judging">,
  onGive: (id: string, judgement: Judgement) => void,
): Attachment {
  let shown: PageComment | null = null;

  const buttons = map(["keep", "drop"] as const, (choice) => {
    const button = buildButton(choiceNames[choice], () => {
      if (!shown) {
        return;
      }

      const { changed, judgement } = shown;

      onGive(shown.id, {
        choice: judging(shown) === choice ? null : choice,
        on: judgement?.changed === changed ? judgement.on : changed,
        changed: "",
      });
    });

    return { choice, button };
  });

  const element = build(
    "div",
    {
      className: "judgement",
      hidden: true,
      role: "group",
    },
    ...map(buttons, ({ button }) => button),
  );

  element.ariaLabel = "What was done";

  return {
    element,
    isKeptInReach: true,
    style,
    fill(comment) {
      const standing = judging(comment);

      shown = comment;
      element.hidden = standing === null;

      for (const { choice, button } of buttons) {
        button.ariaPressed = String(standing === choice);
        button.title = standing === choice ? "Takes it back" : "";
      }
    },
    read: () => {
      return {};
    },
    isBlank: () => true,
    summarize: () => "",
  };
}
