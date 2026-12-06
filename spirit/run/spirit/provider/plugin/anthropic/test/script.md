# spirit/provider/plugin/anthropic — its tests

The Anthropic plugin (goal/G49.54, box v9): a provider row whose plugin is anthropic, paired with `spirit.api.openaiChat`, speaks
Anthropic's native format; agent sees an openaiChat provider and changes nothing. Judged on a scratch node against a stand-in of
the test's own on this machine, which refuses what Anthropic refuses.

## Requirements

- `models` asks the model list with the key in x-api-key and an anthropic-version, no Bearer. `complete` sends Anthropic's native
  message to its messages path, the system message at top level, a max_tokens always; the answer comes back in the OpenAI shape.
- Thinking (the box's points 2, 3, 5, 6, 7, 8): effort is off or a name of Anthropic's list (off, low, medium, high, extraHigh,
  max; extraHigh is sent as xhigh). Off, or a budget with effort off, sends nothing. A newer model gets adaptive thinking and the
  effort, never a budget; an older one gets enabled thinking with the budget, and a max_tokens above it. The temperature is never
  sent changed while thinking is on, and the caller is never refused for it. The thinking text comes back in the reply's
  `thinking`, empty when there is none; it is not in the answer's text.
- `effort.json` beside the plugin lists the names its effort slider is made of, in order (box v9, point 3).
- A refusal says its reason (point 9): a wrong key or none names the key, an unreachable provider, an answer with nothing in it,
  an effort name its list does not hold. No key is ever in what a caller gets.

## What its test must try to break

- A plugin that sends the OpenAI shape, a budget to a newer model, a changed temperature with thinking on, or an empty answer as
  a good one.

## Known

- Which model names are newer is the plugin's own table: the test holds claude-opus-5-5 as newer and claude-sonnet-4-5 as older.
- The row's url and the path under it are the build's: the test judges only that the path ends in /messages or /models.
- Not here: the effort slider in agent's editor, the verb file's own fields (spirit/api/openaiChat), a provider that takes effort
  only (the same).
