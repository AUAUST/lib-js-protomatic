import type { ProjectFacts } from "../contract/exchange/index.ts";

declare global {
  interface Window {
    protomatic?: ProjectFacts;
  }
}
