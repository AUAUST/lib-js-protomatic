import type { Attachment } from "../../attachments/index.ts";
import type { CommentTexts } from "../../client/index.ts";
import { build } from "../../dom/index.ts";

const style = `
.texts label {
  display: block;
  margin-top: 10px;
}
.texts textarea {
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
.texts textarea:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
  outline-offset: 1px;
}
`;

function writtenIn({ confident, unsure, remember }: CommentTexts): string {
  return [confident, unsure, remember].find((text) => text.trim()) ?? "";
}

export function createTexts(): Attachment {
  const areas = {
    confident: build("textarea", { rows: 1 }),
    unsure: build("textarea", { rows: 1 }),
    remember: build("textarea", { rows: 1 }),
  };

  function fill({ confident, unsure, remember }: CommentTexts): void {
    areas.confident.value = confident;
    areas.unsure.value = unsure;
    areas.remember.value = remember;
  }

  function read(): CommentTexts {
    return {
      confident: areas.confident.value,
      unsure: areas.unsure.value,
      remember: areas.remember.value,
    };
  }

  function focus(): void {
    const written = Object.values(areas).find(({ value }) => value !== "");

    (written ?? areas.confident).focus({ preventScroll: true });
  }

  return {
    element: build(
      "div",
      { className: "texts" },
      build("label", {}, "Confident", areas.confident),
      build("label", {}, "Unsure", areas.unsure),
      build("label", {}, "Not to forget", areas.remember),
    ),
    style,
    fill,
    read,
    isBlank: (comment) => writtenIn(comment) === "",
    summarize: writtenIn,
    focus,
  };
}
