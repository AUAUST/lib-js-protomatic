import { defineConfig } from "@auaust/engrenage/config";
import { role } from "@auaust/engrenage/roles";

const plugins = role({
  name: "plugins",
  purpose: "Plugins of the tools a project runs, one per module.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});

const scripts = role({
  name: "scripts",
  purpose: "Scripts built alone and loaded in a page, one per module.",
  effects: { evaluation: "effectful", invocation: "effectful" },
});

const sessions = role({
  name: "sessions",
  purpose: "Scripts given as text to the browser an agent drives, one per module, each built alone.",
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
    page: {
      preset: "src",
      dirs: ["page"],
      execution: { globals: "browser", syntax: "2026-12" },
    },
  },
  src: {
    dirs: ["src", "contract", "page"],
    roles: [plugins, scripts, sessions],
    structure: {
      purpose: "The package: what page and server agree on, what runs in a page, the plugin, the browser an agent drives, and the instructions of agents.",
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
      "./metalbrain/skills/*.md": "data/metalbrain/skills/*.md",
    },
  },
  agents: {
    preferred: ["claude"],
    attribution: false,
  },
});
