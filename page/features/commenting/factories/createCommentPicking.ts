import { filter } from "@auaust/toolkit/array";

import { isAwaiting } from "#page/authoring/comments";
import { addEntry } from "#page/authoring/entries";
import { readVariantOn } from "#page/authoring/visits";
import { createElementMenu } from "#page/features/commenting/factories/createElementMenu.ts";
import { createTextMenu } from "#page/features/commenting/factories/createTextMenu.ts";
import { findLeft } from "#page/features/commenting/utils/findLeft.ts";
import { listOfferedTags } from "#page/features/commenting/utils/listOfferedTags.ts";
import { createPicker } from "#page/interface/picker";
import { isHandheld } from "#page/interface/placing";
import type { PageComment } from "#page/authoring/client";
import type { CommentPicking } from "#page/features/commenting/apis";
import type { CommentPickingOptions } from "#page/features/commenting/types";
import type { LayerHost } from "#page/reading/host";

function readEntries(
  writer: CommentPickingOptions["writer"],
  id: string,
): PageComment["entries"] {
  return writer.submission(id)?.comment.entries ?? [];
}

function findOn(
  element: Element,
  tracker: CommentPickingOptions["tracker"],
  book: CommentPickingOptions["book"],
  writer: CommentPickingOptions["writer"],
): PageComment | null {
  const left = filter(tracker.commentsOn(element), ({ id }) => {
    return writer.submission(id) !== null;
  });

  return findLeft(left, readVariantOn(element), book);
}

export function createCommentPicking(
  host: LayerHost,
  {
    book,
    writer,
    tracker,
    opening,
    draft,
    pages,
    elementOf,
    onStart,
    onSelect,
    onChange,
  }: CommentPickingOptions,
): CommentPicking {
  let isPicking = false;

  /**
   * What is placed on the element picked, empty when what to say of it
   * is chosen after.
   */
  let text = "";

  let nextText = "";

  let isFollowing = false;

  const listTags = () => listOfferedTags(book);
  const entriesOf = (id: string) => readEntries(writer, id);

  const picker = createPicker(host, {
    onSelect,
    onToggle(picking) {
      isPicking = picking;

      if (picking) {
        text = nextText;
        nextText = "";
        onStart();
        menu.close();
        textMenu.close();
      }

      onChange();

      if (!isFollowing) {
        pages.tell(picking ? { type: "pick", text } : { type: "stop" });
      }
    },
    onPick(element, at) {
      const existing = findOn(element, tracker, book, writer);

      if (existing && isAwaiting(book.answerTo(existing))) {
        opening.reply(existing.id, text);
        tellPlaced();

        return;
      }

      const id = existing?.id ?? opening.start(element);

      if (isHandheld()) {
        opening.openNew(id, text);
        textMenu.confirm(element);
        tellPlaced();
      } else {
        (text === "" ? menu : textMenu).open(id, element, at);
      }
    },
  });

  const menu = createElementMenu(host, {
    elementOf,
    entriesOf,
    listTags,
    onReact: (id, entries) => void writer.write(id, { entries }),
    onOpen: writer.open,
    onClose: writer.drop,
  });

  const textMenu = createTextMenu(host, {
    elementOf,
    entriesOf,
    listTags,
    text: () => text,
    onChoose(id, tag) {
      const comment = writer.submission(id)?.comment;

      if (comment) {
        writer.write(id, addEntry(comment, tag, text).change);

        tellPlaced();
      }

      writer.drop();

      return comment !== undefined;
    },
  });

  function tellPlaced(): void {
    if (text === "") {
      return;
    }

    draft.forget(text);
    pages.tell({ type: "place", text });
  }

  function startWith(given: string): void {
    nextText = given;
    picker.start(given);
  }

  /**
   * Does what the author began or left in another page, not told back.
   */
  function follow(run: () => void): void {
    isFollowing = true;
    run();
    isFollowing = false;
  }

  function leave(): void {
    if (isPicking) {
      picker.stop();
    }

    menu.close();
    textMenu.close();
  }

  return {
    ...picker,
    start: () => void startWith(draft.text()),
    isPicking: () => isPicking,
    picked: () => {
      return isPicking ? text : null;
    },
    followStart(given) {
      if (!isPicking) {
        follow(() => void startWith(given));
      }
    },
    followStop() {
      if (isPicking) {
        follow(picker.stop);
      }
    },
    forgetText: draft.forget,
    refresh() {
      menu.refresh();
      textMenu.refresh();
    },
    leave,
  };
}
