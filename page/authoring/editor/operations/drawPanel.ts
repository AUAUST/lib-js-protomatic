import { filter, join, map } from "@auaust/toolkit/array";

import { build, buildButton } from "#page/interface/dom";
import { focusedWell, readGlass, well } from "#page/interface/look/constants";
import { handheldQuery } from "#page/interface/placing/constants";
import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";
import type { Removal } from "#page/authoring/editor/apis";

const style = `
.editor {
  position: fixed;
  z-index: 2;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(320px, 100% - 16px);
  border-radius: 15px;
  ${readGlass}
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
@media ${handheldQuery} {
  .editor {
    width: min(360px, 100% - 16px);
  }
}
.editor[hidden],
.editor [hidden] {
  display: none;
}
.editor header {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 8px 8px 8px 12px;
}
.editor header :is(h2, strong) {
  flex: 1 1 0;
  min-width: 0;
}
.editor header small {
  order: 1;
  flex-basis: 100%;
  font-size: 12px;
}
.editor .bin {
  box-shadow: none;
  color: var(--protomatic-ink-soft);
}
.editor .bin:not(:hover) {
  background: none;
}
.editor .confirm {
  background: var(--protomatic-fill-bad);
  color: var(--protomatic-ink-bad);
}
.editor .middle {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 0 12px;
}
.editor .middle > * {
  flex: none;
}
.editor h2 {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  font: inherit;
  font-weight: 650;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow-wrap: anywhere;
}
.editor .answer {
  box-sizing: border-box;
  margin-top: 4px;
  padding: 7px;
  border-radius: 9px;
  background: var(--protomatic-fill);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.editor .answer > * + * {
  margin-top: 6px;
}
.editor label {
  display: block;
  margin-top: 10px;
}
.editor textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 38px;
  max-height: 24vh;
  margin-top: 6px;
  padding: 7px;
  border-radius: 9px;
  ${well}
  font: 400 16px/1.4 system-ui, sans-serif;
  field-sizing: content;
  resize: vertical;
}
.editor textarea:focus-visible {
  ${focusedWell}
}
.editor footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--protomatic-gap) 6px;
  align-items: center;
  padding: 8px 12px 12px;
}
.editor .saving {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: var(--protomatic-gap) 6px;
  align-items: center;
  justify-content: flex-end;
}
.editor p {
  flex: 1 1 auto;
  margin: 0;
  color: var(--protomatic-ink-soft);
}
`;

interface PanelParts<Kept extends Note> {
  attachments: readonly Attachment<Kept>[];
  title: HTMLElement;
  removal: Removal;
  onClose(): void;
}

interface DrawnPanel {
  box: HTMLElement;
  /**
   * What was said so far, above the fields.
   */
  exchange: HTMLElement;
  status: HTMLElement;
  submit: HTMLElement;
}

/**
 * Adds the panel to the layer, closed, the fields of its attachments scrolling
 * between its title and what ends it.
 */
export function drawPanel<Kept extends Note>(
  root: ShadowRoot,
  { attachments, title, removal, onClose }: PanelParts<Kept>,
): DrawnPanel {
  const exchange = build("div", {
    className: "answer",
    hidden: true,
    ariaLive: "polite",
  });

  const status = build("p", { role: "status" });

  const submit = buildButton("Close", onClose, {
    title: "Escape, Ctrl+Enter or ⌘+Enter",
  });

  function listElements(isKeptInReach: boolean): readonly HTMLElement[] {
    return map(
      filter(attachments, (each) => {
        return (each.isKeptInReach ?? false) === isKeptInReach;
      }),
      ({ element }) => element,
    );
  }

  const asides = filter(
    map(attachments, ({ aside }) => aside),
    (aside) => aside !== undefined,
  );

  const box = build(
    "section",
    { className: "editor", hidden: true },
    build("header", {}, title, ...removal.question, ...removal.buttons),
    build("div", { className: "middle" }, exchange, ...listElements(false)),
    build(
      "footer",
      {},
      ...listElements(true),
      build("div", { className: "saving" }, status, ...asides, submit),
    ),
  );

  root.append(
    build("style", {
      textContent: join([style, ...map(attachments, (each) => each.style)], ""),
    }),
    box,
  );

  return {
    box,
    exchange,
    status,
    submit,
  };
}
