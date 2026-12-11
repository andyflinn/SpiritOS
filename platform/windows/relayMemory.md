# What a member costs a relay: windows

**Measured Friday, December 11, 2026, 05:11 UTC on Andy Flinn, the Monster by publishData at `528b1c4ac`.**

- the relay at rest: 154 MB
- an idle member: 60 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 195 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1883 members at full blast, up to 6126 idle
