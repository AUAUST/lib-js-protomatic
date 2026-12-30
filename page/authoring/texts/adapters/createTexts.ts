import { filter, find, map, some } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { textNames } from "#notes/constants";
import { nameField } from "#page/authoring/texts/utils/nameField.ts";
import { readField } from "#page/authoring/texts/utils/readField.ts";
import { build } from "#page/interface/dom";
import type { CommentKind, CommentTexts } from "#notes";
import type { Attachment } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

interface Written {
  name: string;
  label: HTMLElement;
  area: HTMLTextAreaElement;
}

type Texts = Pick<PageComment, keyof CommentTexts | "kinds">;

function writtenIn({
  confident,
  unsure,
  remember,
  code,
  kinds,
}: Texts): string {
  const texts = [
    confident,
    unsure,
    remember,
    code,
    ...map(kinds, ({ text }) => {
      return text;
    }),
  ];

  return find(texts, (text) => trim(text)) ?? "";
}

function draw({ name, text }: CommentKind): Written {
  const area = build("textarea", {
    name: nameField(name),
    rows: 1,
    value: text,
  });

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

  const code = draw({ name: textNames.code, text: "" });

  const own = [confident, unsure, remember, code];

  const element = build("div", { className: "texts" });

  let named: readonly Written[] = [];

  return {
    element,
    style: "",
    fill(comment, field, focused = field) {
      confident.area.value = comment.confident;
      unsure.area.value = comment.unsure;
      remember.area.value = comment.remember;
      code.area.value = comment.code;
      named = map(comment.kinds, draw);

      const started = readField(focused ?? field ?? "");

      const isHeld = some([...own, ...named], ({ name }) => name === started);

      if (started !== null && !isHeld) {
        named = [...named, draw({ name: started, text: "" })];
      }

      const shown = [...own, ...named];

      for (const { name, label } of shown) {
        label.hidden = field !== null && field !== nameField(name);
      }

      element.replaceChildren(...map(shown, ({ label }) => label));
    },
    read: () => {
      return {
        confident: confident.area.value,
        unsure: unsure.area.value,
        remember: remember.area.value,
        code: code.area.value,
        kinds: filter(
          map(named, ({ name, area }) => {
            return { name, text: area.value };
          }),
          ({ text }) => text !== "",
        ),
      };
    },
    isBlank: (comment) => writtenIn(comment) === "",
    summarize: writtenIn,
  };
}
