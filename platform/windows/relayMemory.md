# What a member costs a relay: windows

**Measured Monday, December 14, 2026, 11:20 UTC on Andy Flinn, the Monster by publishdata at `efe62063a`.**

- the relay at rest: 171 MB
- an idle member: 56 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 191 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1830 members at full blast, up to 6246 idle
