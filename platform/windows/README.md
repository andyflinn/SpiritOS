# Info and Measurements on windows

Measurements were taken on **Sunday, December 20, 2026, 18:41 UTC**, by **Andy Flinn, the Monster**, for repository commit **492b10dd9**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,818 members with every stream full, and up to 6,540 idle ones.
- A SpiritOS node at rest uses 119 MB of RAM.
- A call to a node on its own machine answers in 15.2 ms, the slowest in 22.3 ms.
- A card request through a relay takes 35.8 ms, the slowest 62.4 ms; sealing and signing take 1.1 ms of it.
- One relay, given one full core of this machine, could carry about 409 requests a second (2.4 ms of its processor time per request, in the six-node round).

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Relay | Refused |
|---|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 6.4 s | 47 ms | 5 ms | 6.8 ms | 1.1 ms | 5.6 ms | 2.6 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 7 s | 101 ms | 4 ms | 7.2 ms | 1.6 ms | 5.6 ms | 2.1 ms | 0 |
| ✅ 3 pairs at once | 180 | 540 | 8.1 s | 125 ms | 4 ms | 7.2 ms | 1.1 ms | 6 ms | 2.3 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 540 | 8.7 s | 129 ms | 4 ms | 9.9 ms | 0.9 ms | 9 ms | 2.3 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 720 | 9.8 s | 150 ms | 4 ms | 11.3 ms | 0.9 ms | 10.3 ms | 2.6 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 900 | 11.2 s | 218 ms | 4 ms | 12 ms | 1 ms | 11 ms | 2.4 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1,080 | 12.6 s | 215 ms | 4 ms | 13.6 ms | 1.8 ms | 11.8 ms | 2.4 ms | 0 |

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

- The product tree, right now, has 39 outstanding issues in the test database.
- The leading module responsible for that count is spirit/testicle/test/browser/pageRules/script.js, with 13 of them.
- The leading test suite contributing to the error count is spirit/testicle/test/browser/pageRules/test/script.js, with 13 of them.

## Cognitive

SpiritOS also runs cognitive checks, a language model reading its scripts against their documentation: 653 of them have gaps open right now, listed in [the test state](testState.md#cognitive). They are not failing tests.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
