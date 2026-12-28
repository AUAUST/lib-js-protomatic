import type { Reaction } from "../../client/index.ts";
import { boundsOf } from "../../elements/index.ts";
import type { LayerHost } from "../../host/index.ts";
import { createMenu, type MenuEntry } from "../../menus/index.ts";
import { createOutline } from "../../outline/index.ts";
import type { Point } from "../../placing/index.ts";
import {
  isAround,
  listReactionEntries,
  writeReactionName,
} from "../../reactions/index.ts";
import { textLabels } from "../../texts/index.ts";
import type { ElementMenu, ElementMenuOptions } from "../apis/ElementMenu.ts";

function centerOf(element: Element): Point {
  const { left, top, width, height } = boundsOf(element);

  return { x: left + width / 2, y: top + height / 2 };
}

export function createElementMenu(
  host: LayerHost,
  { elementOf, reactionsOf, onReact, onOpen, onClose }: ElementMenuOptions,
): ElementMenu {
  const outline = createOutline(host.root);

  /**
   * The names of the reactions added since it opened, which a deeper one replaces.
   */
  let added: readonly string[] = [];

  let opened: string | null = null;

  const menu = createMenu(host, {
    onClose() {
      opened = null;
      outline.show(null);
      onClose();
    },
  });

  function write(id: string, field?: string): void {
    onOpen(id, field);
    menu.close();
  }

  function react(id: string, reaction: Reaction): void {
    const name = writeReactionName(reaction);

    const reactions = reactionsOf(id);

    if (reactions.some((other) => writeReactionName(other) === name)) {
      return;
    }

    const kept = reactions.filter((other) => {
      return !(
        added.includes(writeReactionName(other)) && isAround(other, reaction)
      );
    });

    added = [...added, name];
    onReact(id, [...kept, reaction]);
  }

  function listEntries(id: string): readonly MenuEntry[] {
    return [
      {
        id: "comment",
        text: "Comment",
        run: () => write(id),
        entries: () => {
          return Object.entries(textLabels).map(([field, text]) => ({
            id: field,
            text,
            run: () => write(id, field),
          }));
        },
      },
      ...listReactionEntries({
        chosen: reactionsOf(id),
        onChoose: (reaction) => react(id, reaction),
        onWrite(reaction) {
          react(id, reaction);
          write(id, writeReactionName(reaction));
        },
      }),
    ];
  }

  function open(id: string, element: Element, at: Point | null): void {
    added = [];
    menu.open(() => listEntries(id), { under: at ?? centerOf(element) });
    opened = id;
    outline.show(element);
  }

  function refresh(): void {
    if (opened !== null) {
      menu.refresh();
      outline.show(elementOf(opened));
    }
  }

  return {
    open,
    close: menu.close,
    refresh,
  };
}
