import type {
  BarAction,
  BarExtension,
  BarMode,
  BarStatus,
} from "../../bar/index.ts";
import type { Direction } from "../../elements/index.ts";
import type { CommentingBarOptions } from "../apis/CommentingBar.ts";
import { countComments } from "../utils/countComments.ts";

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
  places: { isAway, listOpen },
  list,
  sending,
  onPage,
}: CommentingBarOptions): BarExtension {
  function status(): BarStatus {
    const open = listOpen();

    const away = open.filter(isAway).length;

    const unsaved = book.unsaved().length;

    const isFailing = book.failure() !== null;

    return {
      text: [
        countComments(open),
        away > 0 && `${away} not showing`,
        isFailing && unsaved > 0 && `${unsaved} not saved`,
        isFailing && "server unreachable",
      ]
        .filter((part) => part !== false)
        .join(", "),
      isAlert: isFailing,
    };
  }

  function actions(): readonly BarAction[] {
    const waiting = book.all().filter(book.isWaiting).length;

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
        run: () => list.toggle(!list.isOpen()),
      },
      {
        id: "page",
        text: "Whole page",
        run: onPage,
      },
    ];
  }

  function mode(): BarMode | null {
    return picking.isPicking()
      ? {
          title: "Picking an element, click to cancel",
          actions: [
            ...arrows.map(([text, label, direction]) => {
              return {
                id: direction,
                text,
                label,
                run: () => picking.move(direction),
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
    status,
    actions,
    mode,
  };
}
