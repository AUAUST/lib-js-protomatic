import {
  listDefaultTags,
  readComment,
  tagsOf,
} from "../../../src/notes/index.ts";
import type { KeptPage } from "../../../src/states/types/KeptPage.ts";
import type {
  Bar,
  BarAction,
  BarMode,
  BarOutcome,
  BarStatus,
} from "../../bar/index.ts";
import {
  createCommentClient,
  nameOf,
  type PageComment,
  type Submission,
} from "../../client/index.ts";
import { createCommentBook } from "../../comments/index.ts";
import { isShown, readName, type Direction } from "../../elements/index.ts";
import type { LayerHost } from "../../host/index.ts";
import { createCommentList } from "../../list/index.ts";
import { createMarks } from "../../marks/index.ts";
import { answerChecks } from "../../measures/index.ts";
import { createPicker } from "../../picker/index.ts";
import { createReactions } from "../../reactions/index.ts";
import { readLoaded } from "../../sources/index.ts";
import { createTexts } from "../../texts/index.ts";
import { createTracker } from "../../tracking/index.ts";
import { completeSubmission, readState } from "../../visits/index.ts";
import type { Writing } from "../../writing/index.ts";
import type { Commenting } from "../apis/Commenting.ts";
import { startComment } from "../utils/startComment.ts";
import { createElementMenu } from "./createElementMenu.ts";

const arrows: readonly (readonly [string, string, Direction])[] = [
  ["↑", "The element around", "out"],
  ["↓", "The element inside", "in"],
  ["←", "The element before", "previous"],
  ["→", "The element after", "next"],
];

function count(comments: readonly PageComment[]): string {
  return comments.length === 1 ? "1 comment" : `${comments.length} comments`;
}

interface CommentingOptions {
  bar: Bar;
  writing: Writing;
  /**
   * Where the server answers.
   */
  address: string;
  /**
   * The storage keys never kept.
   */
  privateStorage: readonly string[];
}

