# Info and Measurements on wsl

Measurements were taken on **Friday, December 4, 2026, 15:08 UTC** for repository commit **7c2a2b5f0**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 6.18.33.2-microsoft-standard-WSL2
- **Node.js Version**: v24.21.0
- **Total RAM**: 56,084 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,061 members with every stream full, and up to 6,693 idle ones.
- A SpiritOS node at rest uses 122 MB of RAM.
- A call to a node on its own machine answers in 1.4 ms, the slowest in 3.9 ms.
- A card request through a relay takes 22.8 ms, the slowest 38.5 ms; sealing and signing take 0.9 ms of it.
- One relay, given one full core of this machine, could carry about 182 requests a second (5.5 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 4.3 s | 22 ms | 7 ms | 8.9 ms | 1.2 ms | 7.7 ms | 6.9 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 4.6 s | 43 ms | 7 ms | 9.4 ms | 1.1 ms | 8.3 ms | 6.2 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.8 s | 32 ms | 6 ms | 9.9 ms | 1.1 ms | 8.8 ms | 5.9 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 5.1 s | 54 ms | 6 ms | 11.4 ms | 1.1 ms | 10.3 ms | 5.4 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 6.4 s | 559 ms | 6 ms | 16 ms | 2.2 ms | 13.8 ms | 5.6 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 6.1 s | 46 ms | 6 ms | 13.5 ms | 1.1 ms | 12.4 ms | 5.3 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 7 s | 55 ms | 7 ms | 15.2 ms | 1.3 ms | 13.9 ms | 5.5 ms | 0 |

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

- The product tree, right now, has 138 outstanding issues in the test database.
- The leading module responsible for that count is spirit/element/codeMirror.js, with 20 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 44 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
