import { find, findIndex, first, map, some } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { variantParameter } from "#exchange/constants";
import { choiceNames } from "#notes/constants";
import { listVariants, readVariant } from "#page/authoring/visits";
import { variantBeforeKey } from "#page/authoring/visits/constants";
import { choiceTones } from "#page/features/trying/constants";
import { createScrollKeeper } from "#page/features/trying/factories/createScrollKeeper.ts";
import { listVerdicts } from "#page/features/trying/operations/listVerdicts.ts";
import { variantFor } from "#page/features/trying/operations/variantFor.ts";
import { readShortcut } from "#page/reading/host";
import type { Variant } from "#exchange";
import type { BarAction, BarStatus } from "#page/features/bar";
import type { VariantSwitcher } from "#page/features/trying/apis";
import type { TryingOptions } from "#page/features/trying/types";

function addressOf(name: string): string {
  const address = new URL(location.href);

  address.searchParams.set(variantParameter, name);

  return address.href;
}

function nameInAddress(name: string): void {
  history.replaceState(history.state, "", addressOf(name));
}

export function createVariantSwitcher({
  verdicts,
  onVariant,
}: TryingOptions): VariantSwitcher {
  let told: string | null = null;

  const scroll = createScrollKeeper();

  let drawn: Promise<void> = toPromise(undefined);

  /**
   * A page moving on by script may have dropped it from the address.
   */
  function readShown(): Variant | null {
    const variants = listVariants();

    return (
      readVariant() ??
      find(variants, ({ name }) => name === told) ??
      first(variants) ??
      null
    );
  }

  function placeShown(): number {
    const shown = readShown();

    return findIndex(listVariants(), ({ name }) => name === shown?.name);
  }

  function refresh(): void {
    const shown = readShown();

    if (shown && readVariant() === null) {
      nameInAddress(shown.name);
    }

    if ((shown?.name ?? null) === told) {
      return;
    }

    const before = told;

    told = shown?.name ?? null;
    onVariant?.();

    if (!shown) {
      return;
    }

    if (before !== null) {
      sessionStorage.setItem(variantBeforeKey, before);
      scroll.read();
    }

    const drawing: Promise<void> = toPromise(undefined)
      .then(() => {
        return globalThis.protomatic?.applyVariant?.(shown);
      })
      .catch(reportError)
      .then(() => {
        if (drawing === drawn) {
          scroll.restore();
        }

        onVariant?.();
      });

    drawn = drawing;
  }

  function show(name: string): Promise<void> {
    const variants = listVariants();

    if (some(variants, (variant) => variant.name === name)) {
      nameInAddress(name);
      refresh();
    }

    return drawn;
  }

  function takeKey(event: KeyboardEvent): boolean {
    const name = variantFor(readShortcut(event) ?? "", placeShown());

    const isDeclared = some(listVariants(), (variant) => variant.name === name);

    if (isDeclared && name && !event.repeat) {
      void show(name);
    }

    return isDeclared;
  }

  function status(): BarStatus | null {
    const shown = readShown();

    return shown
      ? {
          text: `variant ${shown.name}`,
          isAlert: false,
          sign: String(placeShown() + 1),
        }
      : null;
  }

  function listLinks(): readonly BarAction[] {
    return map(listVariants(), ({ name, principle }, index) => {
      const verdict = verdicts?.on(name);

      return {
        id: name,
        text: `${name}: ${principle}${verdict ? ` — ${choiceNames[verdict]}` : ""}`,
        ...(verdict && { tone: choiceTones[verdict] }),
        isChosen: name === told,
        address: addressOf(name),
        ...(index < 9 && { shortcut: String(index + 1) }),
        run: () => void show(name),
      };
    });
  }

  return {
    refresh,
    show,
    status,
    takeKey,
    actions() {
      const shown = readShown();

      return shown
        ? [
            {
              id: "variant",
              text: `Variant: ${shown.name}`,
              title: shown.principle,
              isPrimary: true,
              ...(listVariants().length > 1 && { shortcut: "← →" }),
              actions: () => {
                return [
                  ...listLinks(),
                  ...(verdicts ? listVerdicts(verdicts, shown.name) : []),
                ];
              },
            },
          ]
        : [];
    },
  };
}
