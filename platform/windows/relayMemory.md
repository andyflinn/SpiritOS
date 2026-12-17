# What a member costs a relay: windows

**Measured Thursday, December 17, 2026, 16:17 UTC on Andy Flinn, the Monster by publishdata at `496ce39aa`.**

- the relay at rest: 183 MB
- an idle member: 52 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 187 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1801 members at full blast, up to 6457 idle
