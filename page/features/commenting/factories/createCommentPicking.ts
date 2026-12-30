import { isString } from "@auaust/toolkit";
import { find, flatMap } from "@auaust/toolkit/array";

import { listDefaultTags, tagsOf, type Tag } from "#notes";
import { readVariantOn } from "#page/authoring/visits";
import { createElementMenu } from "#page/features/commenting/factories/createElementMenu.ts";
import { createTextMenu } from "#page/features/commenting/factories/createTextMenu.ts";
import { addReaction } from "#page/features/commenting/utils/addReaction.ts";
import { addText } from "#page/features/commenting/utils/addText.ts";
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
    elementOf,
    onStart,
    onChange,
  }: CommentPickingOptions,
): CommentPicking {
  let isPicking = false;

  let isTextHeld = false;

  function listTags(): readonly Tag[] {
    return [
      ...listDefaultTags(),
      ...book.tags(),
      ...flatMap(book.all(), tagsOf),
    ];
  }

  function reactionsOf(id: string): readonly Reaction[] {
    return writer.submission(id)?.comment.reactions ?? [];
  }

  const picker = createPicker(host, {
    onToggle(picking) {
      isPicking = picking;

      if (picking) {
        isTextHeld = false;
        onStart();
        menu.close();
        textMenu.close();
      }

      onChange();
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

      (isTextHeld ? textMenu : menu).open(id, element, at);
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
    text: draft.text,
    onChoose(id, place) {
      const comment = writer.submission(id)?.comment;

      const text = draft.text();

      if (comment) {
        writer.write(
          id,
          isString(place)
            ? addText(comment, place, text)
            : addReaction(comment, place, text),
        );

        draft.clear();
      }

      writer.drop();

      return comment !== undefined;
    },
  });

  function start(): void {
    const text = draft.text();

    picker.start(text);
    isTextHeld = text !== "";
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
    start,
    isPicking: () => isPicking,
    refresh() {
      menu.refresh();
      textMenu.refresh();
    },
    leave,
  };
}
