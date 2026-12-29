---
"@auaust/protomatic": patch
---

- Add the `protomatic` Vite plugin, loading a layer in every page of a development server and saving its comments in a folder of the project
- Add picking an element of the page by pointer, keys or touch
- Add writing, listing and removing comments, kept in the page until the server confirms them
- Add reactions, marking an element as good or bad, on a subject and for a precise point, in a few presses
- Add moving the panels of the layer, and those a page marks with `data-protomatic-movable`
- Add the outcome of Send, and the count of comments whose element does not show
- Add the state of the page to each comment, and `window.protomatic` for a project to add its own facts
- Add loading the layer in a page with no build, from the development server's `/@protomatic/overlay.js`
- Add the version and commit the layer was built from, in `data-build` on its `protomatic-layer` element
