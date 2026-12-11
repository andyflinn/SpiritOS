# spirit/type/object/responseFormat/test/script.js

The tests of spirit/type/object/responseFormat/script.js (goal/G49.65, the openaiChat argument Andy approved): the kind of reply a chat asks for, `{type}`, judged by the one argument check, spirit.checkArgs.

- The script exists and loads, with the member type.
- Its defaultValue passes the check, and so does {type: "json_object"}.
- A type that is no word, a missing type and a member the type does not name are refused; what is no object is refused.
