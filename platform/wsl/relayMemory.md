# What a member costs a relay: wsl

**Measured Thursday, December 17, 2026, 15:27 UTC on andy-wsl by publishdata at `db194bcf0`.**

- the relay at rest: 153 MB
- an idle member: 51 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 186 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1981 members at full blast, up to 7249 idle
