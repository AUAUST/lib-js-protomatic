import { expect, onTestFinished, test } from "vitest";

import { runIn } from "#tests/helpers/runIn.ts";
import { startProject } from "#tests/helpers/startProject.ts";

async function serve(folder = "design/comments") {
  const project = await startProject({
    folder,
    server: {
      cors: {},
    },
  });

  onTestFinished(() => project.stop());

  return project;
}

test("a server moved since the last Send is asked where it now runs, once a page of it is open", async () => {
  const first = await serve();

  await fetch(new URL("@protomatic/send", first.address), {
    method: "POST",
    headers: {
      "origin": new URL(first.address).origin,
      "content-type": "application/json",
    },
    body: "{}",
  });

  await first.close();

  const second = await serve(first.folder);

  const reload = () => runIn()("reload", first.folder);

  await expect(reload()).rejects.toThrow(
    /is it running\? One running at another address is found once a page/u,
  );

  const page = new AbortController();

  await fetch(new URL("@protomatic/stream", second.address), {
    signal: page.signal,
  });

  page.abort();

  expect((await reload()).stdout).toContain("No page to reload");
});
