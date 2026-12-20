# Info and Measurements on windows

Measurements were taken on **Sunday, December 20, 2026, 04:03 UTC**, by **Andy Flinn, the Monster**, for repository commit **05da6a3f4**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,799 members with every stream full, and up to 5,932 idle ones.
- A SpiritOS node at rest uses 108 MB of RAM.
- A call to a node on its own machine answers in 15.7 ms, the slowest in 18.8 ms.
- A card request through a relay takes 41.7 ms, the slowest 57.1 ms; sealing and signing take 1.2 ms of it.
- One relay, given one full core of this machine, could carry about 419 requests a second (2.4 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 6.2 s | 26 ms | 5 ms | 6.6 ms | 0.7 ms | 5.9 ms | 3.1 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 7 s | 138 ms | 4 ms | 7.6 ms | 1.3 ms | 6.3 ms | 3 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 7.8 s | 70 ms | 4 ms | 6.9 ms | 1.1 ms | 5.8 ms | 2.4 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 9.3 s | 195 ms | 4 ms | 13.2 ms | 2 ms | 11.2 ms | 2.7 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 10.8 s | 223 ms | 4 ms | 13.1 ms | 1.6 ms | 11.6 ms | 2 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 10.9 s | 129 ms | 4 ms | 11.2 ms | 1.2 ms | 10 ms | 2 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 15.3 s | 880 ms | 4 ms | 24.9 ms | 3.2 ms | 21.7 ms | 2.4 ms | 0 |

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

- The product tree, right now, has 817 outstanding issues in the test database.
- The leading module responsible for that count is spirit/element/search/contact/detail/script.js, with 64 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 325 of them.

## Cognitive

SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: 651 of them have gaps open right now, listed in [the test state](testState.md#cognitive). They are not failing tests.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
