import { map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { build, buildButton } from "#page/interface/dom";
import type { Remark } from "#notes";
import type { RemarkText } from "#page/features/remarks/apis";

const style = `
.remark nav {
  display: grid;
  gap: var(--protomatic-gap);
  margin-top: 12px;
  padding-bottom: 7px;
}
.remark nav[hidden] {
  display: none;
}
.remark nav button {
  overflow-x: clip;
  text-align: start;
  text-overflow: ellipsis;
  white-space: nowrap;
}
`;

export function createRemarkText(onOpen: (id: string) => void): RemarkText {
  const area = build("textarea", { name: "text", rows: 4 });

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
    const offering = JSON.stringify(map(others, ({ id, text }) => [id, text]));

    if (offering === offered) {
      return;
    }

    offered = offering;
    earlier.hidden = others.length === 0;

    earlier.replaceChildren(
      "Earlier remarks",
      ...map(others, ({ id, text }) => {
        return buildButton(text, () => void onOpen(id));
      }),
    );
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
    submitName: () => {
      return trim(area.value) === "" ? "Close" : "Save";
    },
    isBlank: ({ text }) => trim(text) === "",
    summarize: ({ text }) => text,
    offer,
  };
}
