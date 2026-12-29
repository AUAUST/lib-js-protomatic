import type { Submission } from "../../client/index.ts";
import { completeSubmission } from "../../visits/index.ts";
import type {
  CommentOpening,
  CommentOpeningOptions,
} from "../apis/CommentOpening.ts";
import { startComment } from "../utils/startComment.ts";

export function createCommentOpening({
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
      openElsewhere(submission);

      return;
    }

    writer.open(id);

    places.elementOf(id)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }

  function openPage(): void {
    const existing = places.listOpen().find(({ page, element }) => {
      return page === location.pathname && element === null;
    });

    open(existing?.id ?? start(null));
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
