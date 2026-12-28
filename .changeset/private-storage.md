---
"@auaust/protomatic": patch
---

- Add `privateStorage`, the storage keys of a page never kept beside a comment, each exact or a beginning ending in `*`; reports, `step` and `check` name those left out
  Migrate: States kept before a key is named still hold it: delete the folder `states` names in `sources.json`, in Vite's cache folder
