# spirit/type/string/glyphSelect/script.js

The type spirit.type.string.glyphSelect: a glyph that may be left empty: "" for the app's own icon, else a glyph as spirit.type.string.glyph takes (goal/G49.37, by the rule of goal/G48.4; Andy: "<type>Select.js FIRST checks for "", and returns true if the value is "", it otherwise it lets <type>.js handle the check"; "agreed as long as no empty label is persisted, anywhere"). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription), and what
every <type>Select.js keeps beside its sibling, is judged by `spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for ""; isValid answers true for one glyph as glyph takes it (a bed, a letter, a
joined runner, a joined branch); isValid throws an error for a blank, two letters, two beds, one glyph of 41 bytes, 5 and
null, as glyph does; defaultValue is "" and isValid takes it.
