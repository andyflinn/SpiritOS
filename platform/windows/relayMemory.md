# What a member costs a relay: windows

**Measured Friday, December 4, 2026, 15:09 UTC by publishData at `7c2a2b5f0`.**

- the relay at rest: 129 MB
- an idle member: 66 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 201 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1949 members at full blast, up to 5918 idle
