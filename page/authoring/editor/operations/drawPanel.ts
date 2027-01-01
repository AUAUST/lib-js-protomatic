import { join, map } from "@auaust/toolkit/array";

import { build, buildButton } from "#page/interface/dom";
import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";

const style = `
.editor {
  position: fixed;
  z-index: 1;
  box-sizing: border-box;
  width: min(320px, 100% - 16px);
  max-height: calc(100% - 16px);
  overflow: auto;
  padding: 0 12px 12px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 6px 24px #0004;
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.editor[hidden] {
  display: none;
}
.editor [hidden] {
  display: none;
}
.editor h2 {
  position: sticky;
  top: 0;
  z-index: 1;
  margin: 0 -12px;
  padding: 10px 12px 6px;
  background: inherit;
  font: inherit;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.editor .answer {
  box-sizing: border-box;
  max-height: 24vh;
  overflow: auto;
  margin-top: 4px;
  padding: 7px;
  border-radius: 5px;
  background: light-dark(#f1f1f1, #2c2c2c);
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
  margin-top: 3px;
  padding: 7px;
  border: 1px solid light-dark(#8a8a8a, #777);
  border-radius: 5px;
  background: light-dark(#fff, #111);
  color: inherit;
  font: 400 16px/1.4 system-ui, sans-serif;
  field-sizing: content;
  resize: vertical;
}
.editor textarea:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
  outline-offset: 1px;
}
.editor footer {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-top: 10px;
}
.editor p {
  flex: 1;
  margin: 0;
  color: light-dark(#555, #bbb);
}
`;

interface PanelEvents {
  onRemove(): void;
  onDone(): void;
}

interface DrawnPanel {
  box: HTMLElement;
  title: HTMLElement;
  /**
   * What was said so far, above the fields.
   */
  exchange: HTMLElement;
  status: HTMLElement;
}

/**
 * Adds the panel to the layer, closed, the fields of its attachments in it.
 */
export function drawPanel<Kept extends Note>(
  root: ShadowRoot,
  attachments: readonly Attachment<Kept>[],
  { onRemove, onDone }: PanelEvents,
): DrawnPanel {
  const title = build("h2");

  const exchange = build("div", {
    className: "answer",
    hidden: true,
    ariaLive: "polite",
  });

  const status = build("p", { role: "status" });

  const box = build(
    "section",
    { className: "editor", hidden: true },
    title,
    exchange,
    ...map(attachments, ({ element }) => element),
    build(
      "footer",
      {},
      status,
      buildButton("Delete", onRemove),
      buildButton("Done", onDone, { title: "Escape" }),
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
    title,
    exchange,
    status,
  };
}
