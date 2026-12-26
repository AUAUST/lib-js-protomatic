import { build, buildButton } from "../../dom/index.ts";
import type { PageComment } from "../../client/index.ts";
import type { CommentList } from "../apis/CommentList.ts";

const style = `
.list {
  position: fixed;
  right: calc(12px + env(safe-area-inset-right));
  bottom: calc(68px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  width: min(340px, 100vw - 24px);
  max-height: min(480px, 100dvh - 90px);
  overflow: auto;
  padding: 8px;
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
  color: light-dark(#a33005, #ff8a5c);
  font-size: 12px;
}
`;

export function createCommentList(
  root: ShadowRoot,
  isGone: (id: string) => boolean,
  onOpen: (id: string) => void,
): CommentList {
  const box = build("section", {
    className: "list",
    hidden: true,
    ariaLabel: "Every comment",
  });

  let listed: readonly PageComment[] = [];

  function buildEntry(comment: PageComment): HTMLElement {
    const { id, page, element, confident, unsure, remember, draft } = comment;

    const notes = [
      draft && "not finished",
      page === location.pathname && isGone(id) && "element gone",
    ].filter((note) => note !== false);

    const entry = buildButton(element.name, () => onOpen(id));

    entry.append(
      build("span", {}, confident || unsure || remember),
      ...(notes.length > 0 ? [build("small", {}, notes.join(", "))] : []),
    );

    return entry;
  }

  function draw(): void {
    const pages = [
      ...new Set([location.pathname, ...listed.map(({ page }) => page)]),
    ];

    const groups = pages.flatMap((page) => {
      const comments = listed.filter((comment) => comment.page === page);

      return comments.length > 0
        ? [
            build("h2", {}, page === location.pathname ? "This page" : page),
            ...comments.map(buildEntry),
          ]
        : [];
    });

    box.replaceChildren(
      ...(groups.length > 0 ? groups : [build("p", {}, "No comment yet.")]),
    );
  }

  function toggle(open: boolean): void {
    box.hidden = !open;

    if (open) {
      draw();
    }
  }

  function show(comments: readonly PageComment[]): void {
    listed = comments;

    if (!box.hidden) {
      draw();
    }
  }

  root.append(build("style", { textContent: style }), box);

  return {
    isOpen: () => !box.hidden,
    toggle,
    show,
  };
}
