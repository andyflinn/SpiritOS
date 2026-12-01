# Info and Measurements on ubuntu

Measurements were taken on **Tuesday, December 1, 2026, 13:51 UTC** for repository commit **aadd28698**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-42-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,349 members with every stream full, and up to 10,448 idle ones.
- A SpiritOS node at rest uses 84 MB of RAM.
- A call to a node on its own machine answers in 0.8 ms, the slowest in 2.6 ms.
- A card request through a relay takes 16.5 ms, the slowest 35.5 ms; sealing and signing take 0.6 ms of it.

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Refused |
|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 3.6 s | 40 ms | 4 ms | 6 ms | 1.2 ms | 4.8 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 3.7 s | 42 ms | 4 ms | 6.1 ms | 0.9 ms | 5.2 ms | 0 |
| ❌ 3 pairs at once | 180 | 540 | 4.3 s | 42 ms | 4 ms | 6.9 ms | 1.2 ms | 5.7 ms | ❌ 60 |
| ❌ 3 nodes each to all the others | 180 | 540 | 4.6 s | 43 ms | 3 ms | 8.4 ms | 1.4 ms | 7.1 ms | ❌ 180 |
| ❌ 4 nodes each to all the others | 180 | 720 | 8 s | 1511 ms | 3 ms | 27.1 ms | 1.3 ms | 25.8 ms | ❌ 309 |
| ❌ 5 nodes each to all the others | 180 | 900 | 6.1 s | 313 ms | 3 ms | 9.3 ms | 1.7 ms | 7.5 ms | ❌ 358 |
| ❌ 6 nodes each to all the others | 180 | 1,080 | 7.5 s | 439 ms | 3 ms | 14 ms | 1.3 ms | 12.7 ms | ❌ 436 |

- The product tree, right now, has 233 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 87 of them.
- The leading test suite contributing to the error count is spirit/app/testicle/element/test/script.js, with 86 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
