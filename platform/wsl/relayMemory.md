# What a member costs a relay: wsl

**Measured Tuesday, December 22, 2026, 14:26 UTC on andy-wsl by publishdata at `137de2118`.**

- the relay at rest: 159 MB
- an idle member: 56 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 191 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1895 members at full blast, up to 6487 idle
