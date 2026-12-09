# commentRules

goal/G49.65, box v21: "A general test asserts no comment in any .js, production and test scripts alike, vendored files apart"; Andy 2026-12-09: no comment at all, the path line too; a comment in a test/script.js is red on the production script it tests.

## Requirements

- It hands out { appliesTo, resource none, own false, forbids, checks }; appliesTo says no to a vendored file.
- Given a production script it reads that script and its test/script.js; a comment in either, line, block or trailing, the path line included, is a red billed to the script; none is green.
- A // or /* inside a string, a template, a regex or a URL is no comment.

## What its test must try to break

A pattern that eats // in strings and URLs; a rule that lets the path line pass; a rule that reads only the script and not its test.
