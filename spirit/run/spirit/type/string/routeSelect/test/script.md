# spirit/type/string/routeSelect/script.js — its own test

The type of a field that names one route or none: empty for none, else a route, words joined by dots as spirit/type/string/route says.

- it loads and is an object with defaultValue, ruleDescription and isValid
- isValid takes "", a single word and dotted routes
- isValid refuses spaces, empty steps, a leading dot, numbers and null
- defaultValue is "", which isValid takes
