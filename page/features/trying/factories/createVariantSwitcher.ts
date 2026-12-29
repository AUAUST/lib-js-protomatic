import { at, find, findIndex, first, map, some } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { toNumber } from "@auaust/toolkit/number";

import { choiceNames } from "#notes/constants";
import { readVariant } from "#page/authoring/visits";
import {
  variantBeforeKey,
  variantParameter,
} from "#page/authoring/visits/constants";
import { choiceTones } from "#page/features/trying/constants";
import { createScrollKeeper } from "#page/features/trying/factories/createScrollKeeper.ts";
import { listVerdicts } from "#page/features/trying/operations/listVerdicts.ts";
import { readShortcut } from "#page/reading/host";
import type { Variant } from "#exchange";
import type { BarAction, BarStatus } from "#page/features/bar";
import type { Verdicts } from "#page/features/commenting";
import type { VariantSwitcher } from "#page/features/trying/apis";

function addressOf(name: string): string {
  const address = new URL(location.href);

  address.searchParams.set(variantParameter, name);

  return address.href;
}

function nameInAddress(name: string): void {
  history.replaceState(history.state, "", addressOf(name));
}

function listVariants(): readonly Variant[] {
  return globalThis.protomatic?.variants ?? [];
}

export function createVariantSwitcher(
  verdicts: Verdicts,
  onShow: () => void,
): VariantSwitcher {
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
    onShow();

    if (!shown) {
      return;
    }

    if (before !== null) {
      sessionStorage.setItem(variantBeforeKey, before);
      scroll.read();
    }

    drawn = toPromise(undefined)
      .then(async () => {
        await globalThis.protomatic?.applyVariant?.(shown);

        if (before !== null) {
          scroll.restore();
        }
      })
      .catch(reportError)
      .then(onShow);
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
    const [, digit] = /^Digit(\d)$/u.exec(readShortcut(event) ?? "") ?? [];

    if (digit === undefined) {
      return false;
    }

    const name = digit === "0"
      ? sessionStorage.getItem(variantBeforeKey)
      : at(listVariants(), toNumber(digit) - 1)?.name;

    const isDeclared = some(listVariants(), (variant) => variant.name === name);

    if (isDeclared && name && !event.repeat) {
      void show(name);
    }

    return isDeclared;
  }

  function status(): BarStatus | null {
    const shown = readShown();

    const place = findIndex(listVariants(), ({ name }) => name === shown?.name);

    return shown
      ? {
          text: `variant ${shown.name}`,
          isAlert: false,
          sign: String(place + 1),
        }
      : null;
  }

  function listLinks(): readonly BarAction[] {
    return map(listVariants(), ({ name, principle }, index) => {
      const verdict = verdicts.on(name);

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
              actions: () => {
                return [...listLinks(), ...listVerdicts(verdicts, shown.name)];
              },
            },
          ]
        : [];
    },
  };
}
