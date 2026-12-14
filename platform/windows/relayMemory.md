# What a member costs a relay: windows

**Measured Monday, December 14, 2026, 09:44 UTC on Andy Flinn, the Monster by publishdata at `c89ee62bd`.**

- the relay at rest: 171 MB
- an idle member: 62 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 197 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1773 members at full blast, up to 5639 idle
