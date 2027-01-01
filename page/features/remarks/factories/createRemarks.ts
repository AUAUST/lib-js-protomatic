import { filter, last as toolkitLast } from "@auaust/toolkit/array";

import { readRemark, type Remark } from "#notes";
import { createNoteClient } from "#page/authoring/client";
import { createCommentBook } from "#page/authoring/comments";
import {
  createId,
  readLeftOut,
  readMoment,
  readVisit,
} from "#page/authoring/visits";
import { createRemarkText } from "#page/features/remarks/adapters/createRemarkText.ts";
import { leaveOutPrivate } from "#page/reading/privacy";
import type { BarAction, BarStatus } from "#page/features/bar";
import type { Remarks } from "#page/features/remarks/apis";
import type { RemarksOptions } from "#page/features/remarks/types";
import type { LayerHost } from "#page/reading/host";

export function createRemarks(
  host: LayerHost,
  { bar, writing, address, readLayer, makeRoom }: RemarksOptions,
): Remarks {
  const book = createCommentBook(
    createNoteClient(address, readRemark),
    readRemark,
    address,
    { onChange: refresh },
  );

  const text = createRemarkText(open);

  const writer = writing.createWriter<Remark>({
    book,
    key: "protomatic:open-remark",
    read: readRemark,
    attachments: [text],
    titleOf: () => "On Protomatic",
    labelOf: () => "Remark on Protomatic",
    refusal: "Not saved, kept in this page: the server did not take this remark on Protomatic.",
    elementOf: () => null,
    isHere: () => true,
  });

  function open(id: string): void {
    makeRoom();
    writer.open(id);
    refresh();
  }

  function start(): void {
    const layer = { build: host.build, ...readLayer() };

    const { visit: described, session } = readVisit();

    const visit = leaveOutPrivate(described);

    const now = new Date().toISOString();

    const id = createId();

    makeRoom();

    writer.start({
      visit,
      session,
      comment: {
        id,
        visit: visit.id,
        page: location.pathname,
        text: "",
        layer,
        draft: true,
        written: now,
        changed: now,
        replies: [],
        judgement: null,
        ...readMoment(),
        leftOut: readLeftOut(described),
      },
    });

    writer.open(id);

    refresh();
  }

  function readUnsaved(): { text: string; last: Remark } | null {
    const unsaved = book.unsaved();

    const last = toolkitLast(unsaved);

    return last && book.failure() !== null
      ? {
          text: `${unsaved.length === 1 ? "1 remark" : `${unsaved.length} remarks`} on Protomatic not saved`,
          last,
        }
      : null;
  }

  function readStatus(): BarStatus | null {
    const unsaved = readUnsaved();

    return unsaved && { text: unsaved.text, isAlert: true };
  }

  function listActions(): readonly BarAction[] {
    const unsaved = readUnsaved();

    return [
      ...(unsaved
        ? [
            {
              id: "unsaved",
              text: unsaved.text,
              run: () => void open(unsaved.last.id),
            },
          ]
        : []),
      {
        id: "remark",
        text: "On Protomatic",
        title: "Say what you think of Protomatic itself",
        run: start,
      },
    ];
  }

  function refresh(): void {
    text.offer(
      filter(book.all(), (remark) => {
        return remark.id !== writer.opened() && !book.isDone(remark);
      }),
    );

    writer.refresh();
    bar.refresh();
  }

  async function reread(): Promise<void> {
    try {
      await book.refresh();
    } catch (error) {
      console.error(error);
    }
  }

  function begin(): void {
    const id = writer.restore();

    if (id !== null) {
      open(id);
    }
  }

  bar.extend({ status: readStatus, actions: listActions });

  begin();
  void reread();

  return { refresh, reread: () => void reread() };
}
