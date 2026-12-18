# What a member costs a relay: wsl

**Measured Friday, December 18, 2026, 05:38 UTC on andy-wsl by publishdata at `611f28485`.**

- the relay at rest: 157 MB
- an idle member: 54 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 189 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1925 members at full blast, up to 6765 idle
