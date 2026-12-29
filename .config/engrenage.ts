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
  extensions: ["@auaust/extendo", "@auaust/toolkit"],
  environments: {
    src: {
      dirs: ["src"],
      execution: { globals: "node", syntax: 24 },
    },
    contract: {
      preset: "src",
      dirs: ["contract"],
      execution: {
        globals: "isomorphic",
        syntax: "2026-12",
        apis: ["url", "encoding"],
      },
    },
    browser: {
      preset: "src",
      dirs: ["browser"],
      execution: { globals: "browser", syntax: "2026-12" },
    },
    injectedPage: {
      preset: "src",
      dirs: ["injected/page"],
      execution: { globals: "browser", syntax: "2026-12" },
    },
    injectedSession: {
      preset: "src",
      dirs: ["injected/session"],
      execution: { globals: "node", syntax: 24 },
    },
  },
  src: {
    dirs: ["src", "contract"],
    roles: [plugins],
    structure: {
      purpose: "The package: what page and server agree on; the plugin, the browser an agent drives, and the instructions contributed to agents.",
      layers: ["contract", "*"],
      relation: "isolated",
    },
  },
  bin: {
    structure: {
      purpose: "The `protomatic` program a project runs.",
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
      "./injected/*.js": "dist/injected/*.js",
      "./metalbrain/skills/*.md": "data/metalbrain/skills/*.md",
    },
  },
  agents: {
    preferred: ["claude"],
    attribution: false,
  },
});
