# What a member costs a relay: windows

**Measured Saturday, December 19, 2026, 02:14 UTC on Andy Flinn, the Monster by publishdata at `b33f5e325`.**

- the relay at rest: 186 MB
- an idle member: 65 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 200 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1667 members at full blast, up to 5127 idle
