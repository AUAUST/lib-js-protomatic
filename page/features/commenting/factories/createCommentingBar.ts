import { filter, includes, join, map } from "@auaust/toolkit/array";

import { describeFailure } from "#page/authoring/comments";
import { countComments } from "#page/features/commenting/utils/countComments.ts";
import { countDue } from "#page/features/commenting/utils/countDue.ts";
import type {
  BarAction,
  BarExtension,
  BarMode,
  BarStatus,
} from "#page/features/bar";
import type { CommentingBarOptions } from "#page/features/commenting/types";
import type { Direction } from "#page/reading/elements";

const steps: readonly Readonly<{
  text: string;
  label: string;
  direction: Direction;
  group: string;
}>[] = [
  {
    text: "+",
    label: "The element inside",
    direction: "in",
    group: "depth",
  },
  {
    text: "−",
    label: "The element around",
    direction: "out",
    group: "depth",
  },
  {
    text: "←",
    label: "The element before",
    direction: "previous",
    group: "neighbours",
  },
  {
    text: "→",
    label: "The element after",
    direction: "next",
    group: "neighbours",
  },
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

    const { questions, handled } = countDue(book, { listHandled });

    const unsaved = book.unsaved().length;

    const failure = book.failure();

    const isFailing = failure !== null;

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
            isFailing && describeFailure(failure),
          ],
          (part) => part !== false,
        ),
        ", ",
      ),
      isAlert: isFailing,
      isDue: questions + handled > 0,
    };
  }

  function actions(): readonly BarAction[] {
    const waiting = new Set([
      ...map(filter(book.all(), book.isWaiting), ({ id }) => id),
      ...pages.held(),
    ]).size;

    const state = sending.state();

    const { questions, handled } = countDue(book, { listHandled });

    const due = questions + handled;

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
        text: sendingTexts[state],
        count: waiting,
        isDisabled: state === "busy" || (state === "idle" && waiting === 0),
        isPrimary: true,
        run: sending.send,
      },
      ...(due > 0
        ? [
            {
              id: "review",
              text: "Review",
              count: due,
              isDue: true,
              title: "List what awaits you",
              isPrimary: true,
              run: () => void list.toggle(true),
            },
          ]
        : []),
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
          ending: {
            id: "picked",
            text: "Pick",
            label: "Pick this element",
            tone: "main",
            isDisabled: picking.selected() === null,
            run: picking.pick,
          },
          actions: map(steps, ({ direction, ...step }) => {
            return {
              ...step,
              id: direction,
              isSign: true,
              isDisabled: !picking.canMove(direction),
              run: () => void picking.move(direction),
            };
          }),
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
