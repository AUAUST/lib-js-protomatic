import type { ProjectFacts } from "../src/plugin/types/ProjectFacts.ts";

declare global {
  interface Window {
    protomatic?: ProjectFacts;
  }
}
