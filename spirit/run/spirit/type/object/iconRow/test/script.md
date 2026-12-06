# spirit/type/object/iconRow/script.js

The type spirit.type.object.iconRow (goal/G49.35): one row of an icon set, the one format the Icons app and the intrinsic icon
selector share. The box: *"the ony thing they share is a json-file format which should be a spirit.type.object.iconRow and
spirit.type.string.glyph"*; box v3: *"one row of an icon set, its glyph (spirit/type/string/glyph/script.js) and its keywords, the
words it is found by"*. An icon set file is such rows keyed by their glyph, `{ glyph: [keywords] }`. Its test: `./script.js`.

## How it is tested

The type is loaded as the node loads it, and handed rows built from the glyph type's own default; the system set is read from the
run folder.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws (goal/G48.4).
- Its default passes its own check, and holds a glyph the glyph type takes and a list of keywords.
- A row is `{ glyph, keywords }` and nothing else: the glyph as `spirit/type/string/glyph/script.js` takes it, the keywords a
  list, empty or of words, each a string with something in it.
- Every row of the system set, `spirit/iconSet.json`, is an icon row.

## What its test must try to break

- A glyph the glyph type refuses, or none; keywords that are no list, or missing; a keyword empty, blank or not a string.
- A field it does not name; a value that is no object.

## Its members, judged by the one argument check (goal/G49.52)

- It holds its members under the one name `members`: glyph by the glyph type, keywords a list of one description; no FIELDS.
- Its keywords are not checked by hand any more, and a keyword that is a number, empty or blank is still refused.
