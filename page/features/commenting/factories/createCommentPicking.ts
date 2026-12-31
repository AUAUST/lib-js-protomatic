import { isString } from "@auaust/toolkit";
import { find } from "@auaust/toolkit/array";

import { readVariantOn } from "#page/authoring/visits";
import { createElementMenu } from "#page/features/commenting/factories/createElementMenu.ts";
import { createTextMenu } from "#page/features/commenting/factories/createTextMenu.ts";
import { addReaction } from "#page/features/commenting/utils/addReaction.ts";
import { addText } from "#page/features/commenting/utils/addText.ts";
import { listOfferedTags } from "#page/features/commenting/utils/listOfferedTags.ts";
import { createPicker } from "#page/interface/picker";
import type { Reaction } from "#page/authoring/client";
import type { CommentPicking } from "#page/features/commenting/apis";
import type { CommentPickingOptions } from "#page/features/commenting/types";
import type { LayerHost } from "#page/reading/host";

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

  function reactionsOf(id: string): readonly Reaction[] {
    return writer.submission(id)?.comment.reactions ?? [];
  }

  const picker = createPicker(host, {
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
      const variant = readVariantOn(element);

      const existing = find(tracker.commentsOn(element), (comment) => {
        return (
          (variant === null || comment.variant === variant) &&
          book.isGrowing(comment) &&
          writer.submission(comment.id) !== null
        );
      });

      const id = existing?.id ?? opening.start(element);

      (text === "" ? menu : textMenu).open(id, element, at);
    },
  });

  const menu = createElementMenu(host, {
    elementOf,
    reactionsOf,
    listTags,
    onReact: (id, reactions) => void writer.write(id, { reactions }),
    onOpen: writer.open,
    onClose: writer.drop,
  });

  const textMenu = createTextMenu(host, {
    elementOf,
    reactionsOf,
    listTags,
    text: () => text,
    onChoose(id, place) {
      const comment = writer.submission(id)?.comment;

      if (comment) {
        writer.write(
          id,
          isString(place)
            ? addText(comment, place, text)
            : addReaction(comment, place, text),
        );

        forgetText(text);
        pages.tell({ type: "place", text });
      }

      writer.drop();

      return comment !== undefined;
    },
  });

  function forgetText(placed: string): void {
    if (draft.text() === placed) {
      draft.clear();
    }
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
    forgetText,
    refresh() {
      menu.refresh();
      textMenu.refresh();
    },
    leave,
  };
}
