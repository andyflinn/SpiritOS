# event.js

`spirit/run/spirit/eventEngine/script.js` is the node's one dispatcher of events. Its test is `./script.js`.

No timers are left over after a stream closes, and a receipt comes back in under 0.5 seconds.

## Requirements

- A stream of `event.subscribe` holds one heartbeat and one listener on each source while it is open, and hears every event.
- When its client closes it, nothing is left: no heartbeat, no listener on the jobs, the relay events, the packets or the renames, and it is out of `pageStreams`.
- A server's stream (`X-Spirit-Reader: server`, the one every peerPost opens) ends the same way.
- Twenty opened and closed leave nothing.
- One stream closing leaves another open and hearing.

## What this suite does not judge

The receipt time. It depends on the network and the node a receipt crosses, and a suite must never reach a real node, so the 0.5 seconds is measured on a real node when this item is verified, from that node's traffic log (`kind` reply, `outcome` receipted, `ms`).

- A quiet stream hears a beat each second. The beat interval is an engine option, beatMs, 1 s when not given, and the engine looks at its clock every tenth of it. The check sets it to 100 ms and waits for five beats; each beat must come 0.9 to 1.1 intervals after the write before it: a tolerance, so a beat arriving every 0.9 to 1.1 seconds passes.

## A page's connect reaches no app server

A page opening the event stream makes no app server subscribe or push, so no app server's data is streamed to every page: the element asks for what it shows.
