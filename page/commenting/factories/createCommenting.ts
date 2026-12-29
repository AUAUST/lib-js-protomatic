import { readComment } from "#notes";
import { createCommentClient, nameOf, type PageComment } from "#page/client";
import { createCommentingBar } from "#page/commenting/factories/createCommentingBar.ts";
import { createCommentOpening } from "#page/commenting/factories/createCommentOpening.ts";
import { createCommentPicking } from "#page/commenting/factories/createCommentPicking.ts";
import { createCommentPlaces } from "#page/commenting/factories/createCommentPlaces.ts";
import { createPageKeeper } from "#page/commenting/factories/createPageKeeper.ts";
import { createSending } from "#page/commenting/factories/createSending.ts";
import { summarizeComment } from "#page/commenting/utils/summarizeComment.ts";
import { createCommentBook } from "#page/comments";
import { readName } from "#page/elements";
import { createCommentList } from "#page/list";
import { answerChecks } from "#page/measures";
import { createReactions } from "#page/reactions";
import { createTexts } from "#page/texts";
import { createTracker } from "#page/tracking";
import type { Bar } from "#page/bar";
import type { Commenting } from "#page/commenting/apis";
import type { LayerHost } from "#page/host";
import type { Writing } from "#page/writing";

interface CommentingOptions {
  bar: Bar;
  writing: Writing;
  /**
   * Where the server answers.
   */
  address: string;
}

export function createCommenting(
  host: LayerHost,
  { bar, writing, address }: CommentingOptions,
): Commenting {
  const tracker = createTracker();

  const client = createCommentClient(address);

  const book = createCommentBook(client, readComment, address, refresh);

  const keeper = createPageKeeper(client);

  const attachments = [createTexts(), createReactions()];

  const places = createCommentPlaces(host.root, {
    book,
    tracker,
    onOpen: (id) => void opening.open(id),
    onChange: refresh,
  });

  const { elementOf } = places;

  const writer = writing.createWriter<PageComment>({
    book,
    key: "protomatic:open",
    attachments,
    titleOf: nameOf,
    labelOf: (comment) => `Comment on ${nameOf(comment)}`,
    refusal: "Not saved, kept in this page: the server did not take it.",
    isHere: ({ page }) => page === location.pathname,
    elementOf,
    onWrite(id) {
      bar.forgetOutcome();
      keeper.keep(id);
    },
  });

  const opening = createCommentOpening({
    writer,
    tracker,
    client,
    keeper,
    places,
    onOpen: () => void list.toggle(false),
  });

  const picking = createCommentPicking(host, {
    book,
    writer,
    tracker,
    opening,
    elementOf,
    onStart() {
      writing.close();
      list.toggle(false);
      bar.forgetOutcome();
      void reread();
    },
    onChange: bar.refresh,
  });

  const list = createCommentList(host.root, {
    isAway: places.isAway,
    isHandled: book.isHandled,
    summarize: (comment) => summarizeComment(attachments, comment),
    anchor: bar.bounds,
    onOpen: opening.open,
  });

  const sending = createSending({
    book,
    writer,
    client,
    keeper,
    places,
    reread,
    onChange: bar.refresh,
  });

  function refresh(): void {
    places.refresh(writer.started()?.comment ?? null);
    list.show(book.all());
    picking.refresh();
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

  function readLayer(): ReturnType<Commenting["readLayer"]> {
    const selected = picking.selected();

    const opened = writer.submission(writer.opened() ?? "");

    return {
      isPicking: picking.isPicking(),
      selected: selected && readName(selected),
      commented: opened && nameOf(opened.comment),
      isListOpen: list.isOpen(),
      isServerUnreachable: book.failure() !== null,
    };
  }

  bar.extend(
    createCommentingBar({
      book,
      picking,
      places,
      list,
      sending,
      onPage() {
        writer.close();
        bar.forgetOutcome();
        opening.openPage();
      },
    }),
  );

  answerChecks({
    elementOf: tracker.elementOf,
    recordOf: places.recordOf,
    answer: client.answer,
  });

  window.addEventListener("focus", () => void reread());
  void reread().then(opening.reopen);

  return {
    refresh,
    readLayer,
    makeRoom() {
      picking.leave();
      list.toggle(false);
    },
  };
}
