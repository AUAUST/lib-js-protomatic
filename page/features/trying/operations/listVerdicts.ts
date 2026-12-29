import { map } from "@auaust/toolkit/array";

import { choiceNames } from "#notes/constants";
import { choiceTones } from "#page/features/trying/constants";
import type { BarAction } from "#page/features/bar";
import type { Verdicts } from "#page/features/commenting";

/**
 * The verdicts to give on the variant shown, of this name.
 */
export function listVerdicts(
  verdicts: Verdicts,
  name: string,
): readonly BarAction[] {
  return map(["keep", "drop"] as const, (choice) => {
    const text = `${choiceNames[choice]} ${name}`;

    const isChosen = verdicts.on(name) === choice;

    return {
      id: `${choice}: ${name}`,
      text,
      title: isChosen ? "Takes it back" : "",
      tone: choiceTones[choice],
      isChosen,
      run: () => void verdicts.give(choice),
      aside: {
        text: "✎",
        label: `${text}, with a text`,
        run: () => void verdicts.write(choice),
      },
    };
  });
}
