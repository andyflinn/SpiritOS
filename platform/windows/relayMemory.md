# What a member costs a relay: windows

**Measured Sunday, December 20, 2026, 18:41 UTC on Andy Flinn, the Monster by publishdata at `492b10dd9`.**

- the relay at rest: 180 MB
- an idle member: 52 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 187 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1818 members at full blast, up to 6540 idle
