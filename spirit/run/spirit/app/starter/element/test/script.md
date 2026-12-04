# spirit/app/starter/element/script.js

The smallest app of the new shape (goal/G43.27; Andy: "cw, you bring deskClient and ... into spirit/app/ under
their old names, do the backup as well (and fix it) and starter as well"). Its test is `./starter.js`: the browser file
run in node on a bare window, the node's branch a stand-in that answers `node.card`.

## Requirements

1. **One element**: `spirit.required.spirit.app.starter.element.create(container, opts)`, answering `{ destroy() }`.
2. **It asks its node once**: `node.card` through `spirit.readyPromise` and `spirit.callOutcome`, nothing else. It requires the node's interface (`spirit/script.js` since goal/G49.23, goal/G47.1: every element requires the interfaces it needs), nothing more.
3. **It shows what the card says**: the node's name and its description, each in its own row, in the container.
4. **A refusal is said, not swallowed**: a card that does not come back draws a `refused` row with the error.
5. **Destroy empties its container**, and an answer that comes after it draws nothing.
6. **Its `manifest.json` is the app shape** (goal/G49.32: flat, as spirit/type/object/manifest/script.js has it; what kind of app it is, its folders say): label `Starter`, not intrinsic; icon, label and intrinsic alone, its
   description gone (the box: *"starter will lose it's description"*); its face `element/script.js`; `spirit.isAppPath` takes it, no
   `starter.json` left; no `server/script.js` and no `cgi/script.js`, so the node starts nothing for it.

## What its test must try to break

- An element that asks for more than the card, or asks twice.
- A card drawn without its name or its description.
- A refusal that draws nothing.
- A destroyed starter that draws a late answer.
- A manifest that makes it intrinsic or gives it a server.
