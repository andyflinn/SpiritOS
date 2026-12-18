# What a member costs a relay: windows

**Measured Friday, December 18, 2026, 01:21 UTC on Andy Flinn, the Monster by publishdata at `6aa648abc`.**

- the relay at rest: 181 MB
- an idle member: 62 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 197 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1718 members at full blast, up to 5456 idle
