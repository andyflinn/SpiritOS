# spirit/type/string/hex/script.js

The type spirit.type.string.hex: every hash of SpiritOS is one, 1 to 64 characters, each from '0' to '9' or 'a' to 'f', lower case (goal/G49.69, box v77; the 64, a whole sha256, is cw's choice, not a ruling). A hash is not a word. Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for '0', 'a', 'f', '09af', 'deadbeef', a 7 character commit id and 64 characters; isValid throws an error for '', 65 characters and a value that is no string (5, null, undefined, {}); for upper case ('A', 'DEADBEEF', 'deadBEEF'); for a letter past f ('g', 'z', 'deadbeeg'); for a space, a colon, a dash, a dot or a newline; a hash is not a word (the digit '9' is hex and not a word, the letter 'g' is a word and not hex); and the default value of the type is itself valid hex.
