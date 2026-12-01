# Info and Measurements on windows

Measurements were taken on **Tuesday, December 1, 2026, 15:44 UTC** for repository commit **5da5242f5**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,933 members with every stream full, and up to 5,759 idle ones.
- A SpiritOS node at rest uses 100 MB of RAM.
- A call to a node on its own machine answers in 15.1 ms, the slowest in 19 ms.
- A card request through a relay takes 22.1 ms, the slowest 54.5 ms; sealing and signing take 1.1 ms of it.

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Refused |
|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 4.8 s | 141 ms | 5 ms | 7.8 ms | 1.3 ms | 6.5 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 4.7 s | 181 ms | 5 ms | 7.2 ms | 1.1 ms | 6 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.9 s | 94 ms | 4 ms | 6.7 ms | 0.9 ms | 5.8 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 5.3 s | 88 ms | 4 ms | 9.2 ms | 1.2 ms | 8 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 5.9 s | 102 ms | 4 ms | 10.4 ms | 1.3 ms | 9 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 6.8 s | 255 ms | 4 ms | 12.3 ms | 1.7 ms | 10.6 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 8.3 s | 302 ms | 4 ms | 16.6 ms | 2.7 ms | 13.9 ms | 0 |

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

- The product tree, right now, has 469 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/desk/element/deskDetails/script.js, with 76 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 82 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
