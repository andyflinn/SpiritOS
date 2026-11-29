# spirit/app/agent/type/string/secret/script.js

The type spirit.type.string.secret: a secret, a line of up to 1024 bytes with no spaces (Q4, Andy: "spirit/app/agent/type/string/secret/script.js") (goal/G48.4). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for 'sk-abc123', 'a'.repeat(1024); isValid throws an
error for 'has a space', 'a'.repeat(1025), 5, {}.
