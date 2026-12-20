# What a member costs a relay: wsl

**Measured Sunday, December 20, 2026, 18:40 UTC on andy-wsl by publishdata at `d7998fa6f`.**

- the relay at rest: 161 MB
- an idle member: 58 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 193 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1865 members at full blast, up to 6226 idle
