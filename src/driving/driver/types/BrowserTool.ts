import type { BrowserContextOptions, LaunchOptions } from "playwright-core";

import type { ToolParameters } from "#driving/driver/types/ToolParameters.ts";

/**
 * What the browser tool exposes of itself, at the release it is pinned to.
 */
export interface BrowserTool {
  parseArgs(parameters: readonly string[]): ToolParameters;
  /**
   * Merges the configuration files, environment and parameters of a session.
   */
  resolveCLIConfigForCLI(
    profiles: string,
    session: string,
    parameters: object,
  ): Promise<{
    browser: {
      browserName?: "chromium" | "firefox" | "webkit";
      launchOptions?: LaunchOptions;
      contextOptions?: BrowserContextOptions;
      initScript?: readonly string[];
      initPage?: readonly string[];
    };
  }>;
  /**
   * Runs a command, ending the process where it fails.
   */
  run(parameters: readonly string[]): void;
}
