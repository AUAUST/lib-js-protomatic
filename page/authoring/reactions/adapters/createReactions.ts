import { filter, join, map } from "@auaust/toolkit/array";

import { writeReactionName } from "#page/authoring/reactions/utils/writeReactionName.ts";
import { build, buildButton } from "#page/interface/dom";
import type { Attachment } from "#page/authoring/attachments";
import type { Reaction } from "#page/authoring/client";

const style = `
.reactions .good,
.reactions .bad {
  display: flex;
  gap: 4px;
  align-items: end;
}
.reactions label {
  flex: 1;
}
.reactions .good label {
  color: light-dark(#1c6b2c, #8fe0a0);
}
.reactions .bad label {
  color: light-dark(#b83505, #ff9d78);
}
.reactions .good textarea,
.reactions .bad textarea {
  color: light-dark(#222, #eee);
}
`;

interface Written {
  reaction: Reaction;
  box: HTMLElement;
  area: HTMLTextAreaElement;
}

function summarizeOne(reaction: Reaction): string {
  const name = writeReactionName(reaction);

  return reaction.text === "" ? name : `${name}: ${reaction.text}`;
}

/**
 * What its author says of each reaction, chosen elsewhere, the field of one
 * being named as it is.
 */
export function createReactions(): Attachment {
  const element = build("div", { className: "reactions" });

  let shown: readonly Written[] = [];

  function remove({ reaction, box }: Written): void {
    shown = filter(shown, (other) => other.reaction !== reaction);
    box.remove();
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function draw(reaction: Reaction): Written {
    const name = writeReactionName(reaction);

    const area = build("textarea", {
      name,
      rows: 1,
      value: reaction.text,
    });

    const box = build(
      "div",
      { className: reaction.verdict },
      build("label", {}, name, area),
    );

    const written = {
      reaction,
      box,
      area,
    };

    box.append(
      buildButton(
        "×",
        () => {
          return void remove(written);
        },
        { ariaLabel: `Remove ${name}` },
      ),
    );

    return written;
  }

  return {
    element,
    style,
    fill({ reactions }, field) {
      shown = map(reactions, draw);

      for (const { reaction, box } of shown) {
        box.hidden = field !== null && field !== writeReactionName(reaction);
      }

      element.replaceChildren(...map(shown, ({ box }) => box));
    },
    read: () => {
      return {
        reactions: map(shown, ({ reaction, area }) => {
          return { ...reaction, text: area.value };
        }),
      };
    },
    isBlank: ({ reactions }) => reactions.length === 0,
    summarize: ({ reactions }) => join(map(reactions, summarizeOne), ", "),
  };
}
