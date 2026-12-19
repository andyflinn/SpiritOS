# What a member costs a relay: wsl

**Measured Saturday, December 19, 2026, 02:13 UTC on andy-wsl by publishdata at `d81fdb1fe`.**

- the relay at rest: 160 MB
- an idle member: 59 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 194 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1856 members at full blast, up to 6085 idle
