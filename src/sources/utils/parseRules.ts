import postcss, { type ChildNode, type Container } from "postcss";

import { filter, map } from "@auaust/toolkit/array";

import { createSelectorKey } from "#sources/utils/createSelectorKey.ts";
import { nestSelector } from "#sources/utils/nestSelector.ts";
import type { AuthoredRule, Declaration } from "#sources/types";

const conditional = new Set(["media", "supports", "container"]);

interface Surroundings {
  selector: string | null;
  written: string;
  conditions: readonly string[];
}

export interface ParsedSheet {
  rules: readonly AuthoredRule[];
  /**
   * The style sheets it imports, as it names them.
   */
  imports: readonly string[];
}

function isDeclaration(node: ChildNode): boolean {
  return (
    node.type === "decl" || (node.type === "atrule" && node.nodes === undefined)
  );
}

function readDeclarations(
  container: Container,
  first: number,
): readonly Declaration[] {
  return map(filter(container.nodes ?? [], isDeclaration), (node) => {
    return {
      line: (node.source?.start?.line ?? 1) + first - 1,
      text: node.toString().replaceAll(/\s+/gu, " "),
    };
  });
}

/**
 * The rules of a style sheet starting on line `first` of `file`.
 */
export function parseRules(
  text: string,
  file: string,
  first: number,
): ParsedSheet {
  const rules: AuthoredRule[] = [];

  const imports: string[] = [];

  function add(container: Container, around: Surroundings): void {
    const declarations = readDeclarations(container, first);

    if (around.selector !== null && declarations.length > 0) {
      rules.push({
        file,
        selector: around.written,
        key: createSelectorKey(around.selector),
        conditions: around.conditions,
        declarations,
      });
    }
  }

  function visit(container: Container, around: Surroundings): void {
    for (const node of container.nodes ?? []) {
      if (node.type === "rule") {
        const inside = {
          ...around,
          selector: nestSelector(around.selector, node.selector),
          written: node.selector.replaceAll(/\s+/gu, " "),
        };

        add(node, inside);
        visit(node, inside);
      } else if (node.type === "atrule" && node.name === "import") {
        const path = /["']([^"']+)["']/u.exec(node.params)?.[1];

        if (path !== undefined) {
          imports.push(path);
        }
      } else if (node.type === "atrule" && node.nodes !== undefined) {
        const inside = conditional.has(node.name)
          ? {
              ...around,
              conditions: [
                ...around.conditions,
                `@${node.name} ${node.params}`,
              ],
            }
          : around;

        add(node, inside);
        visit(node, inside);
      }
    }
  }

  visit(postcss.parse(text), {
    selector: null,
    written: "",
    conditions: [],
  });

  return { rules, imports };
}
