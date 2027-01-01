import { flatMap, groupBy, includes, map, sortBy } from "@auaust/toolkit/array";

import { isAwaiting } from "#page/authoring/comments";
import { buildEntry } from "#page/features/list/operations/buildEntry.ts";
import { turnOf } from "#page/features/list/utils/turnOf.ts";
import { signStyle } from "#page/features/marks/constants";
import { build, buildButton } from "#page/interface/dom";
import { listenOutside } from "#page/interface/menus";
import { createMovable, placeBeside } from "#page/interface/placing";
import type { PageComment } from "#page/authoring/client";
import type { CommentList } from "#page/features/list/apis";
import type { CommentListOptions, Turn } from "#page/features/list/types";

const style = `
.list {
  position: fixed;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(340px, 100% - 24px);
  max-height: min(480px, 100% - 90px);
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 6px 24px #0004;
  color: light-dark(#222, #eee);
  font: 500 13px/1.35 system-ui, sans-serif;
  pointer-events: auto;
}
.list[hidden] {
  display: none;
}
.list header {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 6px 6px 16px;
  font-weight: 650;
}
.list header > span {
  flex: 1;
}
.list .close {
  min-width: 32px;
  padding: 0;
  font-size: 18px;
}
.list .entries {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 0 8px 8px;
}
.list h2 {
  margin: 8px 8px 4px;
  font: inherit;
  color: light-dark(#555, #bbb);
}
.list summary {
  display: flex;
  align-items: center;
  border-radius: 5px;
  cursor: pointer;
}
.list summary::before {
  width: 18px;
  content: "▸";
  text-align: end;
}
.list details[open] > summary::before {
  content: "▾";
}
.list p {
  margin: 8px;
}
.list .entry {
  position: relative;
  display: block;
  width: 100%;
  padding: 6px 8px 6px 38px;
  background: none;
  font-weight: 650;
  text-align: start;
  overflow-wrap: anywhere;
}
.list .entry:hover {
  background: light-dark(#f0f0f0, #333);
}
.list .sign {
  position: absolute;
  top: 5px;
  left: 8px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
}
.list .words {
  display: block;
  overflow: hidden;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.list small {
  display: block;
  color: light-dark(#555, #bbb);
  font-weight: 400;
  font-size: 12px;
}
@media (any-pointer: coarse) {
  .list .close {
    min-width: 44px;
  }
  .list summary {
    min-height: 44px;
  }
}
`;

const turns: readonly Readonly<{ turn: Turn; title: string }>[] = [
  { turn: "author", title: "For you" },
  { turn: "send", title: "To send" },
  { turn: "agent", title: "Sent, not done" },
  { turn: "nobody", title: "Settled" },
];

export function createCommentList(
  root: ShadowRoot,
  { summarize, anchor, onOpen, book, ...places }: CommentListOptions,
): CommentList {
  const reading = { ...places, ...book };

  const box = build("section", {
    className: "list",
    hidden: true,
    ariaLabel: "Every comment",
  });

  const title = build("span", {}, "⠿ Every comment");

  const header = build(
    "header",
    {},
    title,
    buildButton("×", () => void toggle(false), {
      className: "close",
      ariaLabel: "Close",
    }),
  );

  const entries = build("div", { className: "entries" });

  const movable = createMovable(box, { grip: () => title, name: "list" });

  let isUnfolded = false;

  let listed: readonly PageComment[] = [];

  /**
   * Folds what waits for nobody, left as its author put it.
   */
  function buildSettled(heading: HTMLElement): HTMLElement {
    const settled = build(
      "details",
      { open: isUnfolded },
      build("summary", {}, heading),
    );

    settled.addEventListener("toggle", () => {
      if (settled.isConnected) {
        isUnfolded = settled.open;
      }
    });

    return settled;
  }

  function buildGroup(
    turn: Turn,
    title: string,
    comments: readonly PageComment[],
  ): readonly HTMLElement[] {
    const heading = build("h2", {}, `${title} · ${comments.length}`);

    const built = map(comments, (comment) => {
      return buildEntry(comment, {
        ...reading,
        summarize,
        onOpen,
      });
    });

    if (turn !== "nobody") {
      return [heading, ...built];
    }

    const settled = buildSettled(heading);

    settled.append(...built);

    return [settled];
  }

  function follow(): void {
    if (box.hidden) {
      return;
    }

    if (!movable.moved()) {
      const { x, y } = placeBeside(anchor(), {
        width: box.offsetWidth,
        height: box.offsetHeight,
      });

      box.style.left = `${x}px`;
      box.style.top = `${y}px`;
    }

    requestAnimationFrame(follow);
  }

  function draw(): void {
    const byTurn = groupBy(listed, (comment) => turnOf(comment, reading));

    const groups = flatMap(turns, ({ turn, title }) => {
      const comments = byTurn[turn] ?? [];

      return comments.length === 0
        ? []
        : buildGroup(
            turn,
            title,
            sortBy(comments, (comment) => {
              return isAwaiting(reading.answerTo(comment)) ? 0 : 1;
            }),
          );
    });

    entries.replaceChildren(
      ...(groups.length > 0 ? groups : [build("p", {}, "No comment yet.")]),
    );
  }

  function toggle(open: boolean): void {
    const wasOpen = !box.hidden;

    box.hidden = !open;

    if (!open || wasOpen) {
      return;
    }

    draw();
    movable.place();
    follow();
  }

  function show(comments: readonly PageComment[]): void {
    listed = comments;

    if (!box.hidden) {
      draw();
    }
  }

  box.append(header, entries);
  root.append(build("style", { textContent: `${signStyle}${style}` }), box);

  listenOutside(
    (path) => includes(path, root),
    () => void toggle(false),
  );

  return {
    isOpen: () => !box.hidden,
    toggle,
    show,
  };
}
