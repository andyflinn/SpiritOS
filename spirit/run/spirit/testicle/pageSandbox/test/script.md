# spirit/testicle/pageSandbox/script.js — its own test

One shared sandbox for suites that load a page file in Node (Andy, 2026-12-24, goal/G49.75, on Q83: *"WHAT THE FUCK IS
THE "NATURE" OF THAT FUCKING SANDBOPX???"*, *"WILL IT BE FUCKING SHARED AMONG MOTHERFUCLING SUITES???????"*).

- `pageSandbox(pageSpirit, extra)`: a Node vm context that is its own `window`, holding the suite's fake `spirit`, the
  names in `extra` (a fake `document`), the timers, and the suite's own `Error` and `Promise` so `instanceof` holds
  across it. Handed to `runAsPage(file, page)`, the page file runs inside it.
- Nothing lands on the Node global, so the littering check ("the suite adds no name to the global object") stays green.
- Every call makes a fresh one: two sandboxes share nothing.
