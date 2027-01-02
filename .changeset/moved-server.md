---
"@auaust/protomatic": patch
---

- Fix `check` and `reload` not finding a development server moved to another address since the last Send: opening a page of it is enough
- Change `check` and `reload` to tell a network the machine left, and a sandbox forbidding the connection, with what to do
