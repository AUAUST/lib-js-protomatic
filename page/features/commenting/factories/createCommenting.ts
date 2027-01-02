import { readComment } from "#notes";
import { createCommentBook, type CommentBook } from "#page/authoring/comments";
import { createEntries } from "#page/authoring/entries";
import { createTracker } from "#page/authoring/tracking";
import { createJudgement, createVerdict } from "#page/authoring/verdicts";
import { createPageMember } from "#page/features/commenting/adapters/createPageMember.ts";
import { createCommentingBar } from "#page/features/commenting/factories/createCommentingBar.ts";
import { createCommentOpening } from "#page/features/commenting/factories/createCommentOpening.ts";
import { createCommentPicking } from "#page/features/commenting/factories/createCommentPicking.ts";
import { createCommentPlaces } from "#page/features/commenting/factories/createCommentPlaces.ts";
import { createCommentWriter } from "#page/features/commenting/factories/createCommentWriter.ts";
import { createDraft } from "#page/features/commenting/factories/createDraft.ts";
import { createPageKeeper } from "#page/features/commenting/factories/createPageKeeper.ts";
import { createSending } from "#page/features/commenting/factories/createSending.ts";
import { createVerdicts } from "#page/features/commenting/factories/createVerdicts.ts";
import { answerMeasures } from "#page/features/commenting/operations/answerMeasures.ts";
import { commentPage } from "#page/features/commenting/operations/commentPage.ts";
import { readLayer } from "#page/features/commenting/operations/readLayer.ts";
import { listOfferedTags } from "#page/features/commenting/utils/listOfferedTags.ts";
import { summarizeComment } from "#page/features/commenting/utils/summarizeComment.ts";
import { createCommentList } from "#page/features/list";
import type { Attachment } from "#page/authoring/attachments";
import type { CommentClient, PageComment } from "#page/authoring/client";
import type { Keeping } from "#page/authoring/keeping";
import type { Writer, Writing } from "#page/authoring/writing";
import type { Bar } from "#page/features/bar";
import type { Commenting } from "#page/features/commenting/apis";
import type { OpenPages } from "#page/features/sharing";
import type { LayerHost } from "#page/reading/host";

interface CommentingOptions {
  bar: Bar;
  writing: Writing;
  pages: OpenPages;
  client: CommentClient;
  /**
   * Where the server answers.
   */
  address: string;
  keeping: Keeping;
  /**
   * Resolves once the page draws the variant of that name.
   */
  showVariant(name: string): Promise<void>;
}

function createAttachments(
  host: LayerHost,
  book: CommentBook<PageComment>,
  getWriter: () => Writer<PageComment>,
): readonly Attachment[] {
  return [
    createVerdict(),
    ...createEntries(host, {
      answeredUpTo: book.answeredUpTo,
      readExchange: book.readExchange,
      readCurrent: (id) => {
        return getWriter().submission(id)?.comment ?? null;
      },
      listTags: () => listOfferedTags(book),
    }),
    createJudgement(book, (id, judgement) => {
      const writer = getWriter();

      writer.write(id, { judgement });

      if (judgement.choice !== null) {
        writer.close();
      }
    }),
  ];
}

function rereadQuietly(book: CommentBook<PageComment>): Promise<void> {
  return book.refresh().catch((error: unknown) => void console.error(error));
}

export function createCommenting(
  host: LayerHost,
  { bar, writing, pages, showVariant, ...source }: CommentingOptions,
): Commenting {
  const { client, keeping } = source;

  const draft = createDraft(host, keeping.tab, () => void picking.start());

  const tracker = createTracker();

  const reread = () => rereadQuietly(book);

  const keeper = createPageKeeper(client);

  const book = createCommentBook(client, readComment, source, {
    onChange: refresh,
    onSave: pages.tellChange,
  });

  const attachments = createAttachments(host, book, () => writer);

  const places = createCommentPlaces(host.root, {
    book,
    tracker,
    onOpen: (id) => void opening.open(id),
    onChange: refresh,
  });

  const writer = createCommentWriter(writing, {
    book,
    attachments,
    elementOf: places.elementOf,
    bar,
    keeper,
  });

  const opening = createCommentOpening({
    book,
    writer,
    tracker,
    client,
    tab: keeping.tab,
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
    pages,
    elementOf: places.elementOf,
    onStart() {
      bar.close();
      writing.close();
      list.toggle(false);
      bar.forgetOutcome();
      void reread();
    },
    onSelect: bar.refreshMode,
    onChange: bar.refresh,
  });

  const list = createCommentList(host.root, {
    isAway: places.isAway,
    standingOf: places.standingOf,
    book,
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
    pages,
    reread,
    onChange: bar.refresh,
  });

  function refresh(isPageChanged = false): void {
    places.refresh(writer.started()?.comment ?? null, isPageChanged);
    list.show(book.all());
    picking.refresh();
    writer.refresh();
    bar.refresh();
    pages.refresh();
  }

  bar.extend(
    createCommentingBar({
      book,
      picking,
      places,
      list,
      sending,
      draft,
      pages,
      onPage: () => void commentPage(bar, writer, opening, draft),
    }),
  );

  answerMeasures(tracker, places, source);

  pages.join(
    createPageMember(host, {
      bar,
      book,
      picking,
      sending,
      writing,
      reread,
    }),
  );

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
