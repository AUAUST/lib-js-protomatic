---
"@auaust/protomatic": patch
---

- Change `protomatic check` to measure each comment on whichever open page shows it, one behind a password included
- Change `protomatic check` to reload first the open pages an edit left stale, keeping what is being written in the layer
- Add `protomatic reload`, reloading every open page and waiting up to 10 s for each to be back
- Fix `protomatic check` telling a password page as the step, and its elements as not showing: restart the development server after upgrading
