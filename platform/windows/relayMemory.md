# What a member costs a relay: windows

**Measured Tuesday, December 15, 2026, 07:48 UTC on Andy Flinn, the Monster by publishdata at `d539b1048`.**

- the relay at rest: 172 MB
- an idle member: 65 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 200 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1744 members at full blast, up to 5378 idle
