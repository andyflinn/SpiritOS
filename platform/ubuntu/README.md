# Info and Measurements on ubuntu

Measurements were taken on **Tuesday, December 1, 2026, 15:32 UTC** for repository commit **26be81590**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-42-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,334 members with every stream full, and up to 10,127 idle ones.
- A SpiritOS node at rest uses 83 MB of RAM.
- A call to a node on its own machine answers in 0.8 ms, the slowest in 2.6 ms.
- A card request through a relay takes 16.5 ms, the slowest 37.1 ms; sealing and signing take 0.6 ms of it.

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Refused |
|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 3.7 s | 370 ms | 4 ms | 7.6 ms | 0.7 ms | 6.9 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 3.7 s | 85 ms | 4 ms | 6.3 ms | 1 ms | 5.3 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.6 s | 105 ms | 4 ms | 7.5 ms | 0.9 ms | 6.5 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 5.2 s | 154 ms | 3 ms | 11.7 ms | 1.5 ms | 10.2 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 5.3 s | 97 ms | 3 ms | 9.1 ms | 1.3 ms | 7.9 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 9.6 s | 1336 ms | 3 ms | 24.9 ms | 3.3 ms | 21.7 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 7.1 s | 346 ms | 3 ms | 11.6 ms | 1.6 ms | 10 ms | 0 |

<sub>Round: who sends at the same time.</sub><br>
<sub>Per-sender: requests each sender sends.</sub><br>
<sub>Total: requests in the round, all senders together.</sub><br>
<sub>Runtime: the round whole, first request out to last answer in, in seconds.</sub><br>
<sub>Slowest: the longest one request took, from entering its node's queue to its answer, from the senders' own log, in milliseconds.</sub><br>
<sub>Fastest: the shortest one request took, measured the same way, in milliseconds.</sub><br>
<sub>Average: the mean of all the round's requests, measured the same way, in milliseconds.</sub><br>
<sub>Wait: on average, how long a request sat in its own node's queue before it left, in milliseconds.</sub><br>
<sub>Flight: on average, from leaving to its answer, so Average less Wait, in milliseconds.</sub><br>
<sub>Refused: requests the relay turned away, or that needed a second try.</sub><br>

- The product tree, right now, has 233 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 87 of them.
- The leading test suite contributing to the error count is spirit/app/testicle/element/test/script.js, with 86 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
