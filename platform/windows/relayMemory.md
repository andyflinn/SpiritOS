# What a member costs a relay: windows

**Measured Monday, December 14, 2026, 09:40 UTC on Andy Flinn, the Monster by publishdata at `b9e95785d`.**

- the relay at rest: 171 MB
- an idle member: 61 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 196 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1775 members at full blast, up to 5677 idle
