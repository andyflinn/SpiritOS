# Info and Measurements on ubuntu

Measurements were taken on **Friday, December 18, 2026, 07:08 UTC**, by **andy-ubuntu**, for repository commit **69956a329**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-48-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,379 members with every stream full, and up to 13,457 idle ones.
- A SpiritOS node at rest uses 95 MB of RAM.
- A call to a node on its own machine answers in 0.9 ms, the slowest in 3.4 ms.
- A card request through a relay takes 25.7 ms, the slowest 40.5 ms; sealing and signing take 0.6 ms of it.
- One relay, given one full core of this machine, could carry about 390 requests a second (2.6 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 4.9 s | 33 ms | 4 ms | 5.4 ms | 0.9 ms | 4.5 ms | 4.1 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 5.8 s | 29 ms | 3 ms | 6.1 ms | 0.8 ms | 5.3 ms | 3.5 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 7.4 s | 399 ms | 3 ms | 8.5 ms | 1 ms | 7.5 ms | 3.2 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 10.3 s | 1385 ms | 3 ms | 23.1 ms | 1.4 ms | 21.7 ms | 3 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 9.9 s | 560 ms | 3 ms | 15.5 ms | 2 ms | 13.6 ms | 2.7 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 10.7 s | 142 ms | 3 ms | 13.8 ms | 1.1 ms | 12.6 ms | 2.8 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 16.5 s | 3060 ms | 3 ms | 35.6 ms | 3.2 ms | 32.4 ms | 2.6 ms | 0 |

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

- The product tree, right now, has 2,398 outstanding issues in the test database.
- The leading module responsible for that count is spirit/element/search/script.js, with 106 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/browser/script.js, with 297 of them.

## Cognitive

SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: none has a gap open right now. They are not failing tests.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
