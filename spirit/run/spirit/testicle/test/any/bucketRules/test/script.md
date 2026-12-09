# The bucket rules module

goal/G49.61, box v10 (Andy, 2026-12-09: *"every fucking search must return the fullest bucket possible, VERY SIMPLE"*). Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a script that seats every row it is offered keeps *"it seats every row a search offers its bucket, the words only ranking"*; one that seats a row only under `if (score > 0)`, or that returns or continues before the seat when the score is not above 0, is red on it; one that leaves out a row too big for its answer (a size, no score) keeps it.

## What its test must try to break

A drop written another way that the rule does not read (it reads the code, not a run); a row too big for its answer taken for a dropped score.
