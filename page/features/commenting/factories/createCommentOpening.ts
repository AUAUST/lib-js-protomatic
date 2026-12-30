import { find } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { textNames } from "#notes/constants";
import { completeSubmission, readVariantOn } from "#page/authoring/visits";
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
  showVariant,
  onOpen,
}: CommentOpeningOptions): CommentOpening {
  let completing: Promise<void> = toPromise(undefined);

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

    const completed = complete(started).catch((error: unknown) => {
      console.error("protomatic: a comment is without its facts", error);
    });

    completing = completing.then(() => completed);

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

  function openHere(id: string): void {
    writer.open(id);

    places.elementOf(id)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }

  function open(id: string): void {
    const submission = writer.submission(id);

    if (!submission) {
      return;
    }

    onOpen();

    const { comment } = submission;

    const standing = places.standingOf(comment);

    if (standing === "page") {
      openElsewhere(submission);
    } else if (standing === "variant" && comment.variant !== null) {
      void showVariant(comment.variant).then(() => {
        if (places.standingOf(comment) === "here") {
          openHere(id);
        }
      });
    } else {
      openHere(id);
    }
  }

  function openPage(text: string): void {
    const variant = readVariantOn(null);

    const existing = find(book.all(), (comment) => {
      return (
        comment.page === location.pathname &&
        comment.element === null &&
        comment.verdict === null &&
        (variant === null || comment.variant === variant) &&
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
    const id = writer.restore();

    if (id === null) {
      return;
    }

    const restored = writer.started()?.comment ?? null;

    if (restored?.written === restored?.changed) {
      keeper.read(id);
    }

    places.refresh(restored);
    onOpen();
    openHere(id);
  }

  return {
    start,
    open,
    openPage,
    reopen,
    settle: () => completing,
  };
}
