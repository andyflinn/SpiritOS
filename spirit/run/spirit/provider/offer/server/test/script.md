# spirit/provider/offer/server/script.js — its own test

The pairing branch's node work.

- `verbs(node)` answers search, get, add, set and delete; `JOB` is `spirit.provider.offer`.
- An api's first row is its default; marking another moves the mark.
- The default row is neither unmarked nor deleted while its api has other rows.
- An api that is no folder, or a provider that is not there, is refused.
- Each changed row is told on the branch's job, as `shown` draws it.

## What its test must try to break

Two defaults, or none; a row for an api that is not there.
