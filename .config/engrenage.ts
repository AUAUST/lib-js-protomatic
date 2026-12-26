import { defineConfig } from "@auaust/engrenage/config";
import { role } from "@auaust/engrenage/roles";

const plugins = role({
  name: "plugins",
  purpose: "Plugins of the tools a project runs, one per module.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

export default defineConfig({
  preset: "library",
  visibility: "private",
  environments: {
    src: {
      execution: { globals: "node", syntax: 24 },
    },
    browser: {
      preset: "src",
      dirs: ["browser"],
      execution: { globals: "browser", syntax: "2026-12" },
    },
  },
  src: {
    roles: [plugins],
    structure: {
      purpose: "The package entry: the development plugin loading the layer in a project's pages and saving its comments.",
    },
  },
  tests: {
    mirror: true,
    structure: {
      purpose: "Behavior tests of the package, its layer run in a real browser.",
    },
  },
  tooling: {
    structure: {
      purpose: "The project's tool configuration.",
    },
  },
  data: {
    exports: {
      "./overlay.js": "dist/browser/overlay.iife.js",
    },
  },
  agents: {
    preferred: ["claude"],
    attribution: false,
  },
});
