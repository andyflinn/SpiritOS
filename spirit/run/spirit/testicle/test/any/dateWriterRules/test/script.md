# The date writer rules module

Its test is `./script.js`; the module is `../script.js`. toISOString and toUTCString stand only in the doc writers named in the rule's own list, beginning with spirit/app/testicle/job/publishdata/agentReadme, publishdata/cgi and publishdata/measure, and are written through utc(ms) of the shared helper.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- It says red until spirit/time/script.js is there and hands out `utc`.
- On a planted run, a script with no toISOString or toUTCString call keeps *"toISOString and toUTCString stand only in the doc writers"*; a script outside the list that calls either in its code (not in a comment) is red on it; the four doc writers and the helper may.

## What its test must try to break

A call in a comment taken for a call; a writer outside the list judged as one of them.

## No time made text

Times are integers everywhere.

- The shared helper spirit/time/script.js hands out no `iso`, and no script calls `iso(ms)`: *"the shared helper hands out no iso: no time is made text through it"* and *"no script makes a time text with iso(ms)"*. A name in a comment is no call.
- What its test must try to break: a call of iso(ms) taken for a comment; a helper that still hands out iso passing.

## No date made by hand

- *"no script builds or parses a date by hand: new Date and Date.parse stand only in spirit/time"*: a script reads a moment as a number and gives it to the helper. A name in a comment is no call.
- What its test must try to break: new Date and Date.parse each taken for a comment; the helper itself judged as a violator.
