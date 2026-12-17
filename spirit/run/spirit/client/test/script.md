# spirit/client/script.js — its own test

The store under every page and every app server (goal/G30.16, goal/G41.28), as goal/G49.39 left it (box v12: *"one cache, same
code on a page and in a node: a branch's rows live at spirit.<branch path>.client, as table and row"*; *"no per-peer level in
memory"*; *"the central map of branches by name goes; the store module keeps shared code only"*; *"each client cache is a
listLimiter bucket of 1 MB"*). Andy: *"THE IN-MEMORY CACHE IS THE SAME FOR MOTHERFUCKING NODE AND MOTHERFUCKING BROWSER"*, *"WE
FUCKING ABANDONED IN-MEMORY PER-PEER CACHING."*, *"THE CAP WILL BE REDUCED TO 1 MEGABYTE."*

A probe client is planted at `spirit.zzprobe.client` with `makeStore`, as a branch's client stands; every check of the writes
goes through its view, `viewAt('spirit.zzprobe')`, and a path is `<branch path>/<table>/<row>`.

## Requirements

- **Writes**: `set` by path, a row's key holding slashes; the path's and the table's watchers told the path and the value, no
  other table's; a path without a row writes nothing; `merge` keeps the fields it does not name and starts from `{}`; `del`
  removes the row and tells the watchers with no value, a row not there telling nobody; an unwatched reader hears no more, a
  throwing or self-unwatching watcher costs the next nothing.
- **Rows and seat**: a table's rows one per key with the key added, copies; `seat` takes items with a JSON object label by key,
  skips the rest, merges over what is there.
- **Translators**: every job taken is handed to every translator with the store, a throwing one costing the others nothing; a
  rename only when it names a key.
- **Rows nobody here takes** (goal/G49.68, Andy: *"LET'S HAV THE FUCKING SHELL THROW EVERYTHING FOR WHICH IT HAS NO MOTHERFUCKING
  CLIENT ELEMENT"*): on a page, a row an app publishes is thrown away when the page holds no client of that app: no translator is
  handed it, then or later. With the client held it is handed on as before.
- **A server's remote row** (goal/G47.5): a job of module `spirit.app.<name>` whose app is `{ remote }` lands on that server's
  client as its `remote`, a later one replacing it, another server's on its own client.
- **Quiet and ready**: while quiet the writes land and nobody hears; ready tells the table's watchers once and ends the quiet.
- **On a page, the cache's life**: on a reconnect the cache stays (Andy: *"THE FUCKING CACHE IS NOT WIPED OUT."*), the jobs it
  pushes bring it up to date; a translator added late is handed every job as it now stands, and the renames; a late loader of
  the files is handed the whole tree, each path once, told once that it is complete, without a file deleted before.
- **The cap**: in a process a cap in bytes; a client planted under a small cap sheds its oldest rows past it, told as deletes,
  a row written again newest again; a row written again takes its old copy out, so a full cache reads no other row for it
  (goal/G49.70: it rebuilt itself on every change). On a page the browser cap, 1 MB, smaller than the node cap a process has, 16 MB; a branch fed past 1 MB keeps its newest rows
  within 1 MB, another branch keeps all of its own, and a branch's probability decides what goes:
  it is handed the job and the path of the row it weighs, so two rows one job writes can weigh differently (goal/G49.70).
- **One code**: `spirit.js` brings `spirit/client/script.js` to a page and appServer requires the same file; appServer takes a
  branch's cache from its own `client/script.js`; the desk's client fed the same rows in node and in a page's window holds the
  same tables in its own store; appServer alone writes a cache file; no client takes the node's stream itself; no file names a
  replaced way. A file that quotes this test's title, as a published test state does, is judged with that title taken out.
- **On a page in Chrome**: no `<name>Data` on the first level of `spirit`; `spirit.client` holds its helpers and the spirit
  branch's own reads (its store's reads) and nothing else, no branch by name, every helper with a capital; the app rows stand
  at the app branch's own path, `spirit.app/<table>`, no node in it; the app and files clients answer their reads.
- **No central map of branches by name**: the one maker the store hands out is `makeStore`.

## Gone with goal/G49.39, and why

- The store-wide search (`searchAll`) and `forgetAll`: the store keeps no branch's rows of its own (cw's b43c5da1b).
- The serving node level, `homeNode`, `viewAt(node, ...)`: no per-peer level in memory.

## What its test must try to break

A write that tells the wrong watcher; a row kept past the cap; a page and a process capping differently; a second keeper of
rows beside a client's store; a branch found by name on the store.
