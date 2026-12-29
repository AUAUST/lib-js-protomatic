/// <reference types="vite/client" />
import type { ProjectDeclaration } from "#exchange";

declare global {
  var protomatic: ProjectDeclaration | undefined;
}
