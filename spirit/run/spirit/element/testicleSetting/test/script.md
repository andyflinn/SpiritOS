# spirit/element/testicleSetting/script.js

The ⚙ settings panel of testicle's face, an element of its own. It was `configPanel` in `../element.js`. Its
test: `./script.js`.

    spirit.required.spirit.element.testicleSetting.create(container) -> { destroy() }

## What it does

- **It loads its own parts** (rule/26): the toggle row `spirit/element/search/app/rowFormToggle/script.js` and testicle's `api.js`,
  then testicle's cache manager (`data.js`). A node with no testicle refuses the interface: the panel says so below its form;
  the refusal is never left unhandled.
- **Its box:** one `.testicle-config` into its container, its overflow not visible, titled *"⚙ Configuration"*.
- **One switch, interactive | auto**: a `rowFormToggle`, on for interactive, off for auto. It shows the preference
  `interactive`: asked of `testicle.preferences` once and kept in testicle's branch, then followed there as the stream keeps
  it.
- **No save**: a press sends the other mode by `testicle.preferences({ interactive })`; the switch moves only when the stream
  brings the change back. A refusal is said below the form.
- **destroy()** stops its watch and leaves its container empty.

## What its test judges

On a scratch lab node with testicle on, the panel loaded by itself and mounted: its title *"⚙
Configuration"*; the switch at interactive at the start, as the node's preference; a press sends auto, the node is auto and
the switch follows the stream; a second press sends interactive back; overflow not visible; destroyed, an empty container.

Not judged by it yet: a refusal said below the form.
