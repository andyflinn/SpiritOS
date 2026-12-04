# spirit/app/testicle/test/script-sibling-general.js

Testicle's own -general general test (goal/G47.1, box v143: *"its general tests there: spirit/app/testicle/test/script-sibling-general.js,
script-sibling-node.js and script-sibling-browser.js, each with a dumb test or two; in debug mode these are the only general
tests testicle sees"*). A `-sibling-` general test beside `spirit/app/testicle/script.js` (testicle.js before goal/G49.36): it judges `spirit/app/testicle/`
and below (`spirit/testicle/testModule/script.js`).

    node spirit/app/testicle/test/script-sibling-general.js [<script> ...]

Two tests a script: *it is a script on disc*, and *'use strict' heads it*, read as text (a broken script fails it). Given scripts, each is judged and its result reported for it (`test.forScript`), so a
run handed two names both; given none, every product script under `spirit/app/testicle/` (not its `test/` or `temp/`).

It is there for testicle's debug mode (`./testicle.md`): in it, the general tests testicle sees are this one and its two
siblings, beside the planted worlds' own. Its own test is `./testicle.js` (*"script-sibling-general.js, handed both broken scripts, names both"*).
