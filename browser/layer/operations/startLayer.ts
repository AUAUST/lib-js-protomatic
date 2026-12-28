import { createBar } from "../../bar/index.ts";
import { createCommenting } from "../../commenting/index.ts";
import { watchPage } from "../../elements/index.ts";
import { createHost } from "../../host/index.ts";
import { createPageMovables } from "../../placing/index.ts";

export function startLayer(address: string): void {
  const host = createHost();

  const pageMovables = createPageMovables();

  const bar = createBar(host);

  const commenting = createCommenting(host, bar, address);

  watchPage(() => {
    pageMovables.refresh();
    commenting.refresh();
  });

  pageMovables.refresh();
}
