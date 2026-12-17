# Info and Measurements on windows

Measurements were taken on **Thursday, December 17, 2026, 16:17 UTC**, by **Andy Flinn, the Monster**, for repository commit **496ce39aa**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,801 members with every stream full, and up to 6,457 idle ones.
- A SpiritOS node at rest uses 119 MB of RAM.
- A call to a node on its own machine answers in 15.5 ms, the slowest in 23.8 ms.
- A card request through a relay takes 33.2 ms, the slowest 63.5 ms; sealing and signing take 1.2 ms of it.
- One relay, given one full core of this machine, could carry about 458 requests a second (2.2 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 7.8 s | 1223 ms | 5 ms | 13.5 ms | 7.6 ms | 5.8 ms | 3.7 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 6.7 s | 66 ms | 4 ms | 6.8 ms | 1 ms | 5.8 ms | 2.4 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 7.8 s | 183 ms | 4 ms | 7.9 ms | 1.2 ms | 6.7 ms | 2.2 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 8.5 s | 108 ms | 4 ms | 10 ms | 1.1 ms | 9 ms | 2.9 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 14.1 s | 1435 ms | 4 ms | 32.6 ms | 6.7 ms | 25.9 ms | 2.7 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 10.8 s | 122 ms | 4 ms | 11 ms | 1.2 ms | 9.8 ms | 2.3 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 13.9 s | 576 ms | 4 ms | 20.3 ms | 3.1 ms | 17.1 ms | 2.2 ms | 0 |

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

- The product tree, right now, has 282 outstanding issues in the test database.
- The leading module responsible for that count is spirit/contact/server/script.js, with 32 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/browser/script.js, with 37 of them.

## Cognitive

SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: 440 of them have gaps open right now, listed in [the test state](testState.md#cognitive). They are not failing tests.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
