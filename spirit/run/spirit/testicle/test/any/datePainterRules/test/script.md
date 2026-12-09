# The date painter rules module

goal/G49.59, box v21, *"(3) an element paints a time only through the one shared painter, a new helper spirit/time/script.js: local(ms) for a person (no toLocale elsewhere, no own time text)"*. Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- It says red until spirit/time/script.js is there and hands out `local`.
- On a planted run, a script with no toLocale call keeps *"a script paints a time only through the one shared painter, spirit/time/script.js local(ms)"*; one that calls toLocaleString, toLocaleDateString or toLocaleTimeString in its code (not in a comment) is red on it; the helper itself may call them.

## What its test must try to break

A toLocale call in a comment taken for a call; the helper itself judged as a breaker.
