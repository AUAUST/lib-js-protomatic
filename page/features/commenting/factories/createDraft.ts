import { trim } from "@auaust/toolkit/string";

import { build } from "#page/interface/dom";
import type { Draft } from "#page/features/commenting/apis";
import type { LayerHost } from "#page/reading/host";

const style = `
.draft {
  flex: 1 0 100%;
  contain: inline-size;
}
.draft textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 34px;
  max-height: 24vh;
  margin: 0;
  padding: 5px 9px;
  border: 1px solid light-dark(#0004, #fff6);
  border-radius: 6px;
  background: light-dark(#fff, #111);
  color: inherit;
  font: 400 16px/1.4 system-ui, sans-serif;
  field-sizing: content;
  resize: none;
}
.draft textarea:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
  outline-offset: -1px;
}
`;

const key = "protomatic:draft";

/**
 * `onSubmit` is told the keys that pick what the text is on.
 */
export function createDraft(
  { root, onKey }: LayerHost,
  onSubmit: () => void,
): Draft {
  const area = build("textarea", {
    rows: 1,
    ariaLabel: "A comment, before picking its element",
    placeholder: "Write, then pick",
    value: sessionStorage.getItem(key) ?? "",
  });

  function text(): string {
    return trim(area.value);
  }

  function clear(): void {
    area.value = "";
    sessionStorage.removeItem(key);
  }

  area.addEventListener("input", () => {
    sessionStorage.setItem(key, area.value);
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
