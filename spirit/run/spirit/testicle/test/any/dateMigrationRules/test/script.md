# The date migration rules module

goal/G49.59, Andy 2026-12-09 13:08: *"lets take out the migration and data-rescue. go!"*. Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a script that names the migration of times, the helper that reads old texts or the copy kept before the dates, in its code and not a comment, is red on *"no script names the migration of times, its helper of old texts, or its copy"*; a test that names one is red too; a run with no script is red.
- On the tree it is red until the migration, its helper, its tests and the copy's name are gone from every script.

## What its test must try to break

A name in a comment taken for code; a test left out of the judging; a run with nothing to judge passing.
