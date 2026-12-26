---
"@auaust/protomatic": patch
---

- Add the `protomatic` Vite plugin, loading a layer in every page of a development server and saving its comments in a folder of the project
- Add picking an element of the page by pointer, keys or touch
- Add writing, listing and removing comments, kept in the page until the server confirms them
- Add the state of the page to each comment, and `window.protomatic` for a project to add its own facts
- Add `@auaust/protomatic/overlay.js`, the layer as a script for a page with no build
