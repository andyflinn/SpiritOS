# Info and Measurements on ubuntu

Measurements were taken on **Wednesday, December 2, 2026, 17:53 UTC** for repository commit **1b8e0eac8**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-42-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,415 members with every stream full, and up to 11,925 idle ones.
- A SpiritOS node at rest uses 84 MB of RAM.
- A call to a node on its own machine answers in 0.8 ms, the slowest in 2.9 ms.
- A card request through a relay takes 16.7 ms, the slowest 57.3 ms; sealing and signing take 0.6 ms of it.
- One relay, given one full core of this machine, could carry about 565 requests a second (1.8 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 3.8 s | 397 ms | 4 ms | 8.6 ms | 1.3 ms | 7.3 ms | 2.4 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 3.8 s | 75 ms | 4 ms | 6.7 ms | 1.3 ms | 5.3 ms | 2.3 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 5.1 s | 392 ms | 3 ms | 8.8 ms | 2 ms | 6.8 ms | 2.3 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 6.7 s | 1241 ms | 3 ms | 18.5 ms | 4.1 ms | 14.4 ms | 2 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 12.2 s | 2245 ms | 3 ms | 38 ms | 10.6 ms | 27.5 ms | 1.8 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 7.7 s | 467 ms | 3 ms | 18 ms | 3.3 ms | 14.6 ms | 1.9 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 8.8 s | 797 ms | 3 ms | 18.1 ms | 3.1 ms | 15 ms | 1.8 ms | 0 |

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

- The product tree, right now, has 369 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 81 of them.
- The leading test suite contributing to the error count is spirit/element/test/search-child-browser.js, with 96 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