export function createCommenting(
  host: LayerHost,
  { bar, writing, address, privateStorage }: CommentingOptions,
): Commenting {
  const tracker = createTracker();

  const client = createCommentClient(address);

  const book = createCommentBook(client, readComment, address, refresh);

  const attachments = [createTexts(), createReactions()];

  let isPicking = false;

  let sending: "idle" | "busy" | "failed" = "idle";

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

  const marks = createMarks(host.root, { onOpen: open, onChange: refresh });

  const picker = createPicker(host, {
    onToggle(picking) {
      isPicking = picking;

      if (picking) {
        writing.close();
        elementMenu.close();
        list.toggle(false);
        bar.forgetOutcome();
        void reread();
      }

      bar.refresh();
    },
    onPick(element, at) {
      const existing = tracker.commentsOn(element).find((comment) => {
        return (
          !book.isHandled(comment) && writer.submission(comment.id) !== null
        );
      });

      elementMenu.open(existing?.id ?? start(element), element, at);
    },
  });

  const writer = writing.createWriter<PageComment>({
    book,
    key: "protomatic:open",
    attachments,
    titleOf: nameOf,
    labelOf: (comment) => `Comment on ${nameOf(comment)}`,
    refusal: "Not saved, kept in this page: the server did not take it.",
    isHere: ({ page }) => page === location.pathname,
    elementOf: shownElementOf,
    onWrite(id) {
      bar.forgetOutcome();
      keepPage(id);
    },
  });

  const elementMenu = createElementMenu(host, {
    elementOf: shownElementOf,
    reactionsOf: (id) => writer.submission(id)?.comment.reactions ?? [],
    listTags: () => [
      ...listDefaultTags(),
      ...book.tags(),
      ...book.all().flatMap(tagsOf),
    ],
    onReact: (id, reactions) => writer.write(id, { reactions }),
    onOpen: writer.open,
    onClose: writer.drop,
  });

  const list = createCommentList(host.root, {
    isAway,
    isHandled: book.isHandled,
    summarize,
    anchor: bar.bounds,
    onOpen: open,
  });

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

  function summarize(comment: PageComment): string {
    return attachments
      .map((attachment) => attachment.summarize(comment))
      .filter((summary) => summary !== "")
      .join(" — ");
  }

  function openComments(): readonly PageComment[] {
    return book.all().filter((comment) => !book.isHandled(comment));
  }

  async function saveAndSend(): Promise<BarOutcome> {
    try {
      await keeping;

      await book.flush();

      await client.send();

      await reread();

      const at = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        isGood: true,
        text: `✓ Sent at ${at}, ${count(openComments())} saved`,
      };
    } catch (error) {
      console.error(error);

      return {
        isGood: false,
        text: book.isBehind()
          ? "Not saved, not sent: the server did not take them. Your comments are kept in this page."
          : "Not sent: the server did not answer. Your comments are saved.",
      };
    }
  }

  async function send(): Promise<BarOutcome> {
    sending = "busy";
    bar.refresh();
    writer.close();

    const outcome = await saveAndSend();

    sending = outcome.isGood ? "idle" : "failed";
    bar.refresh();

    return outcome;
  }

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

  /**
   * Starts a comment, kept once its author leaves something in it.
   */
  function start(element: Element | null): string {
    const started = startComment(element);

    const { id } = started.comment;

    described = {
      id,
      page: { ...readState(privateStorage), loaded: readLoaded() },
    };

    if (element) {
      tracker.place(id, element);
    }

    list.toggle(false);
    writer.start(started);
    void complete(started);

    return id;
  }

  function commentPage(): void {
    writer.close();
    bar.forgetOutcome();

    const existing = openComments().find(({ page, element }) => {
      return page === location.pathname && element === null;
    });

    open(existing?.id ?? start(null));
  }

  function open(id: string): void {
    const submission = writer.submission(id);

    if (!submission) {
      return;
    }

    const { comment, visit } = submission;

    list.toggle(false);

    if (comment.page !== location.pathname) {
      const {
        pathname,
        search,
        hash,
      } = new URL(visit.address || comment.page, location.href);

      writer.close();
      writer.openLater(id);
      location.assign(`${pathname}${search}${hash}`);

      return;
    }

    writer.open(id);

    shownElementOf(id)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }

  function refresh(): void {
    const comments = book.all();

    const started = writer.started()?.comment;

    tracker.refresh(
      started && !comments.some(({ id }) => id === started.id)
        ? [...comments, started]
        : comments,
    );

    marks.show(
      openComments().flatMap((comment) => {
        const element = tracker.elementOf(comment.id);

        return element ? [{ comment, element }] : [];
      }),
    );

    list.show(comments);
    elementMenu.refresh();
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

  async function begin(): Promise<void> {
    await reread();

    const id = writer.toReopen();

    if (id !== null) {
      open(id);
    }
  }

  function readStatus(): BarStatus {
    const open = openComments();

    const away = open.filter(isAway).length;

    const unsaved = book.unsaved().length;

    const isFailing = book.failure() !== null;

    return {
      text: [
        count(open),
        away > 0 && `${away} not showing`,
        isFailing && unsaved > 0 && `${unsaved} not saved`,
        isFailing && "server unreachable",
      ]
        .filter((part) => part !== false)
        .join(", "),
      isAlert: isFailing,
    };
  }

  function listActions(): readonly BarAction[] {
    const waiting = book.all().filter(book.isWaiting).length;

    const sendingText = {
      idle: "Send",
      busy: "Sending…",
      failed: "Send again",
    }[sending];

    return [
      {
        id: "pick",
        text: "Pick",
        title: "Pick an element",
        shortcut: "C",
        isPrimary: true,
        run: picker.start,
      },
      {
        id: "send",
        text: waiting > 0 ? `${sendingText} ${waiting}` : sendingText,
        isDisabled: sending === "busy" || (sending === "idle" && waiting === 0),
        isPrimary: true,
        run: send,
      },
      {
        id: "comments",
        text: readStatus().text,
        title: "List every comment",
        run: () => list.toggle(!list.isOpen()),
      },
      {
        id: "page",
        text: "Whole page",
        run: commentPage,
      },
    ];
  }

  function readMode(): BarMode | null {
    return isPicking
      ? {
          title: "Picking an element, click to cancel",
          actions: [
            ...arrows.map(([text, label, direction]) => {
              return {
                id: direction,
                text,
                label,
                run: () => picker.move(direction),
              };
            }),
            {
              id: "picked",
              text: "Pick",
              label: "Pick this element",
              run: picker.pick,
            },
          ],
          leave: picker.stop,
        }
      : null;
  }

  function readLayer(): ReturnType<Commenting["readLayer"]> {
    const selected = picker.selected();

    const opened = writer.submission(writer.opened() ?? "");

    return {
      isPicking,
      selected: selected && readName(selected),
      commented: opened && nameOf(opened.comment),
      isListOpen: list.isOpen(),
      isServerUnreachable: book.failure() !== null,
    };
  }

  function makeRoom(): void {
    if (isPicking) {
      picker.stop();
    }

    elementMenu.close();
    list.toggle(false);
  }

  bar.extend({
    status: readStatus,
    actions: listActions,
    mode: readMode,
  });

  answerChecks({
    elementOf: tracker.elementOf,
    recordOf(id) {
      const comment = book.submission(id)?.comment;

      return comment?.page === location.pathname ? comment.element : null;
    },
    answer: client.answer,
  });

  window.addEventListener("focus", () => void reread());
  void begin();

  return {
    refresh,
    readLayer,
    makeRoom,
  };
}
