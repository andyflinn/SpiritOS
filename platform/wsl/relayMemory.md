# What a member costs a relay: wsl

**Measured Tuesday, December 1, 2026, 15:11 UTC by publishData at `af2a0d3b2`.**

- the relay at rest: 117 MB
- an idle member: 62 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 197 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2056 members at full blast, up to 6547 idle
