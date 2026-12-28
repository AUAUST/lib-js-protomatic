import { build, buildButton } from "../../dom/index.ts";
import type { RemarkText } from "../apis/RemarkText.ts";
import type { Remark } from "../../../src/notes/index.ts";

const style = `
.remark nav {
  display: grid;
  gap: 4px;
  margin-top: 12px;
}
.remark nav[hidden] {
  display: none;
}
.remark nav button {
  overflow: hidden;
  text-align: start;
  text-overflow: ellipsis;
  white-space: nowrap;
}
`;

export function createRemarkText(onOpen: (id: string) => void): RemarkText {
  const area = build("textarea", { rows: 4 });

  const earlier = build("nav", {
    ariaLabel: "Earlier remarks",
    hidden: true,
  });

  let offered = "";

  /**
   * Redraws only what changed, a button replaced under the pointer
   * losing its press.
   */
  function offer(others: readonly Remark[]): void {
    const offering = JSON.stringify(others.map(({ id, text }) => [id, text]));

    if (offering !== offered) {
      offered = offering;
      earlier.hidden = others.length === 0;

      earlier.replaceChildren(
        "Earlier remarks",
        ...others.map(({ id, text }) => buildButton(text, () => onOpen(id))),
      );
    }
  }

  return {
    element: build(
      "div",
      { className: "remark" },
      build("label", {}, "What you think of Protomatic itself", area),
      earlier,
    ),
    style,
    fill: ({ text }) => {
      area.value = text;
    },
    read: () => {
      return { text: area.value };
    },
    isBlank: ({ text }) => text.trim() === "",
    summarize: ({ text }) => text,
    focus: () => area.focus({ preventScroll: true }),
    offer,
  };
}
