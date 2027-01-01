import type { openBrowser } from "#tests/helpers/openBrowser.ts";

type Browser = Awaited<ReturnType<typeof openBrowser>>;

/**
 * Makes a page a phone's, and answers what opens a keyboard of a height over it,
 * which Chrome only has on a phone, or closes it with 0.
 */
export async function holdPhone(
  page: Awaited<ReturnType<Browser["openPage"]>>,
  { width = 390, height = 760 }: { width?: number; height?: number } = {},
): Promise<(height: number) => Promise<void>> {
  await page.call("Emulation.setTouchEmulationEnabled", { enabled: true });

  await page.call("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: true,
  });

  return (covered) => {
    return page.evaluate(
      `(() => { Object.defineProperty(visualViewport, "height", { configurable: true, value: ${height - covered} }); visualViewport.dispatchEvent(new Event("resize")); })()`,
    );
  };
}
