# Protomatic

What it takes to design interfaces with agents. Today it holds the foundation of its comment layer: a Vite plugin that loads a layer over the pages of a project in development, and saves comments in the project's own files. The layer shows how many comments there are, sends them, and picks an element of the page; writing a comment is not built yet.

## Set it up

```sh
pnpm add -D @auaust/protomatic
```

```ts
import { protomatic } from "@auaust/protomatic";

export default defineConfig({
  plugins: [protomatic({ folder: "design/comments" })],
});
```

`folder` is relative to Vite's root. The plugin runs in the development server only, so a build never holds the layer.

- **Pages Vite serves** need nothing else.
- **Pages another server renders** need nothing else either when they load `/@vite/client` from Vite, as its backend integrations do. The page's origin must be one `server.cors` allows; any other is refused.
- **Pages with no build** load the script, with the address to save to:

```html
<script
  src="overlay.js"
  data-address="http://localhost:4711/comments/"></script>
```

Without `data-address`, the layer saves beside the script's own address.

## Picking an element

| Input                  | Does                                                                     |
| ---------------------- | ------------------------------------------------------------------------ |
| `Alt+C`, or the button | Starts picking, or leaves it                                             |
| Pointer                | Selects the element under it, disabled buttons and shadow roots included |
| `↑` `↓`                | Selects the element around it, or goes back in                           |
| `←` `→`                | Selects its neighbour                                                    |
| Click, or `Enter`      | Picks the selected element; the page does not react                      |
| Touch                  | A tap selects, a second one picks; the arrows are buttons                |
| `Escape`               | Leaves                                                                   |

A picked element is found again after a redraw by its position, its text and the text around it. When only its position tells it from others alike, it counts as gone.

## What is saved

An agent reads the folder without this package.

| File            | Holds                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `comments.json` | `sessions`, `visits` and `comments`, three lists: a comment's `visit` is a visit's `id`, and a visit's `session` is a session's `id` |
| `sent.json`     | `at`, when the author last pressed Send. An agent waits for it, then deletes it                                                      |

## Saving to another server

| Request                | Does                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `GET comments`         | Answers what `comments.json` holds                                                         |
| `POST comments`        | Saves `{ comment, visit, session }`, replacing those with the same `id`                    |
| `DELETE comments/<id>` | Removes a comment, and the visits and sessions no comment needs any more                   |
| `POST send`            | Tells the agent the author is done                                                         |
| `GET version`          | Answers `{ commit, changed }`, the version of the code, or `null` outside a git repository |

## Tests

`pnpm build` runs the layer in Chrome. Set `CHROME_PATH` when it is not in its usual place.
