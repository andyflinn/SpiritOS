# What a member costs a relay: windows

**Measured Wednesday, December 2, 2026, 23:18 UTC by publishData at `7d0d17986`.**

- the relay at rest: 121 MB
- an idle member: 72 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 207 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1939 members at full blast, up to 5598 idle
