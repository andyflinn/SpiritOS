# What a member costs a relay: wsl

- the relay at rest: 118 MB
- an idle member: 71 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 206 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 1954 members at full blast, up to 5648 idle
