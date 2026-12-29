---
"@auaust/protomatic": patch
---

- Add `privateElements` and `privateParameters`, the elements whose text and the address parameters a comment never holds; reports name those left out
- Change the files a comment names to be told from Vite's root, without any path of the machine
- Add a `.gitignore` leaving out `sources.json`, `sent.json` and `reported.json` to the folder of the comments, unless it already holds one
  Migrate: Comments saved before still hold paths of the machine and what the page showed: remove them before tracking the folder
