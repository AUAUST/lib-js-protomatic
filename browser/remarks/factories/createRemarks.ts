import type { BarAction } from "../../bar/index.ts";
import { createNoteClient } from "../../client/index.ts";
import { createCommentBook } from "../../comments/index.ts";
import type { LayerHost } from "../../host/index.ts";
import { createId, readMoment, readVisit } from "../../visits/index.ts";
import { createRemarkText } from "../adapters/createRemarkText.ts";
import type { Remarks, RemarksOptions } from "../apis/Remarks.ts";
import type { Remark } from "../types/Remark.ts";
import { completeRemark } from "../utils/completeRemark.ts";

export function createRemarks(
  host: LayerHost,
  { bar, writing, address, readLayer, makeRoom }: RemarksOptions,
): Remarks {
  const book = createCommentBook(
    createNoteClient(address, completeRemark),
    address,
    refresh,
  );

  const text = createRemarkText(open);

  const writer = writing.createWriter<Remark>({
    book,
    key: "protomatic:open-remark",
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

    const { visit, session } = readVisit();

    const now = new Date().toISOString();

    makeRoom();

    writer.start({
      visit,
      session,
      comment: {
        id: createId(),
        visit: visit.id,
        page: location.pathname,
        text: "",
        layer,
        draft: true,
        written: now,
        changed: now,
        ...readMoment(),
      },
    });

    refresh();
  }

  function readStatus(): BarAction | null {
    const unsaved = book.unsaved();

    const last = unsaved.at(-1);

    return last && book.failure() !== null
      ? {
          id: "unsaved",
          text: `${unsaved.length === 1 ? "1 remark" : `${unsaved.length} remarks`} on Protomatic not saved`,
          run: () => open(last.id),
        }
      : null;
  }

  function refresh(): void {
    text.offer(
      book.all().filter((remark) => {
        return remark.id !== writer.opened() && !book.isHandled(remark);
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

  async function begin(): Promise<void> {
    await reread();

    const id = writer.toReopen();

    if (id !== null) {
      open(id);
    }
  }

  bar.extend({
    status: readStatus,
    actions: () => [
      {
        id: "remark",
        text: "On Protomatic",
        title: "Say what you think of Protomatic itself",
        isMain: true,
        isLasting: true,
        run: start,
      },
    ],
  });

  window.addEventListener("focus", () => void reread());
  void begin();

  return { refresh };
}
