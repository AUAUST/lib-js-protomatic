---
"@auaust/protomatic": patch
---

- Fix a step whose page leaves for another before it has loaded or while it is read, told by `check` as not opened and by `step` as an error: both name the page reached
- Fix `check` waiting 5 s for a page its author has left, and telling it as left out, while the browser keeps it to come back to
- Fix comments lost when the development server closes while they are being saved
