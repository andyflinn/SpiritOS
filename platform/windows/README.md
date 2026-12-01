# Info and Measurements on windows

Measurements were taken on **Tuesday, December 1, 2026, 15:15 UTC** for repository commit **a41700170**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,895 members with every stream full, and up to 5,436 idle ones.
- A SpiritOS node at rest uses 99 MB of RAM.
- A call to a node on its own machine answers in 8.1 ms, the slowest in 17.4 ms.
- A card request through a relay takes 24.7 ms, the slowest 47.3 ms; sealing and signing take 1.1 ms of it.

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Refused |
|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 4.9 s | 32 ms | 5 ms | 7.1 ms | 1 ms | 6.1 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 4.5 s | 49 ms | 5 ms | 6.6 ms | 0.8 ms | 5.8 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.9 s | 55 ms | 5 ms | 6.7 ms | 0.9 ms | 5.7 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 5.2 s | 42 ms | 4 ms | 8.5 ms | 0.9 ms | 7.6 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 5.6 s | 123 ms | 4 ms | 9.5 ms | 1.1 ms | 8.4 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 6.4 s | 207 ms | 4 ms | 10.7 ms | 1.1 ms | 9.6 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 7.3 s | 206 ms | 4 ms | 11.7 ms | 1.5 ms | 10.2 ms | 0 |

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

- The product tree, right now, has 19 outstanding issues in the test database.
- The leading module responsible for that count is spirit/relay/processor/script.js, with 17 of them.
- The leading test suite contributing to the error count is spirit/relay/processor/test/script.js, with 17 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
