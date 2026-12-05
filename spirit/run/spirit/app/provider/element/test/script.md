# spirit/app/provider/element/script.js — its own test

The Providers app: a wrapper that mounts the provider search as a pane, handing it its stack's open.

- `create(container, { open })` draws the providers with their Add form.
- A provider pressed is opened through the `open` it was handed.
- `destroy` takes what it drew away.

## What its test must try to break

A dropdown for a pane; an open not handed on; content left after destroy.

Asked of a scratch node and headless Chrome: two providers, one of them serving the chat api with one pairing.
