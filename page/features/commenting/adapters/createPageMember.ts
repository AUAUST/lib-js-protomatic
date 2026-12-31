import { filter, map } from "@auaust/toolkit/array";

import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Writing } from "#page/authoring/writing";
import type { Bar } from "#page/features/bar";
import type { CommentPicking, Sending } from "#page/features/commenting/apis";
import type { PageMember } from "#page/features/sharing";
import type { LayerHost } from "#page/reading/host";

interface PageMemberOptions {
  bar: Bar;
  book: CommentBook<PageComment>;
  picking: CommentPicking;
  sending: Sending;
  writing: Writing;
  reread(): Promise<void>;
}

/**
 * A page whose layer is turned off still saves what it holds, but never picks.
 */
export function createPageMember(
  host: LayerHost,
  { bar, book, picking, sending, writing, reread }: PageMemberOptions,
): PageMember {
  let isOn = true;

  host.onTurn((on) => {
    isOn = on;
  });

  return {
    held: () => map(filter(book.unsaved(), book.isWaiting), ({ id }) => id),
    picked: picking.picked,
    pick(text) {
      if (isOn) {
        picking.followStart(text);
      }
    },
    stopPicking: picking.followStop,
    forgetText: picking.forgetText,
    closeBar: bar.close,
    release: writing.release,
    save: sending.save,
    reread,
    onHeld: bar.refresh,
  };
}
