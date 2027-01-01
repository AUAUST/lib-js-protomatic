import { filter, flatMap, includes, map } from "@auaust/toolkit/array";

import { nameOf, type PageComment } from "#page/authoring/client";
import { isAwaiting } from "#page/authoring/comments";
import { describeJudgement } from "#page/features/list/utils/describeJudgement.ts";
import { describePlace } from "#page/features/list/utils/describePlace.ts";
import { groupComments } from "#page/features/list/utils/groupComments.ts";
import { build, buildButton } from "#page/interface/dom";
import { listenOutside } from "#page/interface/menus";
import { createMovable, placeBeside } from "#page/interface/placing";
import type { CommentList } from "#page/features/list/apis";
import type {
  CommentGroup,
  CommentListOptions,
} from "#page/features/list/types";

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
  { summarize, anchor, onOpen, book, ...places }: CommentListOptions,
): CommentList {
  const reading = { ...places, ...book };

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

    const standing = reading.standingOf(comment);

    const isApart = isAwaiting(reading.answerTo(comment));

    const told = filter(
      [
        comment.draft ? "not finished" : "",
        isApart || standing === "gone" ? describePlace(comment, standing) : "",
        isApart && reading.isAway(comment) ? "its element not showing now" : "",
        describeJudgement(reading.judgement(comment), reading.isDone(comment)),
        reading.describeLastSaid(comment),
      ],
      (text) => text !== "",
    );

    entry.append(
      build("span", {}, summarize(comment)),
      ...map(told, (text) => build("small", {}, text)),
    );

    return entry;
  }

  function buildGroup({
    title,
    comments,
  }: CommentGroup): readonly HTMLElement[] {
    return [build("h2", {}, title), ...map(comments, buildEntry)];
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
    const groups = flatMap(groupComments(listed, reading), buildGroup);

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
