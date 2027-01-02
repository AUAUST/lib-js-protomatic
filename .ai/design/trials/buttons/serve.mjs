// Serves the trial of the buttons on the local network, its comments laid anew at each
// start, on the address first opened: a comment belongs to the page at its address.
// `node .ai/design/trials/buttons/serve.mjs`, after `pnpm build`.
import { execFile } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

import { createServer } from "vite";

const root = import.meta.dirname;

const repository = join(root, "../../../..");

const { protomatic } = await import(join(repository, "dist/index.mjs"));

const folder = await mkdtemp(join(tmpdir(), "protomatic-buttons-"));

let laid;

const local = "http://localhost:5199/";

const server = await createServer({
  root,
  configFile: false,
  cacheDir: join(folder, "cache"),
  server: {
    host: true,
    port: 5199,
    strictPort: true,
  },
  plugins: [
    {
      name: "lay-comments",
      configureServer({ middlewares }) {
        middlewares.use("/", async ({ url, headers }, _, next) => {
          if (url === "/") {
            laid ??= layComments(`http://${headers.host}/`);

            await laid;
          }

          next();
        });
      },
    },
    protomatic({ folder: join(folder, "comments") }),
  ],
});

async function post(path, body) {
  const response = await fetch(new URL(`@protomatic/${path}`, local), {
    method: "POST",
    headers: {
      "origin": new URL(local).origin,
      "content-type": "application/json",
    },
    body: JSON.stringify(body ?? {}),
  });

  if (!response.ok) {
    throw new Error(`${path}: ${response.status} ${await response.text()}`);
  }
}

function say(tag, text) {
  return {
    tag: ["Comment", tag],
    text,
    changed: new Date().toISOString(),
  };
}

async function save(
  address,
  id,
  [tag, path, text, heading],
  entries,
  more = {},
) {
  await post("comments", {
    comment: {
      id,
      visit: "visit",
      page: "/",
      changed: new Date().toISOString(),
      draft: false,
      element: {
        name: text,
        tag,
        path,
        customElement: null,
        heading,
        text,
        around: "",
      },
      entries,
      ...more,
    },
    visit: {
      id: "visit",
      session: "session",
      address,
      title: "Atelier Morand",
    },
    session: {
      id: "session",
    },
  });
}

async function answer(id, state, note) {
  await promisify(execFile)(process.execPath, [
    join(repository, "dist/bin/protomatic.mjs"),
    ...[
      "answer",
      join(folder, "comments"),
      id,
      "--state",
      state,
      "--note",
      note,
    ],
  ]);
}

const places = {
  title: ["h1", "main > h1", "Bowls thrown by hand", null],
  lede: [
    "p",
    ".lede",
    "Each one is turned, glazed and fired in our workshop, in small series.",
    "Bowls thrown by hand",
  ],
  about: [
    "p",
    ".about",
    "Iron glaze, 18 cm. Holds a soup for one.",
    "Ember bowl",
  ],
  price: ["p", ".price", "CHF 64", "Ember bowl"],
  order: ["button", ".order", "Order this bowl", "Ember bowl"],
  second: ["h2", ".second", "Lagoon plate", "Ember bowl"],
  stock: ["p", ".stock", "Three left from the autumn firing.", "Lagoon plate"],
  delivery: [
    "p",
    ".delivery",
    "Sent within three days, wrapped in straw paper.",
    "Lagoon plate",
  ],
};

async function layComments(address) {
  const judged = [
    say("Confident", "The title is too large, it pushes the photo out of view"),
    say("Unsure", "Maybe a lighter weight?"),
    say("Later", "Try a serif with more contrast"),
  ];

  await save(address, "title", places.title, judged);

  await save(address, "price", places.price, [
    say("Confident", "Show the price before the description"),
  ]);

  await save(address, "about", places.about, [
    say("Confident", "The size belongs in a table"),
  ]);

  await save(address, "order", places.order, [
    say("Unsure", "Green reads as already done"),
  ]);

  await save(address, "second", places.second, [
    say("Confident", "Shared by every product page"),
    say("Code", "Load the name from the shop"),
  ]);

  await save(address, "stock", places.stock, [
    { ...say("Confident", "Warm, keep this tone"), tag: ["Good"] },
  ]);

  await post("send");

  await answer("title", "done", "Title down to 38 px, regular weight kept");

  const replied = new Date().toISOString();

  await save(address, "title", places.title, judged, {
    changed: replied,
    replies: [
      {
        tag: ["Comment", "Confident"],
        text: "Better, but the lines are now too tight",
        changed: replied,
      },
    ],
  });

  await post("send");

  await answer(
    "title",
    "done",
    "Line height up to 1.1, the photo shows whole at 390 px",
  );

  await answer(
    "price",
    "awaiting",
    "Before the description, or beside the name of the bowl?",
  );

  await answer("about", "taken", "");

  await answer("second", "passed-on", "For the theme, as every page draws it");

  await answer("stock", "done", "Kept");

  await save(address, "lede", places.lede, [
    say("Confident", "Cut this to one line"),
  ]);

  await save(
    address,
    "delivery",
    places.delivery,
    [say("Unsure", "Straw paper: is it")],
    { draft: true },
  );
}

await server.listen();

server.printUrls();

console.log(
  "Open the Network address on a phone of the same Wi-Fi. Ctrl+C ends the trial.",
);
