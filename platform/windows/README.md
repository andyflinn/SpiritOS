# Info and Measurements on windows

Measurements were taken on **Friday, December 11, 2026, 04:36 UTC**, by **Andy Flinn, the Monster**, for repository commit **f5f43de5a**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,839 members with every stream full, and up to 5,706 idle ones.
- A SpiritOS node at rest uses 107 MB of RAM.
- A call to a node on its own machine answers in 15.3 ms, the slowest in 20.9 ms.
- A card request through a relay takes 24.6 ms, the slowest 142.9 ms; sealing and signing take 1.2 ms of it.
- One relay, given one full core of this machine, could carry about 443 requests a second (2.3 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 5.4 s | 207 ms | 5 ms | 8.5 ms | 1.1 ms | 7.4 ms | 3.4 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 5.5 s | 63 ms | 4 ms | 6.8 ms | 1.1 ms | 5.7 ms | 2.4 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 14.1 s | 1836 ms | 5 ms | 30.5 ms | 7.7 ms | 22.8 ms | 3.1 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 9.9 s | 397 ms | 4 ms | 19.1 ms | 3.8 ms | 15.2 ms | 3 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 9.1 s | 225 ms | 4 ms | 14.7 ms | 2.4 ms | 12.2 ms | 2.4 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 9.6 s | 211 ms | 4 ms | 13.6 ms | 1.7 ms | 12 ms | 2.4 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 11.1 s | 251 ms | 4 ms | 14.5 ms | 1.9 ms | 12.5 ms | 2.3 ms | 0 |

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

- The product tree, right now, has 190 outstanding issues in the test database.
- The leading module responsible for that count is spirit/element/panel/script.js, with 14 of them.
- The leading test suite contributing to the error count is spirit/element/test/search-child-browser.js, with 92 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
