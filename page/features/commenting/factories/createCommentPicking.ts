import { find, flatMap } from "@auaust/toolkit/array";

import { listDefaultTags, tagsOf } from "#notes";
import { createElementMenu } from "#page/features/commenting/factories/createElementMenu.ts";
import { createPicker } from "#page/interface/picker";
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
    elementOf,
    onStart,
    onChange,
  }: CommentPickingOptions,
): CommentPicking {
  let isPicking = false;

  const picker = createPicker(host, {
    onToggle(picking) {
      isPicking = picking;

      if (picking) {
        onStart();
        menu.close();
      }

      onChange();
    },
    onPick(element, at) {
      const existing = find(tracker.commentsOn(element), (comment) => {
        return (
          !book.isHandled(comment) && writer.submission(comment.id) !== null
        );
      });

      menu.open(existing?.id ?? opening.start(element), element, at);
    },
  });

  const menu = createElementMenu(host, {
    elementOf,
    reactionsOf: (id) => {
      return writer.submission(id)?.comment.reactions ?? [];
    },
    listTags: () => {
      return [
        ...listDefaultTags(),
        ...book.tags(),
        ...flatMap(book.all(), tagsOf),
      ];
    },
    onReact: (id, reactions) => void writer.write(id, { reactions }),
    onOpen: writer.open,
    onClose: writer.drop,
  });

  function leave(): void {
    if (isPicking) {
      picker.stop();
    }

    menu.close();
  }

  return {
    ...picker,
    isPicking: () => isPicking,
    refresh: menu.refresh,
    leave,
  };
}
