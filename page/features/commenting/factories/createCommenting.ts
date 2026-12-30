import { readComment } from "#notes";
import {
  createCommentClient,
  nameOf,
  type PageComment,
} from "#page/authoring/client";
import { createCommentBook } from "#page/authoring/comments";
import { createReactions } from "#page/authoring/reactions";
import { createTexts } from "#page/authoring/texts";
import { createTracker } from "#page/authoring/tracking";
import { createVerdict } from "#page/authoring/verdicts";
import { createCommentingBar } from "#page/features/commenting/factories/createCommentingBar.ts";
import { createCommentOpening } from "#page/features/commenting/factories/createCommentOpening.ts";
import { createCommentPicking } from "#page/features/commenting/factories/createCommentPicking.ts";
import { createCommentPlaces } from "#page/features/commenting/factories/createCommentPlaces.ts";
import { createDraft } from "#page/features/commenting/factories/createDraft.ts";
import { createPageKeeper } from "#page/features/commenting/factories/createPageKeeper.ts";
import { createSending } from "#page/features/commenting/factories/createSending.ts";
import { createVerdicts } from "#page/features/commenting/factories/createVerdicts.ts";
import { readLayer } from "#page/features/commenting/operations/readLayer.ts";
import { summarizeComment } from "#page/features/commenting/utils/summarizeComment.ts";
import { createCommentList } from "#page/features/list";
import { answerChecks } from "#page/reading/measures";
import type { Writing } from "#page/authoring/writing";
import type { Bar } from "#page/features/bar";
import type { Commenting } from "#page/features/commenting/apis";
import type { LayerHost } from "#page/reading/host";

interface CommentingOptions {
  bar: Bar;
  writing: Writing;
  /**
   * Where the server answers.
   */
  address: string;
  /**
   * Resolves once the page draws the variant of that name.
   */
  showVariant(name: string): Promise<void>;
}

export function createCommenting(
  host: LayerHost,
  { bar, writing, address, showVariant }: CommentingOptions,
): Commenting {
  const draft = createDraft(host, () => void picking.start());

  const tracker = createTracker();

  const client = createCommentClient(address);

  const book = createCommentBook(client, readComment, address, refresh);

  const keeper = createPageKeeper(client);

  const attachments = [createVerdict(), createTexts(), createReactions()];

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
    book,
    writer,
    tracker,
    client,
    keeper,
    places,
    showVariant,
    onOpen: () => void list.toggle(false),
  });

  const picking = createCommentPicking(host, {
    book,
    writer,
    tracker,
    opening,
    draft,
    elementOf,
    onStart() {
      bar.close();
      writing.close();
      list.toggle(false);
      bar.forgetOutcome();
      void reread();
    },
    onChange: bar.refresh,
  });

  const list = createCommentList(host.root, {
    isAway: places.isAway,
    standingOf: places.standingOf,
    isDone: book.isDone,
    answerTo: book.answerTo,
    summarize: (comment) => summarizeComment(attachments, comment),
    anchor: bar.bounds,
    onOpen: opening.open,
  });

  const sending = createSending({
    book,
    writer,
    client,
    opening,
    keeper,
    places,
    reread,
    onChange: bar.refresh,
  });

  function refresh(isPageChanged = false): void {
    places.refresh(writer.started()?.comment ?? null, isPageChanged);
    list.show(book.all());
    picking.refresh();
    writer.refresh();
    bar.refresh();
  }

  function reread(): Promise<void> {
    return book.refresh().catch((error: unknown) => void console.error(error));
  }

  bar.extend(
    createCommentingBar({
      book,
      picking,
      places,
      list,
      sending,
      draft,
      onPage() {
        writer.close();
        bar.forgetOutcome();
        opening.openPage(draft.text());
        draft.clear();
      },
    }),
  );

  answerChecks({
    elementOf: tracker.elementOf,
    recordOf: places.recordOf,
    answer: client.answer,
  });

  opening.reopen();
  void reread();

  return {
    verdicts: createVerdicts({
      book,
      writer,
      opening,
      attachments,
    }),
    refresh: () => void refresh(true),
    reread: () => void reread(),
    readLayer: () => readLayer(picking, writer, list, book),
    makeRoom() {
      picking.leave();
      list.toggle(false);
    },
  };
}
