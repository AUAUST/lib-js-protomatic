import { createCommentBook } from "../../comments/index.ts";
import { createCommentClient, type Submission } from "../../client/index.ts";
import { createControl } from "../../control/index.ts";
import { createEditor } from "../../editor/index.ts";
import { watchPage } from "../../elements/index.ts";
import { createHost } from "../../host/index.ts";
import { createCommentList } from "../../list/index.ts";
import { createMarks } from "../../marks/index.ts";
import { createPicker } from "../../picker/index.ts";
import { createTracker } from "../../tracking/index.ts";
import { completeSubmission } from "../../visits/index.ts";
import { isBlank } from "../utils/isBlank.ts";
import { startComment } from "../utils/startComment.ts";

const openKey = "protomatic:open";

export function startLayer(address: string): void {
  const host = createHost();

  const tracker = createTracker();

  const client = createCommentClient(address);

  const book = createCommentBook(client, address, update);

  const marks = createMarks(host.root, open);

  const picker = createPicker(host, {
    onToggle(picking) {
      if (picking) {
        editor.close();
        list.toggle(false);
      }

      control.showPicking(picking);
    },
    onPick(element) {
      const existing = tracker.commentOn(element);

      if (existing) {
        open(existing.id);
      } else {
        started = startComment(element);
        tracker.place(started.comment.id, element);
        open(started.comment.id);
        void complete(started);
      }
    },
  });

  const editor = createEditor(host, tracker.elementOf, {
    onWrite(id, texts) {
      const submission = submissionOf(id);

      if (submission) {
        book.write({
          ...submission,
          comment: {
            ...submission.comment,
            ...texts,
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

  const list = createCommentList(
    host.root,
    (id) => tracker.elementOf(id) === null,
    open,
  );

  const control = createControl(host.root, {
    picker: () => picker,
    onList: () => list.toggle(!list.isOpen()),
    async onSend() {
      editor.close();

      await book.send();
    },
  });

  let started: Submission | null = null;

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

    tracker.elementOf(id)?.scrollIntoView({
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

    marks.show(
      comments.flatMap((comment) => {
        const element = tracker.elementOf(comment.id);

        return element ? [{ comment, element }] : [];
      }),
    );

    list.show(comments);

    const total = comments.length === 1
      ? "1 comment"
      : `${comments.length} comments`;

    control.showCount(
      book.hasFailed() ? `${total}, server unreachable` : total,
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

  watchPage(update);
  window.addEventListener("focus", () => void refresh());
  void begin();
}
