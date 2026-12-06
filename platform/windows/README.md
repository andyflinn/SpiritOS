# Info and Measurements on windows

Measurements were taken on **Sunday, December 6, 2026, 22:10 UTC** for repository commit **ae53e15fb**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,909 members with every stream full, and up to 5,621 idle ones.
- A SpiritOS node at rest uses 103 MB of RAM.
- A call to a node on its own machine answers in 15.3 ms, the slowest in 17.1 ms.
- A card request through a relay takes 25.4 ms, the slowest 65.2 ms; sealing and signing take 1.1 ms of it.
- One relay, given one full core of this machine, could carry about 528 requests a second (1.9 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 5.2 s | 43 ms | 5 ms | 7.4 ms | 1 ms | 6.4 ms | 3 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 5.1 s | 175 ms | 4 ms | 6.9 ms | 1.6 ms | 5.3 ms | 2.4 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 4.9 s | 80 ms | 4 ms | 6.3 ms | 0.7 ms | 5.6 ms | 2 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 5.5 s | 156 ms | 4 ms | 10.1 ms | 1 ms | 9.1 ms | 2.1 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 5.9 s | 203 ms | 4 ms | 10 ms | 0.8 ms | 9.2 ms | 1.8 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 7.1 s | 339 ms | 4 ms | 12.5 ms | 2.2 ms | 10.2 ms | 2 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 8.2 s | 283 ms | 4 ms | 14.8 ms | 1.9 ms | 12.9 ms | 1.9 ms | 0 |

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

- The product tree, right now, has 328 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/icons/element/script.js, with 31 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/none/script.js, with 81 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
