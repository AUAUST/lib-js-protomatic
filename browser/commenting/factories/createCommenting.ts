import { readComment } from "../../../contract/notes/index.ts";
import type { Bar } from "../../bar/index.ts";
import {
  createCommentClient,
  nameOf,
  type PageComment,
} from "../../client/index.ts";
import { createCommentBook } from "../../comments/index.ts";
import { readName } from "../../elements/index.ts";
import type { LayerHost } from "../../host/index.ts";
import { createCommentList } from "../../list/index.ts";
import { answerChecks } from "../../measures/index.ts";
import { createReactions } from "../../reactions/index.ts";
import { createTexts } from "../../texts/index.ts";
import { createTracker } from "../../tracking/index.ts";
import type { Writing } from "../../writing/index.ts";
import type { Commenting } from "../apis/Commenting.ts";
import { summarizeComment } from "../utils/summarizeComment.ts";
import { createCommentOpening } from "./createCommentOpening.ts";
import { createCommentPicking } from "./createCommentPicking.ts";
import { createCommentPlaces } from "./createCommentPlaces.ts";
import { createCommentingBar } from "./createCommentingBar.ts";
import { createPageKeeper } from "./createPageKeeper.ts";
import { createSending } from "./createSending.ts";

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
    onOpen: (id) => opening.open(id),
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
    onOpen: () => list.toggle(false),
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
