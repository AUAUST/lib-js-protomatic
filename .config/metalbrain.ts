import { defineMetalbrainConfig } from "@auaust/engrenage/metalbrain";

export default defineMetalbrainConfig.at(import.meta.url)({
  claudeLocalPorts: true,
  github: {
    labels: {
      "Agents": "The instructions Protomatic contributes: the designer skill and the live agent.",
      "CLI": "Commands: their arguments, output and process handling.",
      "Comments": "What a comment holds: its format, storage, states, tags and privacy.",
      "Declarations": "What a project declares to Protomatic: options, scales, personas and actions.",
      "Dependencies": "Dependencies and their upgrades.",
      "Documentation": "Public documentation: README and JSDoc.",
      "Driver": "The browser an agent drives, its steps, measures and checks.",
      "Layer": "What is drawn over a page: handle, bar, menus, picking, marks and panels.",
      "Linting": "Lint rules, types and conventions, other than structure boundaries.",
      "Live loop": "A Send and its answer: sorting, waiting, answering and telling the page.",
      "Packaging": "Build outputs, entries and exports, and the packed package.",
      "Release": "Changesets, versions, changelogs and publishing workflows.",
      "Reports": "What an agent is told of comments, remarks, edits and the places to edit.",
      "Server": "The plugin and the requests a development server answers.",
      "Structure": "Namespaces, domains, shared contracts, project maps and import boundaries.",
      "Tests": "The test suites, browser runs included, their helpers and fixtures.",
    },
  },
  compass: "Protomatic is a tool to design interfaces with agents, from nothing at all to a tuned website: the method, the skill an agent designs by, and the parts a person judges with, comments left on the page itself first of all. It serves any project, whatever it sells and whatever it is built with, so it assumes no framework in the pages it is laid over and holds nothing of the project designed: its content, comments and decisions stay there. It never reaches a site's visitors. It grows from what a design round has proved, never ahead of it.",
});
