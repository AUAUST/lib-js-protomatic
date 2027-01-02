import { map } from "@auaust/toolkit/array";

import { readPersona } from "#page/authoring/visits";
import { personaKey } from "#page/authoring/visits/constants";
import { createStoryCard } from "#page/features/trying/factories/createStoryCard.ts";
import { isHandheld } from "#page/interface/placing";
import type { PersonaCause } from "#exchange";
import type { BarAction } from "#page/features/bar";
import type { Switcher } from "#page/features/trying/apis";

export function createPersonaSwitcher(root: ShadowRoot): Switcher {
  const card = createStoryCard(root, () => void tell("restart"));

  let told: string | null = null;

  function tell(cause: PersonaCause): void {
    const persona = readPersona();

    told = persona?.name ?? null;
    card.show(persona);

    if (persona) {
      queueMicrotask(() => {
        globalThis.protomatic?.applyPersona?.(persona, cause);
      });
    }
  }

  function refresh(): void {
    if ((readPersona()?.name ?? null) !== told) {
      tell("load");
    }
  }

  function choose(name: string): void {
    sessionStorage.setItem(personaKey, name);

    if (name !== told) {
      tell("choice");
    }

    if (isHandheld()) {
      card.toggle(true);
    }
  }

  function listChoices(): readonly BarAction[] {
    const isOpen = card.isOpen();

    return [
      ...map(globalThis.protomatic?.personas ?? [], ({ name, story }) => {
        return {
          id: `persona:${name}`,
          text: name,
          title: story,
          isChosen: name === told,
          run: () => void choose(name),
        };
      }),
      {
        id: "restart",
        text: "Restart",
        title: "Starts over as the same persona",
        run: () => void tell("restart"),
      },
      {
        id: "story",
        text: isOpen ? "Hide the story" : "Show the story",
        run: () => void card.toggle(!isOpen),
      },
    ];
  }

  return {
    refresh,
    actions() {
      const persona = readPersona();

      return persona
        ? [
            {
              id: "persona",
              text: `Persona: ${persona.name}`,
              actions: listChoices,
            },
          ]
        : [];
    },
  };
}
