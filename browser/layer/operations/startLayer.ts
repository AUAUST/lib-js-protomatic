import type { KeptPage } from "../../../src/states/types/KeptPage.ts";
import { createCommentBook } from "../../comments/index.ts";
import {
  createCommentClient,
  type PageComment,
  type Submission,
} from "../../client/index.ts";
import { createControl, type SendOutcome } from "../../control/index.ts";
import { createEditor } from "../../editor/index.ts";
import { isShown, watchPage } from "../../elements/index.ts";
import { createHost } from "../../host/index.ts";
import { createCommentList } from "../../list/index.ts";
import { createMarks } from "../../marks/index.ts";
import { answerChecks } from "../../measures/index.ts";
import { createPicker } from "../../picker/index.ts";
import { createPageMovables } from "../../placing/index.ts";
import { createReactions } from "../../reactions/index.ts";
import { readLoaded } from "../../sources/index.ts";
import { createTexts } from "../../texts/index.ts";
import { createTracker } from "../../tracking/index.ts";
import { completeSubmission, readState } from "../../visits/index.ts";
import { startComment } from "../utils/startComment.ts";

const openKey = "protomatic:open";

export function startLayer(address: string): void {
  const host = createHost();

  const tracker = createTracker();

  const client = createCommentClient(address);

  const book = createCommentBook(client, address, update);

  const attachments = [createReactions(), createTexts()];

  const pageMovables = createPageMovables();

  const marks = createMarks(host.root, { onOpen: open, onChange: update });

  const picker = createPicker(host, {
    onToggle(picking) {
      if (picking) {
        editor.close();
        list.toggle(false);
        control.forgetOutcome();
        void refresh();
      }

      control.showPicking(picking);
    },
    onPick(element) {
      const existing = tracker
        .commentsOn(element)
        .find((comment) => !book.isHandled(comment));

      openOrStart(existing, element);
    },
  });

  const editor = createEditor(host, shownElementOf, attachments, {
    onWrite(id, attached) {
      control.forgetOutcome();

      const submission = submissionOf(id);

      if (submission) {
        keepPage(id);

        book.write({
          ...submission,
          comment: {
            ...submission.comment,
            ...attached,
            draft: true,
            changed: new Date().toISOString(),
          },
        });
      }
    },
    onClose(id) {
      const submission = book.submission(id);

      forget();

      if (submission && isBlank(submission.comment)) {
        book.remove(id);
      } else if (submission?.comment.draft) {
        book.write({
          ...submission,
          comment: { ...submission.comment, draft: false },
        });
      }
    },
    onRemove(id) {
      const isWritten = book.submission(id) !== null;

      forget();

      if (isWritten) {
        book.remove(id);
      }
    },
  });

  const list = createCommentList(host.root, {
    isAway,
    isHandled: book.isHandled,
    summarize,
    anchor: () => control.bounds(),
    onOpen: open,
  });

  const control = createControl(host.root, {
    picker: () => picker,
    onWholePage: commentPage,
    onList: () => list.toggle(!list.isOpen()),
    onSend: send,
  });

  let started: Submission | null = null;

  /**
   * The page as a comment was started, until it is first written in.
   */
  let described: { id: string; page: KeptPage } | null = null;

  let keeping: Promise<void> = Promise.resolve();

  function keepPage(id: string): void {
    if (described?.id === id) {
      const kept = client
        .keepPage(id, described.page)
        .catch((error: unknown) => {
          console.error(
            "protomatic: the page is not kept beside its comment",
            error,
          );
        });

      keeping = keeping.then(() => kept);

      described = null;
    }
  }

  function shownElementOf(id: string): Element | null {
    const element = tracker.elementOf(id);

    return element && isShown(element) ? element : null;
  }

  function isAway({ id, page, element }: PageComment): boolean {
    return (
      element !== null &&
      page === location.pathname &&
      shownElementOf(id) === null
    );
  }

  function isBlank(comment: PageComment): boolean {
    return attachments.every((attachment) => attachment.isBlank(comment));
  }

  function summarize(comment: PageComment): string {
    return attachments
      .map((attachment) => attachment.summarize(comment))
      .filter((summary) => summary !== "")
      .join(" — ");
  }

  function openComments(): readonly PageComment[] {
    return book.all().filter((comment) => !book.isHandled(comment));
  }

  function count(comments: readonly PageComment[]): string {
    return comments.length === 1 ? "1 comment" : `${comments.length} comments`;
  }

  async function send(): Promise<SendOutcome> {
    editor.close();

    try {
      await keeping;

      await book.send();

      const at = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        isSent: true,
        text: `✓ Sent at ${at}, ${count(openComments())} saved`,
      };
    } catch (error) {
      console.error(error);

      return {
        isSent: false,
        text: book.isBehind()
          ? "Not saved, not sent: the server did not take them. Your comments are kept in this page."
          : "Not sent: the server did not answer. Your comments are saved.",
      };
    }
  }

  function submissionOf(id: string): Submission | null {
    return book.submission(id) ?? (started?.comment.id === id ? started : null);
  }

  async function complete(submission: Submission): Promise<void> {
    const {
      visit,
      session,
      facts,
    } = await completeSubmission(submission, client.readVersion);

    const { id } = submission.comment;

    const current = submissionOf(id);

    if (!current) {
      return;
    }

    const completed = {
      visit,
      session,
      comment: {
        ...current.comment,
        visit: visit.id,
        facts,
      },
    };

    if (book.submission(id)) {
      book.write(completed);
    } else {
      started = completed;
    }
  }

  function openOrStart(
    existing: PageComment | undefined,
    element: Element | null,
  ): void {
    if (existing) {
      open(existing.id);

      return;
    }

    started = startComment(element);

    const { id } = started.comment;

    described = {
      id,
      page: { ...readState(), loaded: readLoaded() },
    };

    if (element) {
      tracker.place(id, element);
    }

    open(id);
    void complete(started);
  }

  function commentPage(): void {
    editor.close();
    control.forgetOutcome();

    const existing = openComments().find(({ page, element }) => {
      return page === location.pathname && element === null;
    });

    openOrStart(existing, null);
  }

  function forget(): void {
    started = null;
    sessionStorage.removeItem(openKey);
  }

  function open(id: string): void {
    const submission = submissionOf(id);

    if (!submission) {
      return;
    }

    const { comment, visit } = submission;

    list.toggle(false);

    if (comment.page !== location.pathname) {
      const { pathname, search, hash } = new URL(visit.address);

      editor.close();
      sessionStorage.setItem(openKey, id);
      location.assign(`${pathname}${search}${hash}`);

      return;
    }

    editor.open(comment);
    sessionStorage.setItem(openKey, id);

    shownElementOf(id)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }

  function update(): void {
    const comments = book.all();

    const isStarted = (
      started && !comments.some(({ id }) => id === started?.comment.id)
    );

    tracker.refresh(
      started && isStarted ? [...comments, started.comment] : comments,
    );

    const open = openComments();

    marks.show(
      open.flatMap((comment) => {
        const element = tracker.elementOf(comment.id);

        return element ? [{ comment, element }] : [];
      }),
    );

    list.show(comments);

    const away = open.filter(isAway).length;

    control.showCount(
      [
        count(open),
        away > 0 && `${away} not showing`,
        book.hasFailed() && "server unreachable",
      ]
        .filter((part) => part !== false)
        .join(", "),
    );

    if (book.hasFailed()) {
      editor.showStatus("Not saved, kept in this page. Is the server running?");
    } else if (book.isBehind()) {
      editor.showStatus("Saving…");
    } else if (book.submission(editor.opened() ?? "")) {
      editor.showStatus("Saved");
    }
  }

  async function refresh(): Promise<void> {
    try {
      await book.refresh();
    } catch (error) {
      console.error(error);
    }
  }

  async function begin(): Promise<void> {
    await refresh();

    const id = sessionStorage.getItem(openKey) ?? "";

    if (
      editor.opened() === null &&
      book.submission(id)?.comment.page === location.pathname
    ) {
      open(id);
    }
  }

  answerChecks({
    elementOf: tracker.elementOf,
    recordOf(id) {
      const comment = book.submission(id)?.comment;

      return comment?.page === location.pathname ? comment.element : null;
    },
    answer: client.answer,
  });

  watchPage(() => {
    pageMovables.refresh();
    update();
  });

  pageMovables.refresh();
  window.addEventListener("focus", () => void refresh());
  void begin();
}
