import { createCommentClient } from "./client/index.ts";
import { createControl } from "./control/index.ts";
import {
  describeElement,
  findElement,
  watchPage,
  type ElementRecord,
} from "./elements/index.ts";
import { createHost, isAttached } from "./host/index.ts";
import { createOutline } from "./outline/index.ts";
import { createPicker } from "./picker/index.ts";

const script = document.currentScript;

function start(address: string): void {
  const host = createHost();

  const outline = createOutline(host.root);

  let picked: ElementRecord | null = null;

  let known: Element | null = null;

  const picker = createPicker(host, {
    onToggle(picking) {
      control.showPicking(picking);
    },
    onPick(element) {
      picked = describeElement(element);
      known = element;
      outline.show(element);
    },
  });

  const control = createControl(
    host.root,
    createCommentClient(address),
    () => picker,
  );

  watchPage(() => {
    if (picked) {
      known = findElement(picked, known);
      outline.show(known);
    }
  });
}

if (script instanceof HTMLScriptElement && !isAttached()) {
  start(script.dataset.address ?? new URL(".", script.src).href);
}
