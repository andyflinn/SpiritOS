# What a member costs a relay: windows

**Measured Tuesday, December 1, 2026, 15:31 UTC by publishData at `233a1fd25`.**

- the relay at rest: 127 MB
- an idle member: 69 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 204 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1928 members at full blast, up to 5695 idle
