# Info and Measurements on windows

Measurements were taken on **Friday, December 4, 2026, 15:09 UTC** for repository commit **7c2a2b5f0**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,949 members with every stream full, and up to 5,918 idle ones.
- A SpiritOS node at rest uses 99 MB of RAM.
- A call to a node on its own machine answers in 16.2 ms, the slowest in 30.7 ms.
- A card request through a relay takes 30.8 ms, the slowest 68.7 ms; sealing and signing take 1.1 ms of it.
- One relay, given one full core of this machine, could carry about 118 requests a second (8.5 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 6.8 s | 66 ms | 11 ms | 14.1 ms | 1.8 ms | 12.3 ms | 9.2 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 7.8 s | 106 ms | 10 ms | 16.7 ms | 1.9 ms | 14.9 ms | 9.3 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 7.2 s | 266 ms | 11 ms | 16.4 ms | 2.1 ms | 14.3 ms | 8.2 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 8.2 s | 199 ms | 10 ms | 20.2 ms | 1.9 ms | 18.4 ms | 7.8 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 8.2 s | 128 ms | 11 ms | 22.2 ms | 2.4 ms | 19.8 ms | 8.2 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 9.6 s | 224 ms | 10 ms | 27.1 ms | 2.3 ms | 24.8 ms | 8.4 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 11.2 s | 307 ms | 11 ms | 35.1 ms | 2.8 ms | 32.3 ms | 8.5 ms | 0 |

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

- The product tree, right now, has 301 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/icons/engine/script.js, with 40 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 44 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
