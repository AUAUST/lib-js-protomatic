import { includes } from "@auaust/toolkit/array";

import { build, buildButton } from "#page/interface/dom";
import { listenOutside } from "#page/interface/menus";
import { isOnShield } from "#page/interface/picker";
import {
  createMovable,
  isHandheld,
  type Movable,
} from "#page/interface/placing";
import type { Persona } from "#exchange";
import type { StoryCard } from "#page/features/trying/apis";

const style = `
.story {
  position: fixed;
  left: calc(12px + env(safe-area-inset-left));
  bottom: calc(12px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  width: min(280px, 100% - 58px);
  max-height: min(320px, 100% - 24px);
  overflow: auto;
  padding: 10px 12px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 6px 24px #0004;
  color: light-dark(#222, #eee);
  font: 500 13px/1.35 system-ui, sans-serif;
  pointer-events: auto;
}
.story[hidden] {
  display: none;
}
.story header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.story h2 {
  margin: 0;
  font: inherit;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.story p {
  margin: 6px 0 10px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
`;

const closedKey = "protomatic:story-closed";

export function createStoryCard(
  root: ShadowRoot,
  onRestart: () => void,
): StoryCard {
  const name = build("h2");

  const story = build("p");

  const header = build(
    "header",
    {},
    name,
    buildButton(
      "×",
      () => {
        return void toggle(false);
      },
      { ariaLabel: "Close the story" },
    ),
  );

  const card = build(
    "aside",
    {
      className: "story",
      ariaLabel: "Persona",
      hidden: true,
    },
    header,
    story,
    buildButton("Restart", onRestart),
  );

  let movable: Movable | null = null;

  let shown: Persona | null = null;

  function isOpen(): boolean {
    return sessionStorage.getItem(closedKey) === null;
  }

  /**
   * A page declaring no persona holds nothing of the card.
   */
  function show(persona: Persona | null): void {
    if (persona && !movable) {
      root.append(build("style", { textContent: style }), card);

      movable = createMovable(card, {
        grip: () => header,
        name: "story",
        isKeptInView: true,
      });
    }

    shown = persona;
    name.textContent = persona?.name ?? null;
    story.textContent = persona?.story ?? null;
    card.hidden = persona === null || !isOpen();
    movable?.place();
  }

  function toggle(opening: boolean): void {
    if (opening) {
      sessionStorage.removeItem(closedKey);
    } else {
      sessionStorage.setItem(closedKey, "true");
    }

    show(shown);
  }

  function isOwn(path: readonly EventTarget[]): boolean {
    return includes(path, root.host) && !isOnShield(path);
  }

  /**
   * On a phone, the card hides much of the page, which its author goes on with
   * once the story is read. A finger scrolls by a press too.
   */
  function makeWay(): void {
    if (!card.hidden && isHandheld()) {
      toggle(false);
    }
  }

  listenOutside(isOwn, makeWay);

  globalThis.addEventListener(
    "wheel",
    (event) => {
      if (!isOwn(event.composedPath())) {
        makeWay();
      }
    },
    { capture: true, passive: true },
  );

  return {
    show,
    isOpen,
    toggle,
  };
}
