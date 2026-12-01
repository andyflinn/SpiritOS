# What a member costs a relay: ubuntu

- the relay at rest: 113 MB
- an idle member: 42 KB, measured: one node stream's cost, the slope fitted through 100 to 400 members on a lab relay, a garbage collection forced before each read, times its 3 streams
- a member at full blast: 177 KB, its idle cost and 3 stream buffers full, 45 KB each, computed
- at 512 MB: at least 2307 members at full blast, up to 9694 idle
