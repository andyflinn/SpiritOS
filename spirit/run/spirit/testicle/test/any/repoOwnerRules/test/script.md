# spirit/testicle/test/any/repoOwnerRules — the repo's owner key

goal/G49.60, box v46, *who publishes*. Andy: *"git holds the public SpiritOS key of the repo owner (in spirit/repo/owner.json)"*, and only the owner's node writes and commits a `test/script.json`. Its test is `./script.js`.

## Requirements

- The general rule hands out `appliesTo`, `resource` none, `own` false, `forbids` and `checks`, like the other general rules.
- Its one check, titled *a committed test/script.json needs spirit/repo/owner.json, the owner's key*, is red when a `test/script.json` is committed and `spirit/repo/owner.json` is missing from the repository, and green when the file is there, or when no `test/script.json` is committed.

## What it must catch

A repository with generated files in it and nobody named as the one who may commit them.
