# Info and Measurements on wsl

Measurements were taken on **Sunday, December 6, 2026, 22:08 UTC** for repository commit **ae53e15fb**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 6.18.33.2-microsoft-standard-WSL2
- **Node.js Version**: v24.21.0
- **Total RAM**: 56,084 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,023 members with every stream full, and up to 6,379 idle ones.
- A SpiritOS node at rest uses 123 MB of RAM.
- A call to a node on its own machine answers in 0.9 ms, the slowest in 4.5 ms.
- A card request through a relay takes 19.3 ms, the slowest 34.6 ms; sealing and signing take 1 ms of it.
- One relay, given one full core of this machine, could carry about 295 requests a second (3.4 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 3.5 s | 33 ms | 4 ms | 6 ms | 0.8 ms | 5.1 ms | 4.1 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 3.7 s | 23 ms | 4 ms | 5.9 ms | 0.8 ms | 5.2 ms | 3.8 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.7 s | 119 ms | 4 ms | 7.5 ms | 1 ms | 6.6 ms | 4 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 5 s | 463 ms | 4 ms | 9.6 ms | 0.8 ms | 8.9 ms | 3.5 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 4.9 s | 40 ms | 4 ms | 8.1 ms | 0.9 ms | 7.1 ms | 3.3 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 5.6 s | 32 ms | 4 ms | 8.7 ms | 0.9 ms | 7.8 ms | 3.3 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 6.5 s | 32 ms | 4 ms | 8.9 ms | 0.9 ms | 8 ms | 3.4 ms | 0 |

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

- The product tree, right now, has 194 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/publishData/measure/script.js, with 19 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 79 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
