import { every } from "@auaust/toolkit/array";

import { isBlank } from "#notes";
import { confidentTag } from "#notes/constants";
import { style } from "#page/authoring/entries/constants";
import { createComposition } from "#page/authoring/entries/factories/createComposition.ts";
import { createFold } from "#page/authoring/entries/factories/createFold.ts";
import { createLog } from "#page/authoring/entries/factories/createLog.ts";
import { createMeanings } from "#page/authoring/entries/factories/createMeanings.ts";
import { keepFocus } from "#page/authoring/entries/utils/keepFocus.ts";
import { listLog } from "#page/authoring/entries/utils/listLog.ts";
import { summarizeEntries } from "#page/authoring/entries/utils/summarizeEntries.ts";
import { build, buildButton } from "#page/interface/dom";
import { isHandheld } from "#page/interface/placing";
import type { Attachment } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";
import type { EntriesOptions } from "#page/authoring/entries/types";
import type { LayerHost } from "#page/reading/host";

function isSilent({ entries, replies }: PageComment): boolean {
  return every(entries, isBlank) && replies.length === 0;
}

/**
 * Lets the author write one entry at a time under a log of what was said, which
 * gives back the one to change. Once answered, it is a reply.
 */
export function createEntries(
  host: LayerHost,
  { readExchange, listTags, ...kept }: EntriesOptions,
): readonly Attachment[] {
  const name = build("span");

  const area = build("textarea", { name: "entry", rows: 1 });

  const remove = buildButton("Remove", clearAway);

  const meanings = createMeanings(host, listTags, tell, () => {
    return void area.focus();
  });

  const composition = createComposition(area, meanings, kept);

  const log = createLog((at) => {
    composition.load(at);
    takeUp();
  });

  const another = buildButton(
    "Add another",
    () => {
      composition.clear();
      takeUp();
    },
    { title: "Saves this one and begins the next" },
  );

  keepFocus(another);

  const fold = createFold(() => field, area, meanings, log);

  const field: HTMLElement = build(
    "div",
    { className: "composer" },
    build("div", { className: "said" }, name, fold.element, remove),
    area,
    meanings.element,
  );

  function isEmpty(): boolean {
    return isBlank({ tag: meanings.tag(), text: area.value });
  }

  function draw(): void {
    const comment = composition.comment();

    const { at, isOwn } = composition.composing();

    const answered = composition.answered();

    if (comment) {
      log.show(listLog(comment, at, answered, readExchange));
    }

    remove.hidden = at === null;
    another.hidden = isEmpty();

    if (composition.isReplying()) {
      name.textContent = "Reply";
    } else {
      name.textContent = isOwn ? "Change" : "Comment";
    }

    area.ariaLabel = name.textContent;
    fold.refresh();
  }

  function dispatch(type: "input" | "change"): void {
    field.dispatchEvent(new Event(type, { bubbles: true }));
  }

  function takeUp(): void {
    draw();
    area.focus({ preventScroll: true });
    dispatch("change");
  }

  /**
   * Has the change kept, unless there is nothing to keep nor to take out.
   */
  function tell(): void {
    if (!isEmpty() || composition.composing().at) {
      dispatch("input");
    }

    remove.hidden = composition.composing().at === null;
    another.hidden = isEmpty();
    fold.refresh();
    dispatch("change");
  }

  function clearAway(): void {
    area.value = "";
    meanings.show(confidentTag);
    tell();
    composition.clear();
    takeUp();
  }

  for (const element of [area, meanings.element]) {
    element.addEventListener("input", (event) => {
      event.stopPropagation();

      if (event.target === area) {
        tell();
      }
    });
  }

  function submitName(): string {
    if (isEmpty()) {
      return "Close";
    }

    return composition.isReplying() ? "Reply" : "Save";
  }

  return [
    {
      element: log.element,
      isTelling: true,
      style: "",
      fill: () => {},
      read: () => {
        return {};
      },
      isBlank: () => true,
      summarize: () => "",
    },
    {
      element: field,
      isKeptInReach: true,
      style,
      fill(comment, composing) {
        composition.fill(comment, composing);

        if (composing !== undefined) {
          fold.reset(isHandheld() && composing === null && !isSilent(comment));
        }

        draw();
      },
      read: composition.read,
      composing: composition.composing,
      submitName,
      aside: another,
      isBlank: isSilent,
      summarize: ({ entries }) => summarizeEntries(entries),
    },
  ];
}
