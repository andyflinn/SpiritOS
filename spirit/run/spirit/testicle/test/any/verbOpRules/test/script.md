# The verb op rules module

goal/G49.49. Its test is `./script.js`; the module is `../script.js`.

Andy: *"multiplexing is shit compared to the table shapes in bundle etc... just because we didn't fix the fucked up ones
yet, doesn't mean you have to ADD MORE FUCKED UP MULTIPLEXERS...."*, *"WSL, ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE
GO MOTHERFUCKING FIX THEM ALL....."*

## Requirements

- No verb takes an argument `op`: a branch's verb files, the `.json` files with a `request` beside its `script.js`, are
  judged; given a branch's script or a verb file, that one, and given nothing, the tree, each offender red under its
  branch's script.
- No verb gets and sets in one (Andy, 2026-12-07): a request wholly optional, whose reply holds a field the request names,
  is red under its branch's script, `preferences` and `debug` the two it finds; a request with a required field, or a
  reply that echoes none, is not taken for it.
- A script with no verb file beside it is told nothing; a tree with no verb file is red.
- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.

## What its test must try to break

A verb with an op passed; a verb without one failed; an argument merely beginning with op taken for it.
