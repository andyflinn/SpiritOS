# spirit/type/object/agentJobFile/test/script.js

The tests of spirit/type/object/agentJobFile/script.js: the type holds its two members and is judged by the one argument check, spirit.checkArgs.

- The script exists and loads, with members, defaultValue and ruleDescription.
- Its members are word, of the type spirit.type.string.word, and file, of the type spirit.type.string.file, and no other.
- A word and a file in run:// pass the check, and so does its defaultValue.
- A word that is not one word is refused, naming the member; a file that leaves the run folder is refused, naming the member.
- A missing member is refused, and so is a member the type does not name.
- What is no object (null, a list, a string, a number) is refused.
