import { textNames } from "../../../contract/notes/constants.ts";
import type { CommentKind } from "../../../contract/notes/index.ts";
import type { Attachment } from "../../attachments/index.ts";
import type { PageComment } from "../../client/index.ts";
import { build } from "../../dom/index.ts";
import { nameField } from "../utils/nameField.ts";
import { readField } from "../utils/readField.ts";

interface Written {
  name: string;
  label: HTMLElement;
  area: HTMLTextAreaElement;
}

type Texts = Pick<PageComment, "confident" | "unsure" | "remember" | "kinds">;

function writtenIn({ confident, unsure, remember, kinds }: Texts): string {
  const texts = [confident, unsure, remember, ...kinds.map(({ text }) => text)];

  return texts.find((text) => text.trim()) ?? "";
}

function draw({ name, text }: CommentKind): Written {
  const area = build("textarea", { rows: 1, value: text });

  return {
    name,
    label: build("label", {}, name, area),
    area,
  };
}

export function createTexts(): Attachment {
  const confident = draw({ name: textNames.confident, text: "" });

  const unsure = draw({ name: textNames.unsure, text: "" });

  const remember = draw({ name: textNames.remember, text: "" });

  const own = [confident, unsure, remember];

  const element = build("div", { className: "texts" });

  let named: readonly Written[] = [];

  return {
    element,
    style: "",
    fill(comment, field) {
      confident.area.value = comment.confident;
      unsure.area.value = comment.unsure;
      remember.area.value = comment.remember;
      named = comment.kinds.map(draw);

      const started = field === null ? null : readField(field);

      const isHeld = [...own, ...named].some(({ name }) => name === started);

      if (started !== null && !isHeld) {
        named = [...named, draw({ name: started, text: "" })];
      }

      const shown = [...own, ...named];

      for (const { name, label } of shown) {
        label.hidden = field !== null && field !== nameField(name);
      }

      element.replaceChildren(...shown.map(({ label }) => label));
    },
    read: () => ({
      confident: confident.area.value,
      unsure: unsure.area.value,
      remember: remember.area.value,
      kinds: named
        .map(({ name, area }) => ({ name, text: area.value }))
        .filter(({ text }) => text !== ""),
    }),
    isBlank: (comment) => writtenIn(comment) === "",
    summarize: writtenIn,
  };
}
