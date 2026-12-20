# What a member costs a relay: windows

**Measured Sunday, December 20, 2026, 04:03 UTC on Andy Flinn, the Monster by publishdata at `05da6a3f4`.**

- the relay at rest: 171 MB
- an idle member: 59 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 194 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1799 members at full blast, up to 5932 idle
