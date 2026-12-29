---
name: spec-no-quotes
description: Keep specs free of quotes. Use whenever you write or edit a test/script.md, a verb's description or any spec, and whenever you touch a file that still quotes someone.
---

# A spec states the rule, nothing else

A spec says what the code does and what its checks assert, in plain present-tense words. It holds no quotes and no history.

## What goes

- Quotes of Andy or anyone, in any form: `*"..."*`, `"..."` used to quote a person, `Andy: ...`, `Andy, 2026-12-..., ...`.
- Who said what and when: `(goal/G48.4, Q12; Andy: "...")`, `The box: "..."`, `box v3: "..."`.
- Words a quote kept alive after the rule changed. A quote is how a wrong word survives a fix.

## What stays

- The rule itself, written out in your own plain words.
- A goal or item id, such as `goal/G49.75`, only where a later reader must find the decision. Never with a quote attached.
- Code names, paths, titles of checks and values, in backticks.

## How to rewrite a line

1. Read the quote and find the rule it carries.
2. If the sentence around it already states that rule, delete the quote and its brackets.
3. If the quote is the only place the rule is stated, write the rule as a plain sentence in its place.
4. Read the line again: it must still say everything the checks assert.

Example, before: `The type spirit.type.string.glyph: one glyph of at most 32 bytes (Andy: "glyphs are capped at 32 bytes, one character.") (goal/G48.4).`

After: `The type spirit.type.string.glyph: one glyph of at most 32 bytes (goal/G48.4).`

## As you go

- Every spec you open for any reason, you clean whole before you save it: no quote and no history left anywhere in the file, not only in the lines you came for.
- Words: the star is ownership of a node or relay; faceable alone controls a face. Never write star for a face.
- A spec line a check stands on still changes only as the check allows; dropping a quote changes no rule.
- Quotes of Andy's yes belong in commit messages, where the rules ask for them, never in specs.
