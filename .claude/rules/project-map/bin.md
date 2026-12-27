---
paths:
  - bin/**
---

# Project map: bin

```
bin/  The `protomatic` program a project runs.  (global roles: tsconfig.json tsconfig.*.json executable.ts *.ts)
└─ protomatic  The commands of protomatic, each thin over `src` domains.
```

Commands: one directory per command group, whose `index.ts` declares it; the root group's `executable.ts` runs it and `actions/` holds one action module per command; any other module holds a command, several or a group, which a group's `index.ts` declares or loads.
