# What a member costs a relay: wsl

**Measured Thursday, December 31, 2026, 18:47 UTC on andy-wsl by publishdata at `74b02667b`.**

- the relay at rest: 85 MB
- an idle member: 68 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 203 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2158 members at full blast, up to 6465 idle
