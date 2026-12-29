import { filter, flat, map, toDeduplicated } from "@auaust/toolkit/array";

import { nameOf, type PageComment } from "#page/authoring/client";
import { describeAnswer } from "#page/authoring/comments";
import { build, buildButton } from "#page/interface/dom";
import { createMovable, placeBeside } from "#page/interface/placing";
import type { CommentList } from "#page/features/list/apis";
import type { CommentListOptions } from "#page/features/list/types";

const style = `
.list {
  position: fixed;
  box-sizing: border-box;
  width: min(340px, 100% - 24px);
  max-height: min(480px, 100% - 90px);
  overflow: auto;
  padding: 0 8px 8px;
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
.list h2 {
  margin: 8px 8px 4px;
  font: inherit;
  color: light-dark(#555, #bbb);
  overflow-wrap: anywhere;
}
.list header {
  position: sticky;
  top: 0;
  margin: 0 -8px;
  padding: 10px 16px 6px;
  background: inherit;
  font-weight: 650;
}
.list p {
  margin: 8px;
}
.list button {
  display: block;
  width: 100%;
  padding: 8px;
  background: none;
  text-align: start;
}
.list button:hover {
  background: light-dark(#f0f0f0, #333);
}
.list span {
  display: block;
  overflow: hidden;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.list small {
  display: block;
  overflow-wrap: anywhere;
  color: light-dark(#a33005, #ff8a5c);
  font-size: 12px;
}
`;

export function createCommentList(
  root: ShadowRoot,
  { isAway, isDone, answerTo, summarize, anchor, onOpen }: CommentListOptions,
): CommentList {
  const box = build("section", {
    className: "list",
    hidden: true,
    ariaLabel: "Every comment",
  });

  const header = build("header", {}, "⠿ Every comment");

  const entries = build("div");

  const movable = createMovable(box, { grip: () => header, name: "list" });

  let listed: readonly PageComment[] = [];

  function buildEntry(comment: PageComment): HTMLElement {
    const entry = buildButton(nameOf(comment), () => void onOpen(comment.id));

    const answer = describeAnswer(answerTo(comment));

    entry.append(
      build("span", {}, summarize(comment)),
      ...(comment.draft ? [build("small", {}, "not finished")] : []),
      ...(answer === "" ? [] : [build("small", {}, answer)]),
    );

    return entry;
  }

  function buildGroup(
    title: string,
    comments: readonly PageComment[],
  ): readonly HTMLElement[] {
    return comments.length > 0
      ? [build("h2", {}, title), ...map(comments, buildEntry)]
      : [];
  }

  function follow(): void {
    if (box.hidden) {
      return;
    }

    if (!movable.isMoved()) {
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
    const open = filter(listed, (comment) => !isDone(comment));

    const pages = toDeduplicated([
      location.pathname,
      ...map(open, ({ page }) => {
        return page;
      }),
    ]);

    const groups = flat([
      buildGroup("Saved, their element not showing now", filter(open, isAway)),
      ...map(pages, (page) => {
        return buildGroup(
          page === location.pathname ? "This page" : page,
          filter(open, (comment) => {
            return comment.page === page && !isAway(comment);
          }),
        );
      }),
      buildGroup("Done, reopened by writing in them", filter(listed, isDone)),
    ]);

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
  root.append(build("style", { textContent: style }), box);

  return {
    isOpen: () => !box.hidden,
    toggle,
    show,
  };
}
