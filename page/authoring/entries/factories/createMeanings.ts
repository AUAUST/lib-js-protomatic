import {
  difference,
  filter,
  includes,
  join,
  last,
  map,
} from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { isReaction, isTagUnder, type Tag } from "#notes";
import {
  commentName,
  confidentTag,
  textNames,
  verdictNames,
} from "#notes/constants";
import { keepFocus } from "#page/authoring/entries/utils/keepFocus.ts";
import { listNames, readTyped } from "#page/authoring/tags";
import { build, buildButton } from "#page/interface/dom";
import type { Meanings } from "#page/authoring/entries/apis";
import type { LayerHost } from "#page/reading/host";

/**
 * The widest meanings, those of the project after those of every one.
 */
function listWidest(known: readonly Tag[]): readonly Tag[] {
  const kinds = listNames([commentName], known);

  const usual: readonly string[] = values(textNames);

  const toKind = (name: string) => [commentName, name];

  return [
    ...map(usual, toKind),
    ...map(values(verdictNames), (name) => [name]),
    ...map(
      filter(kinds, (name) => !includes(usual, name)),
      toKind,
    ),
  ];
}

function listOffered(level: Tag, known: readonly Tag[]): readonly Tag[] {
  return level.length === 0
    ? listWidest(known)
    : map(listNames(level, known), (name) => {
        return [...level, name];
      });
}

function buildOption(
  name: string,
  checked: boolean,
): { radio: HTMLInputElement; option: HTMLElement } {
  const radio = build("input", {
    type: "radio",
    name: "meaning",
    checked,
  });

  return {
    radio,
    option: build("label", { className: "button" }, radio, name),
  };
}

/**
 * Pressing a reaction opens what makes it more precise, where keys only choose
 * it until Enter. `onNamed` is told once the typing of a name ends by a key.
 */
export function createMeanings(
  { root, onKey }: LayerHost,
  listTags: () => readonly Tag[],
  onChoose: () => void,
  onNamed: () => void,
): Meanings {
  const element = build("div", {
    className: "meanings",
    role: "radiogroup",
    ariaLabel: "What it means",
  });

  let chosen = confidentTag;

  /**
   * What the names shown make more precise, empty for the widest.
   */
  let level: Tag = [];

  /**
   * Ends the typing of a name, if any, given or not.
   */
  let endTyping: ((isGiven: boolean) => void) | null = null;

  keepFocus(element);

  function go(next: Tag): void {
    level = next;
    draw();
  }

  function choose(tag: Tag, isOpening: boolean): void {
    chosen = tag;

    if (isOpening && isReaction(tag)) {
      go(tag);
    }

    onChoose();
  }

  function drawOption(tag: Tag): HTMLElement {
    const {
      radio,
      option,
    } = buildOption(last(tag) ?? "", isTagUnder(tag, chosen));

    radio.addEventListener("change", () => void choose(tag, false));

    option.addEventListener("click", (event) => {
      if (event.target === radio) {
        return;
      }

      event.preventDefault();
      radio.checked = true;
      choose(tag, true);
    });

    return option;
  }

  function ask(other: HTMLElement, names: readonly string[]): void {
    const typing = build("input", {
      type: "text",
      className: "button other",
      ariaLabel: "Another name",
    });

    let isTaken = false;

    function take(): void {
      if (isTaken) {
        return;
      }

      isTaken = true;

      const typed = trim(typing.value);

      if (typed !== "") {
        const under = level.length === 0 ? [commentName] : level;

        chosen = [...under, readTyped(typed, names)];
        onChoose();
      }

      draw();
    }

    typing.addEventListener("blur", take);

    endTyping = (isGiven) => {
      isTaken = !isGiven;
      take();
      draw();
      onNamed();
    };

    other.replaceWith(typing);
    typing.focus();
  }

  function draw(): void {
    endTyping = null;

    const known = [...listTags(), chosen];

    const offered = listOffered(level, known);

    const names = map(offered, (tag) => {
      return last(tag) ?? "";
    });

    const back = buildButton(
      `‹ ${join(level, " › ")}`,
      () => void go(level.slice(0, -1)),
      { className: "back" },
    );

    const other: HTMLElement = buildButton(
      "Other…",
      () => void ask(other, difference(names, values(verdictNames))),
    );

    element.replaceChildren(
      ...(level.length === 0 ? [] : [back]),
      ...map(offered, drawOption),
      other,
    );

    element.querySelector("input:checked")?.scrollIntoView({
      block: "nearest",
    });
  }

  onKey(({ key, isComposing, metaKey, ctrlKey }) => {
    const held = root.activeElement;

    const isHeld = held !== null && element.contains(held);

    if (!isHeld || isComposing || metaKey || ctrlKey) {
      return false;
    }

    if (endTyping && (key === "Enter" || key === "Escape")) {
      endTyping(key === "Enter");

      return true;
    }

    const isOpening = key === "Enter" && held instanceof HTMLInputElement;

    if (isOpening) {
      choose(chosen, true);
      element.querySelector("input")?.focus();
    }

    return isOpening;
  });

  return {
    element,
    tag: () => chosen,
    show(tag) {
      chosen = tag;
      go(isReaction(tag) ? tag.slice(0, -1) : []);
    },
  };
}
