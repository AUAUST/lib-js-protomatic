import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { createServer as createSecureServer } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

import { expect, onTestFinished, test } from "vitest";

import { isNumber, isPlainObject } from "@auaust/toolkit";
import { assign } from "@auaust/toolkit/object";

import { routes } from "#exchange/constants";
import { askServer } from "#foundation/calls";
import { describeRefusal } from "#foundation/calls/utils/describeRefusal.ts";

const run = promisify(execFile);

async function listen(server: Server): Promise<number> {
  await new Promise<void>((done) => {
    server.listen(0, done);
  });

  onTestFinished(() => {
    server.close();
    server.closeAllConnections();
  });

  const address = server.address();

  return isPlainObject(address) && isNumber(address.port) ? address.port : 0;
}

function ask(address: string, patience: number): Promise<unknown> {
  return askServer(address, routes.check, { patience });
}

test(
  "a certificate refused is told as such, with what to do",
  { timeout: 30_000 },
  async () => {
    const folder = await mkdtemp(join(tmpdir(), "protomatic-"));

    onTestFinished(() => rm(folder, { recursive: true }));

    const [key, cert] = [join(folder, "key.pem"), join(folder, "cert.pem")];

    await run("openssl", [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-days",
      "2",
      "-subj",
      "/CN=localhost",
      "-keyout",
      key,
      "-out",
      cert,
    ]);

    const port = await listen(
      createSecureServer({
        key: await readFile(key),
        cert: await readFile(cert),
      }),
    );

    await expect(ask(`https://localhost:${port}/`, 5000)).rejects.toThrow(
      /its certificate is refused .+ trust the authority/u,
    );
  },
);

test("a server is told as absent only when nothing answers", async () => {
  const silent = createServer(() => {});

  const address = `http://localhost:${await listen(silent)}/`;

  await expect(ask(address, 100)).rejects.toThrow(
    "did not answer within 0.1 s",
  );

  silent.closeAllConnections();

  await new Promise((done) => {
    silent.close(done);
  });

  await expect(ask(address, 5000)).rejects.toThrow("is it running?");
});

test.for([
  ["EPERM", /forbids the connection to .+ sandbox/u],
  ["EHOSTUNREACH", /changed networks .+ Restart the server/u],
] as const)(
  "a connection failing by %s is told with its cause and what to do",
  ([code, told]) => {
    const error = new TypeError("fetch failed", {
      cause: assign(new Error(`connect ${code}`), { code }),
    });

    expect(describeRefusal(error, "https://172.20.10.2:5173/", 100)).toMatch(
      told,
    );
  },
);
