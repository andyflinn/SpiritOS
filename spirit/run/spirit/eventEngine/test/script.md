# event.js

`spirit/run/spirit/eventEngine/script.js` is the node's one dispatcher of events (goal/G40.6). Its test is `./script.js`.

Andy, goal/G43.3, the box: *"no leftover timers after a stream closes, and a receipt back in under 0.5 seconds."*

## Requirements

- A stream of `event.subscribe` holds one heartbeat and one listener on each source while it is open, and hears every event.
- When its client closes it, nothing is left: no heartbeat, no listener on the jobs, the relay events, the packets or the renames, and it is out of `pageStreams`.
- A server's stream (`X-Spirit-Reader: server`, the one every peerPost opens) ends the same way.
- Twenty opened and closed leave nothing.
- One stream closing leaves another open and hearing.

## What this suite does not judge

The receipt time. It depends on the network and the node a receipt crosses, and a suite must never reach a real node, so *"under 0.5 seconds"* is measured on a real node when this item is verified, from that node's traffic log (`kind` reply, `outcome` receipted, `ms`).

- A quiet stream hears a beat each second (box v148). The beat interval is an engine option, beatMs, 1 s when not given, and the engine looks at its clock every tenth of it. The check sets it to 100 ms and waits for five beats; each beat must come 0.9 to 1.1 intervals after the write before it (Andy, 2026-12-25: *"as long as a new tick arrives every 0.9 to 1.1 seconds it should pass. this is just a tolerance concept"*).

## A page's connect reaches no app server (goal/G49.75)

A page opening the event stream makes no app server subscribe or push (Andy, goal/G49.75, 2026-12-25: *"why would 9MB desk shit be streamed to EVERY FUCKING PAGE?????"*): the element asks for what it shows. The check that the connect reached each app server as a subscribe under the node's own key is gone.
