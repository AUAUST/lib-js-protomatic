import type { Attachment } from "../../attachments/index.ts";
import type { CommentTexts } from "../../client/index.ts";
import { build } from "../../dom/index.ts";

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
    style: "",
    fill,
    read,
    isBlank: (comment) => writtenIn(comment) === "",
    summarize: writtenIn,
    focus,
  };
}
