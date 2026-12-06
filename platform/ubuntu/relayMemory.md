# What a member costs a relay: ubuntu

**Measured Sunday, December 6, 2026, 22:08 UTC by publishData at `ae53e15fb`.**

- the relay at rest: 114 MB
- an idle member: 45 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 180 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2261 members at full blast, up to 8981 idle
