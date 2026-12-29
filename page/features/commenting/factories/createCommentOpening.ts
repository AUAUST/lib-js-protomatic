import { find } from "@auaust/toolkit/array";

import { textNames } from "#notes/constants";
import { completeSubmission } from "#page/authoring/visits";
import { startComment } from "#page/features/commenting/operations/startComment.ts";
import { addText } from "#page/features/commenting/utils/addText.ts";
import type { Submission } from "#page/authoring/client";
import type { CommentOpening } from "#page/features/commenting/apis";
import type { CommentOpeningOptions } from "#page/features/commenting/types";

export function createCommentOpening({
  book,
  writer,
  tracker,
  client,
  keeper,
  places,
  onOpen,
}: CommentOpeningOptions): CommentOpening {
  async function complete(submission: Submission): Promise<void> {
    const {
      visit,
      session,
      facts,
    } = await completeSubmission(submission, client.readVersion);

    const current = writer.submission(submission.comment.id);

    if (current) {
      writer.complete({
        visit,
        session,
        comment: {
          ...current.comment,
          visit: visit.id,
          facts,
        },
      });
    }
  }

  function start(element: Element | null): string {
    const started = startComment(element);

    const { id } = started.comment;

    keeper.read(id);

    if (element) {
      tracker.place(id, element);
    }

    onOpen();
    writer.start(started);
    void complete(started);

    return id;
  }

  function openElsewhere({ comment, visit }: Submission): void {
    const {
      pathname,
      search,
      hash,
    } = new URL(visit.address || comment.page, location.href);

    writer.close();
    writer.openLater(comment.id);
    location.assign(`${pathname}${search}${hash}`);
  }

  function open(id: string): void {
    const submission = writer.submission(id);

    if (!submission) {
      return;
    }

    onOpen();

    if (submission.comment.page !== location.pathname) {
      return void openElsewhere(submission);
    }

    writer.open(id);

    places.elementOf(id)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }

  function openPage(text: string): void {
    const existing = find(book.all(), (comment) => {
      return (
        comment.page === location.pathname &&
        comment.element === null &&
        book.isGrowing(comment)
      );
    });

    const id = existing?.id ?? start(null);

    const comment = writer.submission(id)?.comment;

    if (comment && text !== "") {
      writer.write(id, addText(comment, textNames.confident, text));
    }

    open(id);
  }

  function reopen(): void {
    const id = writer.toReopen();

    if (id !== null) {
      open(id);
    }
  }

  return {
    start,
    open,
    openPage,
    reopen,
  };
}
