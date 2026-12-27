#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";

await launch(async () => {
  const { protomatic } = await import("#bin/protomatic");

  return { program: protomatic };
});
