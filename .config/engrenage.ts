import { defineConfig } from "@auaust/engrenage/config";

export default defineConfig({
  preset: "library",
  visibility: "private",
  environments: {
    src: {
      execution: { syntax: "2026-12" },
    },
  },
  agents: {
    preferred: ["claude"],
    attribution: false,
  },
});
