---
name: spec-clean
description: Keep spec files rules only. Use whenever you write, edit or touch any test/script.md (or any spec .md beside a script), and before committing one: strip quotes, attributions and history, keep every rule.
---

# Specs are rules only

A spec says what is true of the script and what its test checks, in plain words. Nothing else.

When you touch a spec, clean the whole file, not only your lines:

1. **Remove every quote of a person**: words of Andy or anyone, in *"..."* or "...", with the clause that carries them ("Andy:", "(Andy, 2026-12-24, Q89: ...)").
2. **Remove history**: "once ./x.js", "moved from", "since goal/G..", "it was ... before", goal and item ids, box versions, Q numbers, dates, who did or asked what, why it changed.
3. **Keep every rule**: behaviour, limit, number, name, path, verb, field, error code, check title, condition. If a quote was the only place a rule was said, say the rule plainly yourself.
4. **Keep literal values** that are quoted because they are values: error texts, printed strings, JSON, check titles.
5. Plain, short English. Invent no rule, drop no rule. A sentence left with no rule goes.

Who decided what goes in the commit message, never in the spec.

Check before you stage: `grep -nE 'Andy|goal/G|Q[0-9]+|box v[0-9]|\*"' <spec>` prints nothing, unless what it finds is a literal value.
