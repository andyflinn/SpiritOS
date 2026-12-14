# What a member costs a relay: windows

**Measured Monday, December 14, 2026, 09:01 UTC on Andy Flinn, the Monster by publishdata at `0d0505a94`.**

- the relay at rest: 172 MB
- an idle member: 57 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 192 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1813 members at full blast, up to 6123 idle
