import type { Attachment } from "../../attachments/index.ts";
import type { CommentTexts } from "../../client/index.ts";
import { build } from "../../dom/index.ts";
import { textLabels } from "../constants.ts";

function writtenIn({ confident, unsure, remember }: CommentTexts): string {
  return [confident, unsure, remember].find((text) => text.trim()) ?? "";
}

export function createTexts(): Attachment {
  const areas = {
    confident: build("textarea", { rows: 1 }),
    unsure: build("textarea", { rows: 1 }),
    remember: build("textarea", { rows: 1 }),
  };

  const labels = {
    confident: build("label", {}, textLabels.confident, areas.confident),
    unsure: build("label", {}, textLabels.unsure, areas.unsure),
    remember: build("label", {}, textLabels.remember, areas.remember),
  };

  return {
    element: build(
      "div",
      { className: "texts" },
      labels.confident,
      labels.unsure,
      labels.remember,
    ),
    style: "",
    fill({ confident, unsure, remember }, field) {
      areas.confident.value = confident;
      areas.unsure.value = unsure;
      areas.remember.value = remember;

      for (const [name, label] of Object.entries(labels)) {
        label.hidden = field !== null && field !== name;
      }
    },
    read: () => ({
      confident: areas.confident.value,
      unsure: areas.unsure.value,
      remember: areas.remember.value,
    }),
    isBlank: (comment) => writtenIn(comment) === "",
    summarize: writtenIn,
  };
}
