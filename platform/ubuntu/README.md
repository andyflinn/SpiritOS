# Info and Measurements on ubuntu

Measurements were taken on **Thursday, December 3, 2026, 00:27 UTC** for repository commit **7d0d17986**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-42-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,492 members with every stream full, and up to 14,096 idle ones.
- A SpiritOS node at rest uses 84 MB of RAM.
- A call to a node on its own machine answers in 0.8 ms, the slowest in 2.8 ms.
- A card request through a relay takes 16.9 ms, the slowest 44.4 ms; sealing and signing take 0.6 ms of it.
- One relay, given one full core of this machine, could carry about 548 requests a second (1.8 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 3.4 s | 37 ms | 4 ms | 5.5 ms | 0.7 ms | 4.8 ms | 2.4 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 3.8 s | 36 ms | 4 ms | 6.6 ms | 1 ms | 5.5 ms | 2.4 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.5 s | 49 ms | 4 ms | 6.8 ms | 0.9 ms | 5.9 ms | 2.4 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 4.6 s | 53 ms | 3 ms | 7.4 ms | 0.9 ms | 6.5 ms | 2 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 5.5 s | 64 ms | 3 ms | 8.9 ms | 1.2 ms | 7.7 ms | 1.8 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 6.3 s | 66 ms | 3 ms | 10.2 ms | 1.3 ms | 8.9 ms | 1.9 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 7.9 s | 466 ms | 3 ms | 14.3 ms | 1.9 ms | 12.4 ms | 1.8 ms | 0 |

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

- The product tree, right now, has 262 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 79 of them.
- The leading test suite contributing to the error count is spirit/app/testicle/element/test/script.js, with 79 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
