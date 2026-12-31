import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { afterEach, beforeEach, expect, test } from "vitest";

import { flatMap, from, map } from "@auaust/toolkit/array";
import { awaitAll, awaitAllSettled } from "@auaust/toolkit/async";

import { allowedOrigin, foreignOrigin } from "#tests/constants.ts";
import { startProject } from "#tests/helpers/startProject.ts";

let project: Awaited<ReturnType<typeof startProject>>;

beforeEach(async () => {
  project = await startProject();
});

afterEach(() => project.stop());

function submission(id: string, now = "Good") {
  return {
    comment: {
      id,
      visit: `visit-${id}`,
      now,
      draft: true,
    },
    visit: {
      id: `visit-${id}`,
      session: "session",
      title: "Page",
    },
    session: {
      id: "session",
      browser: "Chrome",
    },
  };
}

function send(
  path: string,
  method: string,
  body?: unknown,
  origin = allowedOrigin,
) {
  return fetch(new URL(`@protomatic/${path}`, project.address), {
    method,
    headers: { origin, "content-type": "application/json" },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
}

async function readComments() {
  return JSON.parse(
    await readFile(join(project.folder, "comments.json"), "utf-8"),
  );
}

test("a malformed body is refused on every route", async () => {
  const paths = [
    "comments",
    "tool/comments",
    "check",
    "errors",
    "reported",
    "measures/a",
    "states/a",
  ];

  const statuses = await awaitAll(
    flatMap(paths, (path) => {
      return map(["{", "{}"], async (body) => {
        const response = await fetch(
          new URL(`@protomatic/${path}`, project.address),
          {
            method: "POST",
            headers: {
              "origin": allowedOrigin,
              "content-type": "application/json",
            },
            body,
          },
        );

        return response.status;
      });
    }),
  );

  expect(new Set(statuses)).toEqual(new Set([400]));
});

test("comments are saved once each, with the visits and session they need", async () => {
  await awaitAll([
    send("comments", "POST", submission("a")),
    send("comments", "POST", submission("b")),
  ]);

  await send("comments", "POST", submission("a", "Better"));

  const saved = await readComments();

  expect(saved.sessions).toHaveLength(1);
  expect(saved.visits).toHaveLength(2);

  expect(saved.comments).toHaveLength(2);

  expect(saved.comments).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        id: "a",
        now: "Better",
        draft: true,
      }),
      expect.objectContaining({ id: "b" }),
    ]),
  );

  const { comment, ...context } = submission("a", "Best");

  const newer = {
    ...context,
    comment: { ...comment, changed: "2026-02" },
  };

  await send("comments", "POST", newer);

  await send("comments", "POST", submission("a", "Older"));

  await send("comments/a", "DELETE", { changed: "2026-01" });

  expect((await readComments()).comments).toContainEqual(newer.comment);

  await send("comments/a", "DELETE", { changed: "2026-03" });

  await send("comments", "POST", newer);

  expect(await readComments()).toMatchObject({
    visits: [{ id: "visit-b" }],
    comments: [{ id: "b" }],
  });
});

test("comments being saved as the server closes are all kept", async () => {
  await project.stop();

  const ids = from({ length: 30 }, (_, index) => String(index));

  const {
    promise: received,
    resolve: tellReceived,
  } = Promise.withResolvers<true>();

  let count = 0;

  project = await startProject({
    before: {
      name: "count-received",
      configureServer({ middlewares }) {
        middlewares.use((request, _, next) => {
          request.once("end", () => {
            count += 1;

            if (count === ids.length) {
              tellReceived(true);
            }
          });

          next();
        });
      },
    },
  });

  const saving = awaitAllSettled(
    map(ids, (id) => send("comments", "POST", submission(id))),
  );

  await received;

  await project.close();

  const { comments } = await readComments();

  expect(comments).toHaveLength(ids.length);

  await saving;
});

test("sending tells the agent waiting on the folder, and the page what it held", async () => {
  await send("comments", "POST", submission("a"));

  await send("send", "POST");

  expect(
    JSON.parse(await readFile(join(project.folder, "sent.json"), "utf-8")),
  ).toMatchObject({ at: expect.any(String) });

  expect(await (await send("comments", "GET")).json()).toMatchObject({
    sent: { a: expect.any(String) },
  });
});

test("an origin the server does not allow changes and receives nothing", async () => {
  const saving = await send("comments", "POST", submission("a"), foreignOrigin);

  const reading = await send("comments", "GET", undefined, foreignOrigin);

  expect([saving.status, reading.status]).toEqual([403, 403]);

  await expect(readdir(project.folder)).rejects.toThrow("ENOENT");
});

test("a file that cannot be read is kept as it is", async () => {
  await send("comments", "POST", submission("a"));

  const path = join(project.folder, "comments.json");

  await writeFile(path, "{ broken");

  expect((await send("comments", "POST", submission("b"))).status).toBe(500);
  expect(await readFile(path, "utf-8")).toBe("{ broken");
});

test("a page loads the layer from its HTML", async () => {
  const response = await fetch(project.address);

  expect(await response.text()).toContain("/@protomatic/overlay.js");
});

test("a production build holds nothing of it", async () => {
  const result = await project.build();

  expect(JSON.stringify(result)).not.toContain("protomatic/overlay");
  expect(JSON.stringify(result)).toContain("Ready");
});

test("a check tells the errors a page holds in itself, at their lines, and none where it is sound", async () => {
  await project.stop();

  project = await startProject({
    page: "",
    css: {
      transformer: "lightningcss",
    },
    server: {
      watch: {},
    },
  });

  const path = join(project.root, "index.html");

  function write({ style = "b { color: red }", script = "" } = {}) {
    return writeFile(
      path,
      `<!doctype html>
<style></style>
<style>
${style}
</style>
<script type="module">
${script}
</script>
<script src="/main.js"></script>`,
    );
  }

  async function check() {
    const response = await send("check", "POST", []);

    return JSON.parse(await response.text()).failures;
  }

  await write();

  await (await fetch(project.address)).text();

  await write({ script: "document.title = 'Edited';" });

  expect(await check()).toEqual([]);

  await write({ style: "b { color: red } } c {" });

  expect(await check()).toEqual([
    {
      message: expect.stringContaining("Invalid empty selector"),
      file: expect.stringMatching(/index\.html$/u),
      lines: [4],
    },
  ]);

  await write({ script: 'import "./nowhere.js";' });

  expect(await check()).toEqual([
    {
      message: expect.stringContaining("nowhere.js"),
      file: expect.stringMatching(/index\.html$/u),
      lines: [7],
    },
  ]);

  await write();

  expect(await check()).toEqual([]);
});
