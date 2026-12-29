/// <reference types="vite/client" />
import type { ProjectFacts } from "#exchange";

declare global {
  var protomatic: ProjectFacts | undefined;
}
