# What a member costs a relay: windows

**Measured Thursday, December 31, 2026, 16:35 UTC on Andy Flinn, the Monster by publishdata at `eaeba381b`.**

- the relay at rest: 77 MB
- an idle member: 60 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 195 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2285 members at full blast, up to 7427 idle
