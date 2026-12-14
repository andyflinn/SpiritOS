# Info and Measurements on windows

Measurements were taken on **Monday, December 14, 2026, 10:27 UTC**, by **Andy Flinn, the Monster**, for repository commit **3e30df9da**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,863 members with every stream full, and up to 6,681 idle ones.
- A SpiritOS node at rest uses 108 MB of RAM.
- A call to a node on its own machine answers in 15.6 ms, the slowest in 18 ms.
- A card request through a relay takes 25.4 ms, the slowest 86.5 ms; sealing and signing take 1.1 ms of it.
- One relay, given one full core of this machine, could carry about 416 requests a second (2.4 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 5.2 s | 74 ms | 5 ms | 6.7 ms | 0.8 ms | 5.9 ms | 3.1 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 5.4 s | 129 ms | 4 ms | 6.8 ms | 0.8 ms | 6 ms | 2.7 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 6.4 s | 138 ms | 4 ms | 7.9 ms | 0.9 ms | 7.1 ms | 2.3 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 7 s | 181 ms | 4 ms | 10.5 ms | 1.3 ms | 9.2 ms | 2.3 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 7.9 s | 192 ms | 4 ms | 12.5 ms | 2.1 ms | 10.5 ms | 2.2 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 8.8 s | 203 ms | 4 ms | 12.6 ms | 1.7 ms | 10.9 ms | 2.4 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 10.7 s | 342 ms | 4 ms | 17.6 ms | 2.1 ms | 15.5 ms | 2.4 ms | 0 |

<sub>Round: who sends at the same time.</sub><br>
<sub>Per-sender: requests each sender sends.</sub><br>
<sub>Total: requests in the round, all senders together.</sub><br>
<sub>Runtime: the round whole, first request out to last answer in, in seconds.</sub><br>
<sub>Slowest: the longest one request took, from entering its node's queue to its answer, from the senders' own log, in milliseconds.</sub><br>
<sub>Fastest: the shortest one request took, measured the same way, in milliseconds.</sub><br>
<sub>Average: the mean of all the round's requests, measured the same way, in milliseconds.</sub><br>
<sub>Wait: on average, how long a request sat in its own node's queue before it left, in milliseconds.</sub><br>
<sub>Flight: on average, from leaving to its answer, so Average less Wait, in milliseconds.</sub><br>
<sub>Relay: the relay's own processor time per request, read from the operating system before and after the round, in milliseconds.</sub><br>
<sub>Refused: requests the relay turned away, or that needed a second try.</sub><br>

- The product tree, right now, has 371 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 58 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 158 of them.

## Cognitive

SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: 4 of them have gaps open right now, listed in [the test state](testState.md#cognitive). They are not failing tests.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
