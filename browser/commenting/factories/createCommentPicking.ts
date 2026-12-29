import { listDefaultTags, tagsOf } from "../../../contract/notes/index.ts";
import type { LayerHost } from "../../host/index.ts";
import { createPicker } from "../../picker/index.ts";
import type {
  CommentPicking,
  CommentPickingOptions,
} from "../apis/CommentPicking.ts";
import { createElementMenu } from "./createElementMenu.ts";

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
      const existing = tracker.commentsOn(element).find((comment) => {
        return (
          !book.isHandled(comment) && writer.submission(comment.id) !== null
        );
      });

      menu.open(existing?.id ?? opening.start(element), element, at);
    },
  });

  const menu = createElementMenu(host, {
    elementOf,
    reactionsOf: (id) => writer.submission(id)?.comment.reactions ?? [],
    listTags: () => [
      ...listDefaultTags(),
      ...book.tags(),
      ...book.all().flatMap(tagsOf),
    ],
    onReact: (id, reactions) => writer.write(id, { reactions }),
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
