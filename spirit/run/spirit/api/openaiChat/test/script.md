# spirit/api/openaiChat — its tests

The chat completion api, `spirit.api.openaiChat` (goal/G49.47): the one api of this item. Judged on a scratch node at its one
door.

## Requirements

- An api with no pairing is not in the branch list, and a call to it is refused; with a default pairing it is listed; once its
  last pairing is deleted it leaves the list. It is worked out from the table, with no switch of its own.
- Its one verb is `complete`.

## What its test must try to break

- An api that stays listed or answers with no provider behind it.

## Known

- What `complete` sends, answers and costs is judged here once the way a test calls it is fixed in the build.
