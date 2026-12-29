import { map } from "@auaust/toolkit/array";

import { createPersonaSwitcher } from "#page/features/trying/factories/createPersonaSwitcher.ts";
import { createVariantSwitcher } from "#page/features/trying/factories/createVariantSwitcher.ts";
import { watchDeclaration } from "#page/features/trying/operations/watchDeclaration.ts";
import type { Bar, BarAction } from "#page/features/bar";
import type { Verdicts } from "#page/features/commenting";
import type { Trying } from "#page/features/trying/apis";
import type { LayerHost } from "#page/reading/host";

/**
 * `onVariant` is told as another variant is chosen, and once the page drew it.
 */
export function createTrying(
  { root, onKey }: LayerHost,
  bar: Bar,
  verdicts: Verdicts,
  onVariant: () => void,
): Trying {
  const personas = createPersonaSwitcher(root);

  const variants = createVariantSwitcher(verdicts, onVariant);

  function declaredActions(): readonly BarAction[] {
    return map(globalThis.protomatic?.actions ?? [], (action) => {
      const { label, isPrimary = false } = action;

      return {
        id: `action:${label}`,
        text: label,
        isPrimary,
        run() {
          queueMicrotask(() => void action.run());
        },
      };
    });
  }

  function refresh(): void {
    personas.refresh();
    variants.refresh();
    bar.refresh();
  }

  bar.extend({
    status: variants.status,
    actions: () => {
      return [
        ...personas.actions(),
        ...variants.actions(),
        ...declaredActions(),
      ];
    },
  });

  onKey(variants.takeKey);
  globalThis.addEventListener("popstate", refresh);
  watchDeclaration(refresh);
  refresh();

  return { refresh, showVariant: variants.show };
}
