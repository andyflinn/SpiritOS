# What a member costs a relay: ubuntu

**Measured Wednesday, December 2, 2026, 17:53 UTC by publishData at `1b8e0eac8`.**

- the relay at rest: 113 MB
- an idle member: 34 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 169 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2415 members at full blast, up to 11925 idle
