# spirit/time/script.js, its test (goal/G49.59, box v21)

*"dates are always stored as UTC integer, and always painted as local time, and generated as utc string when in docs like the ones in publishData"* (Andy,
2026-12-09); *"every element painting a time through one helper"*, *"a new helper spirit/time/script.js: local(ms) for a person ... and written through utc(ms)
of the same helper"*.

- `local(ms)` answers the moment as a person reads it where they are: a string with the local year and day, no UTC string.
- `utc(ms)` answers the moment as a UTC string, for the docs publishData writes; it reads back (`Date.parse`) as the same moment.
- Neither keeps any state. The format is cw's to choose; this test asserts what Andy said, not a format.
- Its test must try to break: a local() that paints UTC; a utc() that paints local; two moments painted alike; a utc string that does not read back.
- `iso(ms)` answers what `toISOString` gives for that moment: the text a stored or sent time keeps (goal/G49.59: toISOString stands in this file and in the doc writers, nowhere else).
- `fromTexts(list)` turns the old text times of a table into milliseconds, once, for a migration: an empty text is 0; a text that does not parse takes its neighbour's number, the nearest row before it that parsed, else the nearest after it, else 0 (Andy, 2026-12-09 12:19).
