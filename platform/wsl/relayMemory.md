# What a member costs a relay: wsl

**Measured Friday, December 11, 2026, 13:37 UTC on WSL Andy VSCode by publishData at `24ce71f24`.**

- the relay at rest: 122 MB
- an idle member: 49 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 184 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2171 members at full blast, up to 8157 idle
