# spirit/time/script.js, its test

Dates are always stored as a UTC integer, always painted as local time, and written as a UTC string in docs such as the ones publishdata writes. Every element paints a time through this one helper: `local(ms)` for a person, and `utc(ms)` for what is written.

- `local(ms)` answers the moment as a person reads it where they are: a string with the local year and day, no UTC string.
- `utc(ms)` answers the moment as a UTC string, for the docs publishdata writes; it reads back (`Date.parse`) as the same moment.
- Neither keeps any state. The format is not fixed here; this test asserts the behaviour above, not a format.
- Its test must try to break: a local() that paints UTC; a utc() that paints local; two moments painted alike; a utc string that does not read back.
