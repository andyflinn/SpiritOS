# What a member costs a relay: ubuntu

**Measured Tuesday, December 1, 2026, 15:32 UTC by publishData at `26be81590`.**

- the relay at rest: 112 MB
- an idle member: 40 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 175 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2334 members at full blast, up to 10127 idle
