# The verb op rules module

Its test is `./script.js`; the module is `../script.js`.

A verb that multiplexes on an `op` argument is illegal.

## Requirements

- No verb takes an argument `op`: a branch's verb files, the `.json` files with a `request` beside its `script.js`, are
  judged; given a branch's script or a verb file, that one, and given nothing, the tree, each offender red under its
  branch's script.
- A verb whose request holds optional arguments, and whose reply echoes one, is not judged: optional arguments in a request or reply type are allowed; only an argument named `op` is judged.
- A script with no verb file beside it is told nothing; a tree with no verb file is red.
- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.

## What its test must try to break

A verb with an op passed; a verb without one failed; an argument merely beginning with op taken for it.
