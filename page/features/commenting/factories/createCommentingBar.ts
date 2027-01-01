import { filter, includes, join, map } from "@auaust/toolkit/array";

import { isAwaiting } from "#page/authoring/comments";
import { countComments } from "#page/features/commenting/utils/countComments.ts";
import type {
  BarAction,
  BarExtension,
  BarMode,
  BarStatus,
} from "#page/features/bar";
import type { CommentingBarOptions } from "#page/features/commenting/types";
import type { Direction } from "#page/reading/elements";

const arrows: readonly (readonly [string, string, Direction])[] = [
  ["↑", "The element around", "out"],
  ["↓", "The element inside", "in"],
  ["←", "The element before", "previous"],
  ["→", "The element after", "next"],
];

const sendingTexts = {
  idle: "Send",
  busy: "Sending…",
  failed: "Send again",
} as const;

export function createCommentingBar({
  book,
  picking,
  places: { isAway, listHandled, listOpen, standingOf },
  list,
  sending,
  draft,
  pages,
  onPage,
}: CommentingBarOptions): BarExtension {
  function status(): BarStatus {
    const open = filter(listOpen(), (comment) => {
      return includes(["here", "page"], standingOf(comment));
    });

    const away = filter(open, isAway).length;

    const questions = filter(book.all(), (comment) => {
      return isAwaiting(book.answerTo(comment));
    }).length;

    const handled = listHandled().length;

    const unsaved = book.unsaved().length;

    const isFailing = book.failure() !== null;

    return {
      text: join(
        filter(
          [
            countComments(open),
            questions === 1 && "1 question for you",
            questions > 1 && `${questions} questions for you`,
            handled > 0 && `${handled} to keep or drop`,
            away > 0 && `${away} not showing`,
            isFailing && unsaved > 0 && `${unsaved} not saved`,
            isFailing && "server unreachable",
          ],
          (part) => part !== false,
        ),
        ", ",
      ),
      isAlert: isFailing,
    };
  }

  function actions(): readonly BarAction[] {
    const waiting = new Set([
      ...map(filter(book.all(), book.isWaiting), ({ id }) => id),
      ...pages.held(),
    ]).size;

    const state = sending.state();

    const sendingText = sendingTexts[state];

    return [
      {
        id: "pick",
        text: "Pick",
        title: "Pick an element",
        shortcut: "C",
        isPrimary: true,
        run: picking.start,
      },
      {
        id: "page",
        text: "Page",
        title: "Comment on the whole page",
        isPrimary: true,
        run: onPage,
      },
      {
        id: "send",
        text: waiting > 0 ? `${sendingText} ${waiting}` : sendingText,
        isDisabled: state === "busy" || (state === "idle" && waiting === 0),
        isPrimary: true,
        run: sending.send,
      },
      {
        id: "comments",
        text: status().text,
        title: "List every comment",
        run: () => void list.toggle(!list.isOpen()),
      },
    ];
  }

  function mode(): BarMode | null {
    return picking.isPicking()
      ? {
          title: "Picking an element, click to cancel",
          actions: [
            ...map(arrows, ([text, label, direction]) => {
              return {
                id: direction,
                text,
                label,
                run: () => void picking.move(direction),
              };
            }),
            {
              id: "picked",
              text: "Pick",
              label: "Pick this element",
              run: picking.pick,
            },
          ],
          leave: picking.stop,
        }
      : null;
  }

  return {
    field: draft.field,
    status,
    actions,
    mode,
  };
}
