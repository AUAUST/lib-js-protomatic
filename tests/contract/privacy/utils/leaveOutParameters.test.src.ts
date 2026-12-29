import { expect, test, vi } from "vitest";

import { leaveOutParameters } from "#privacy";

test.each([
  ["https://a.test/o?key=1&b=2#c", "https://a.test/o?b=2#c"],
  ["https://a.test/o?b=2&key=1&token=3", "https://a.test/o?b=2"],
  ["https://a.test/o?key=1&token=3&b=2", "https://a.test/o?b=2"],
  ["/login?to=%2Fo%3Fkey%3D1%26b%3D2&key=1", "/login?to=%2Fo%3Fb%3D2"],
  ["/o?customer%5Bemail%5D=a&monkey=1", "/o?monkey=1"],
  ["/o#key=1", "/o"],
  ["#key", "#key"],
])("private parameters leave %s", (address, kept) => {
  const onLeftOut = vi.fn();

  expect(
    leaveOutParameters(
      { address: [address] },
      ["key", "token", "customer[*"],
      onLeftOut,
    ),
  ).toEqual({ address: [kept] });

  expect(onLeftOut.mock.calls.length > 0).toBe(address !== kept);
});
