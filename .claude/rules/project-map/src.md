---
paths:
  - src/**
---

# Project map: src

```
src/  The package entry: the development plugin loading the layer in a project's pages and saving its comments.  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
├─ code  Tell which version of its code a project runs.
├─ comments  Keep the comments of a project, with the visits and sessions they were left in, in a folder it names.
├─ plugin  Load the layer in the pages a development server takes part in.
└─ requests  Answer the requests of the layer, for the origins the development server allows.
```
