import { filter } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { confidentTag } from "#notes/constants";
import { isAwaiting } from "#page/authoring/comments";
import { completeSubmission, readVariantOn } from "#page/authoring/visits";
import { addText } from "#page/features/commenting/operations/addText.ts";
import { startComment } from "#page/features/commenting/operations/startComment.ts";
import { findLeft } from "#page/features/commenting/utils/findLeft.ts";
import type { Composing, EntryPlace } from "#page/authoring/attachments";
import type { Submission } from "#page/authoring/client";
import type { CommentOpening } from "#page/features/commenting/apis";
import type { CommentOpeningOptions } from "#page/features/commenting/types";

function openElsewhere(
  writer: CommentOpeningOptions["writer"],
  { comment, visit }: Submission,
): void {
  const {
    pathname,
    search,
    hash,
  } = new URL(visit.address || comment.page, location.href);

  writer.close();
  writer.openLater(comment.id);
  location.assign(`${pathname}${search}${hash}`);
}

async function complete(
  {
    writer,
    client,
    tab,
  }: Pick<CommentOpeningOptions, "writer" | "client" | "tab">,
  submission: Submission,
): Promise<void> {
  const {
    visit,
    session,
    facts,
  } = await completeSubmission(submission, client.readVersion, tab);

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

export function createCommentOpening({
  book,
  writer,
  tracker,
  client,
  tab,
  keeper,
  places,
  showVariant,
  onOpen,
}: CommentOpeningOptions): CommentOpening {
  let completing: Promise<void> = toPromise(undefined);

  function start(element: Element | null): string {
    const started = startComment(element);

    const { id } = started.comment;

    keeper.read(id);

    if (element) {
      tracker.place(id, element);
    }

    onOpen();
    writer.start(started);

    const completed = complete(
      {
        writer,
        client,
        tab,
      },
      started,
    ).catch((error: unknown) => {
      console.error("protomatic: a comment is without its facts", error);
    });

    completing = completing.then(() => completed);

    return id;
  }

  function openHere(id: string, composing?: Composing): void {
    writer.open(id, composing);

    places.elementOf(id)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }

  function open(id: string, composing?: Composing): void {
    const submission = writer.submission(id);

    if (!submission) {
      return;
    }

    onOpen();

    const { comment } = submission;

    const standing = places.standingOf(comment);

    if (standing === "page" && !book.isTrial) {
      openElsewhere(writer, submission);
    } else if (standing === "variant" && comment.variant !== null) {
      void showVariant(comment.variant).then(() => {
        if (places.standingOf(comment) === "here") {
          openHere(id, composing);
        }
      });
    } else {
      openHere(id, composing);
    }
  }

  function openOn(id: string, text: string, list: EntryPlace["list"]): void {
    const at = addText(writer, id, text, list);

    open(
      id,
      at
        ? {
            tag: confidentTag,
            at,
            isOwn: false,
          }
        : undefined,
    );
  }

  function openNew(id: string, text: string): void {
    const at = addText(writer, id, text, "entries");

    open(id, {
      tag: confidentTag,
      at,
      isOwn: false,
      isWritten: at !== null,
    });
  }

  function reply(id: string, text: string): void {
    openOn(id, text, "replies");
  }

  function openPage(text: string): void {
    const left = filter(book.all(), ({ page, element, verdict }) => {
      return page === location.pathname && element === null && verdict === null;
    });

    const existing = findLeft(left, readVariantOn(null), book);

    if (existing && isAwaiting(book.answerTo(existing))) {
      return void reply(existing.id, text);
    }

    openOn(existing?.id ?? start(null), text, "entries");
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
    open: (id) => void open(id),
    openNew,
    reply,
    openPage,
    reopen,
    settle: () => completing,
  };
}
