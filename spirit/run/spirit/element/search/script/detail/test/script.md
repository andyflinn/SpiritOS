# spirit/element/search/script/detail/script.js

The script tab's file detail of testicle's face, an element of its own. It was `fileDetail` in `../element.js`. Its test: `./script.js`.

    spirit.required.spirit.element.search.script.detail.create(container, { script }) -> { destroy() }

## What it does

- **It loads its own parts**:
  testicle's `api.js` and its cache manager (`data.js`, which the page's one stream feeds), the suite search
  `spirit/element/search/suite/script.js` it draws with; its `module.exports` the loader places at
  `spirit.required.spirit.element.search.script.detail`. Mounted alone, on a page nothing else loaded them on, it has
  them. A node with no testicle refuses the interface; that refusal is never left unhandled.
- **Its box:** one `.testicle-detail` into its container, with a title line, a line for the own test, and the part below.
  It keeps what it holds inside: its overflow is not visible.
- **No script:** it draws its empty box, an empty title, and asks nothing.
- **A script:** the title line is the script's full path.
  Then `testicle.script.get` is asked for it, and below the title it shows either the error `script.get` gives (*"not a
  production script"*, *"no such file"*) and no search, or the suite search of that script (`search/suite.js` mounted with
  `{ script }`).
- **The own test, in red when missing**: asked of the fs branch (`statFile`), which answers from
  the disc, and asked again each time the fs branch's mirror of the tree changes that path; never judged from testicle's rows,
  which a page may drop when its store is full.
- **destroy()** stops its watch of the mirror, destroys the suite search it mounted, and leaves its container empty; an
  answer that arrives after it is ignored.

## What its test judges

On a scratch lab node with testicle on, the element loaded by itself on a page: it exists; with no script
the empty box and no ask; with a production script its title; a name that is no production script, the error below and no
search; a script planted with no own test under `spirit/app/testicle/temp/`, the only folder testicle sees in a lab tree, the
own test's name in red right under its title, the suite search below once `script.get` answered, the red name gone by itself
once that test is written; a script whose own test is there, nothing in that place; overflow
not visible; destroyed, an empty container.
