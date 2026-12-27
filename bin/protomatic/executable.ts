#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";

// @debt no command chains, since extendo's `chain` takes `--next` even from the arguments of a forwarding command
await launch(async () => {
  const [
    { program },
    { chain },
    { defaultExtensions },
    { protomatic },
  ] = await Promise.all([
    import("@auaust/extendo"),
    import("@auaust/extendo/chain"),
    import("@auaust/extendo/extensions"),
    import("#bin/protomatic"),
  ]);

  return {
    program: program({ root: protomatic }),
    extensions: defaultExtensions.filter((extension) => extension !== chain),
  };
});
