import { join, last as toolkitLast } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { build, buildButton } from "#page/interface/dom";
import type { EntryPlace } from "#page/authoring/attachments";
import type { Log } from "#page/authoring/entries/apis";
import type { LogLine } from "#page/authoring/entries/types";

/**
 * `onChange` is told the entry its author wants to change.
 */
export function createLog(onChange: (at: EntryPlace) => void): Log {
  const list = build("div");

  const element = build("div", { className: "log", ariaLive: "polite" }, list);

  let lines = new Map<string, HTMLElement>();

  let end = "";

  function draw({ meaning, text, at }: LogLine): HTMLElement {
    const line = build(
      "div",
      { className: at ? "line changeable" : "line" },
      build(
        "span",
        {},
        ...(meaning === "" ? [] : [build("b", {}, meaning)]),
        text,
      ),
    );

    if (at) {
      line.append(
        buildButton("✎", () => {}, {
          ariaLabel: `Change ${trim(join([meaning, text], " "))}`,
        }),
      );

      line.addEventListener("click", () => void onChange(at));
    }

    return line;
  }

  function show(shown: readonly LogLine[]): void {
    const kept = new Map<string, HTMLElement>();

    for (const [index, line] of shown.entries()) {
      const key = JSON.stringify([line, index]);

      kept.set(key, lines.get(key) ?? draw(line));
    }

    for (const [key, line] of lines) {
      if (!kept.has(key)) {
        line.remove();
      }
    }

    for (const [index, line] of [...kept.values()].entries()) {
      if (list.children[index] !== line) {
        list.insertBefore(line, list.children[index] ?? null);
      }
    }

    const last = toolkitLast([...kept.keys()]) ?? "";

    lines = kept;

    if (last !== end) {
      element.scrollTop = 0;
    }

    end = last;
  }

  return {
    element,
    show,
    isCut: () => {
      const last = list.lastElementChild;

      return (
        last instanceof HTMLElement && last.offsetHeight > element.clientHeight
      );
    },
  };
}
