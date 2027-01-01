import { every, filter, flatMap, includes, map } from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

import { isBlank, isReaction, writeTag, type Entry } from "#notes";
import { commentName } from "#notes/constants";
import { listWritten } from "#page/authoring/entries/utils/listWritten.ts";
import { readField } from "#page/authoring/entries/utils/readField.ts";
import { summarizeEntries } from "#page/authoring/entries/utils/summarizeEntries.ts";
import { build, buildButton } from "#page/interface/dom";
import type { Attachment } from "#page/authoring/attachments";

const style = `
.entries .reaction {
  display: flex;
  gap: 4px;
  align-items: end;
}
.entries .reaction label {
  flex: 1;
}
.entries .good label {
  color: light-dark(#1c6b2c, #8fe0a0);
}
.entries .bad label {
  color: light-dark(#b83505, #ff9d78);
}
.entries .reaction textarea {
  color: light-dark(#222, #eee);
}
`;

interface Written {
  entry: Entry;
  /**
   * What names its field, the whole of its meaning.
   */
  name: string;
  box: HTMLElement;
  area: HTMLTextAreaElement;
}

/**
 * Lets the author write each entry of a comment in a field of its own, a reaction
 * being chosen elsewhere.
 */
export function createEntries(): Attachment {
  const element = build("div", { className: "entries" });

  let held: readonly Entry[] = [];

  let shown: readonly Written[] = [];

  function remove(entry: Entry, box: HTMLElement): void {
    shown = filter(shown, (other) => other.entry !== entry);
    box.remove();
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function draw(entry: Entry): Written {
    const { tag, text } = entry;

    const name = writeTag(tag);

    const area = build("textarea", {
      name,
      rows: 1,
      value: text,
    });

    const label = build(
      "label",
      {},
      tag[0] === commentName ? writeTag(tag.slice(1)) : name,
      area,
    );

    if (!isReaction(tag)) {
      return {
        entry,
        name,
        box: label,
        area,
      };
    }

    const box = build(
      "div",
      { className: `reaction ${toLowerCase(tag[0]) ?? ""}` },
      label,
    );

    box.append(
      buildButton("×", () => void remove(entry, box), {
        ariaLabel: `Remove ${name}`,
      }),
    );

    return {
      entry,
      name,
      box,
      area,
    };
  }

  return {
    element,
    style,
    fill({ entries }, field, focused = field) {
      held = entries;

      shown = map(
        listWritten(entries, readField(focused ?? field ?? "")),
        draw,
      );

      for (const { name, box } of shown) {
        box.hidden = field !== null && field !== name;
      }

      element.replaceChildren(...map(shown, ({ box }) => box));
    },
    read: () => {
      const written = [
        ...flatMap(held, (entry) => {
          return filter(shown, (each) => each.entry === entry);
        }),
        ...filter(shown, ({ entry }) => !includes(held, entry)),
      ];

      return {
        entries: filter(
          map(written, ({ entry, area }) => {
            return { ...entry, text: area.value };
          }),
          (entry) => !isBlank(entry),
        ),
      };
    },
    isBlank: ({ entries }) => every(entries, isBlank),
    summarize: ({ entries }) => summarizeEntries(entries),
  };
}
