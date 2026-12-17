# spirit/type/number/temperature/script.js

The type spirit.type.number.temperature: a number from 0 to 2, or -1 for none, the temperature a job or a persona asks of its model (goal/G49.51, box v18, point 11). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`. -1 is unset, the model's own default; 0 is a value.

## What its test judges

It exists and loads; isValid answers true for -1, 0, 0.3, 1, 2; isValid throws an
error for 3, 2.1, -0.5, -2, NaN, Infinity, '0.3', null; its default is -1 and valid;
its rule description names 0, 2 and -1; MAX_BYTES is 8, the most bytes a temperature typed into a field takes (enough for -1 and 1.234567), so every field of a temperature has a maxlength, as the page rules ask.
