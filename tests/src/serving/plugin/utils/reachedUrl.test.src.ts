import { expect, test } from "vitest";

import { reachedUrl } from "#serving/plugin/utils/reachedUrl.ts";

const local = ["https://localhost:5173/"];

const network = ["https://192.168.1.5:5173/"];

const urls = {
  local,
  network,
  networkInterfaceNames: [],
};

test("a server bound to one address is reached there, whatever its certificate names", () => {
  expect(reachedUrl(urls, "192.168.1.5")).toBe(network[0]);

  expect(reachedUrl({ ...urls, local: [] }, "192.168.1.5")).toBe(network[0]);
});

test("a server listening on its own machine is reached there", () => {
  expect(reachedUrl(urls, true)).toBe(local[0]);

  expect(reachedUrl({ ...urls, network: [] }, undefined)).toBe(local[0]);
});

test("a server telling no address is reached at none", () => {
  expect(reachedUrl(null, true)).toBeNull();
});
