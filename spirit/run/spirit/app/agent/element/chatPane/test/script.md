# spirit/app/agent/element/chatPane/script.js

The chat with a persona, in the Agent app's centre (goal/G41.26). The Agent app opens it when a persona is picked in
its 💬 Select Persona panel (`./browserAgent.md`). Its test is `./chatPane.js`.

Andy, box: *"the chat pane shows up in the center pane of workBench, titled: \"💬 Chat with
<selected-persona-label>\". The title is pinned to the top of the center pane."*, *"pinned to the bottom or that pane is
a input block, which contains, for now a chat input line, which sends when Enter is pressed, and adds \"\n\" when
SHIFT.Enter is pressed, and a send button on the right edge of that row."*, *"the space between the Title row and the
Chat input row is filled by an upward scrolling chat log."*, *"how the chat will work, is oos for this item."*, and
*"NO component from \"desk\" will be used."*

## API

`window.spirit.required.spirit.app.agent.element.chatPane.create(container, { persona })` draws the pane into the container and answers it
(goal/G41.19: *"every element gets a container and appends itself"*), with `destroy()`.

- `persona` the persona row picked, `{ id, label }`.

## Requirements

- **Its title**, `💬 Chat with <the persona's label>`, the label escaped, pinned to the top of the container.
- **Its title's font size** is that of every other pane title of the agent UI, the title row the agent tables draw
  (`spirit/app/agent/element/table/list/script.js`, `agentDetail.titleRow`). Andy, on G41.26: *"the title row in the chat panel
  (center or workBench) must have the same font size as all other pane-titles in the agent UI"*. The page measures
  once the title is drawn, since the pane may draw it after what it loads itself.
- **Its input row**, pinned to the bottom: an input line that takes newlines (a textarea), and a Send button at the
  row's right edge, the line left of it.
- **The log** fills the space between the title and the input row, and scrolls in itself.
- **Enter is the send**: its newline is held back from the line. **Shift+Enter** is left to the line, which adds the
  newline. What a send does is out of scope for this item.
- **No component of the desk**: its code names none.

Asked of a real browser, since pinned rows and a filling log are layout: `./chatPane-laid.html`, opened at
`/DEBUG/spirit/app/agent/element/chatPane/test/chatPane-laid.html` on a scratch node with its DEBUG on (`spirit/testicle/headLessChrome/script.js`), the pane
in a centre of 500 by 400.

## What its test must try to break

- A title not at the top, or with the label unescaped, or drawn at another size than the pane titles; an input row not at the bottom; Send not at its right edge.
- A log that leaves a gap or overlaps the title or the row, or does not scroll.
- A one-line input; Enter that writes a newline; Shift+Enter held back.
- A desk component used.

## The chat works (goal/G49.48)

Judged on a scratch node with the agent on, a stand-in provider and headless Chrome. This replaces *a send does nothing*.

- A line sent with Enter goes to the pairing of the persona's model, with that model's name: the persona's text as system,
  then the conversation so far and the line.
- The pane shows the line and the answer; while it waits it names the model.
- The provider is asked which models it has loaded before a chat's first line, before the first line to another model, and
  before the next line after a send that failed or could not check; other lines go unasked (goal/G49.49, box point 15).
  Where it says and the persona's model is not loaded, the pane names the loaded one and the line goes only when sent
  again. Where it does not answer within a few seconds the line goes, and the pane says it could not check.
- With the pairing deleted the line is refused, and the pane says why.
- While it waits it counts the time waited and offers a Stop button (box point 7). Stop puts the line back in the input;
  the chat takes the next line; the stopped line's late answer is neither shown nor sent on.

## The context manager (goal/G49.48, box point 15)

Judged on a second pane, by what the stand-in provider is asked; it names a loaded model's context as Unsloth does.

- With no size ever shown for the model, nothing is cut.
- With a size, the persona's text goes first and the line being sent last; between them the newest lines, each with its
  answer, in chat order, and the oldest are left out: content bytes within the context less a quarter, at 3 a token.
- The chat still shows every line, and every send fills anew.
- A list that names no size for the model leaves the size it last showed.
- When the persona and the line alone do not fit, nothing is sent and the chat says so.

## The persona's temperature (goal/G49.51, box v18, point 11 and test 10)

A line sent asks the persona's model with the persona's `temperature` when it is set, 0 included; a persona at -1 asks with no temperature in the request.

- The effort slider (goal/G49.54, box v9, point 3): the pane of a persona on a row of no plugin has one slider in its input row with
  two steps, off and on; on a row whose plugin is anthropic, six, off to max, extraHigh among them. The step's name is written
  beside it, a send at off asks no thinking, and a later step is what that provider is then asked (reasoning_effort medium of a
  plain row, effort high of Anthropic's newer model).

- The layout (Andy, goal/G49.54): the input line is 6em high, and every control and button of the pane, the slider and Send among them, stands on a row below it, at the bottom of the centre.
