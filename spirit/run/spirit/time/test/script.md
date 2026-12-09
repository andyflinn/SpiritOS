# spirit/time/script.js — its own test

The one painter of a time (goal/G49.59): a time is kept as milliseconds since 1970, in UTC, and shown by this file alone.

- `spirit.requireScript('spirit/time/script.js')` hands back `{ local, utc }`.
- `utc(ms)` gives `YYYY-MM-DD HH:MM:SS UTC`, the string a document uses.
- `local(ms)` gives `YYYY-MM-DD HH:MM:SS` on the reader's own clock.
- A value that is no time (undefined, NaN, a string, null) gives `''`, never `Invalid Date`.
