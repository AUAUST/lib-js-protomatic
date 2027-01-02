import { trim } from "@auaust/toolkit/string";

import { build } from "#page/interface/dom";
import { focusedWell, well } from "#page/interface/look/constants";
import type { TextStore } from "#page/authoring/keeping";
import type { Draft } from "#page/features/commenting/apis";
import type { LayerHost } from "#page/reading/host";

const style = `
.draft textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 34px;
  max-height: 24vh;
  margin: 0;
  padding: 5px 12px;
  border-radius: 10px;
  ${well}
  font: 400 16px/1.4 system-ui, sans-serif;
  field-sizing: content;
  resize: none;
}
.draft textarea:focus-visible {
  ${focusedWell}
}
`;

const key = "protomatic:draft";

/**
 * `tab` keeps the text across a reload. `onSubmit` is told the keys that pick
 * what the text is on.
 */
export function createDraft(
  { root, onKey }: LayerHost,
  tab: TextStore,
  onSubmit: () => void,
): Draft {
  const area = build("textarea", {
    rows: 1,
    ariaLabel: "A comment, before picking its element",
    placeholder: "Write, then pick",
    value: tab.getItem(key) ?? "",
  });

  function text(): string {
    return trim(area.value);
  }

  function clear(): void {
    area.value = "";
    tab.removeItem(key);
  }

  area.addEventListener("input", () => {
    tab.setItem(key, area.value);
  });

  onKey((event) => {
    const { key: pressed, ctrlKey, metaKey, isComposing } = event;

    const isSubmitting = (
      root.activeElement === area &&
      pressed === "Enter" &&
      !isComposing &&
      (ctrlKey || metaKey || area.value === "")
    );

    if (isSubmitting) {
      onSubmit();
    }

    return isSubmitting;
  });

  root.append(build("style", { textContent: style }));

  return {
    field: {
      element: build("div", { className: "draft" }, area),
      focus: () => void area.focus({ preventScroll: true }),
    },
    text,
    clear,
    forget(placed) {
      if (text() === placed) {
        clear();
      }
    },
  };
}
