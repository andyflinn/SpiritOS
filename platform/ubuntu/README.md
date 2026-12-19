# Info and Measurements on ubuntu

Measurements were taken on **Saturday, December 19, 2026, 20:03 UTC**, by **andy-ubuntu**, for repository commit **ad541bc53**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-48-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,373 members with every stream full, and up to 13,564 idle ones.
- A SpiritOS node at rest uses 95 MB of RAM.
- A call to a node on its own machine answers in 0.9 ms, the slowest in 3.1 ms.
- A card request through a relay takes 26 ms, the slowest 58.6 ms; sealing and signing take 0.6 ms of it.
- One relay, given one full core of this machine, could carry about 396 requests a second (2.5 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 5.2 s | 61 ms | 4 ms | 6.3 ms | 1.3 ms | 5 ms | 4.1 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 5.9 s | 99 ms | 3 ms | 6.4 ms | 0.8 ms | 5.7 ms | 3.5 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 7.7 s | 212 ms | 3 ms | 9.8 ms | 2.4 ms | 7.5 ms | 3.2 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 8 s | 122 ms | 3 ms | 12.1 ms | 1.3 ms | 10.8 ms | 3 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 9.2 s | 386 ms | 3 ms | 13.8 ms | 2.1 ms | 11.6 ms | 2.7 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 10.5 s | 307 ms | 3 ms | 14.4 ms | 1.5 ms | 12.9 ms | 2.7 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 12.7 s | 452 ms | 3 ms | 19.5 ms | 2.9 ms | 16.6 ms | 2.5 ms | 0 |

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

- The product tree, right now, has 736 outstanding issues in the test database.
- The leading module responsible for that count is spirit/element/search/contact/detail/script.js, with 71 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 381 of them.

## Cognitive

SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: none has a gap open right now. They are not failing tests.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
