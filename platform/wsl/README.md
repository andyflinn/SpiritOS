# Info and Measurements on wsl

Measurements were taken on **Tuesday, December 1, 2026, 13:50 UTC** for repository commit **fdda6108f**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 6.18.33.2-microsoft-standard-WSL2
- **Node.js Version**: v24.21.0
- **Total RAM**: 56,084 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,034 members with every stream full, and up to 6,334 idle ones.
- A SpiritOS node at rest uses 123 MB of RAM.
- A call to a node on its own machine answers in 0.9 ms, the slowest in 2.9 ms.
- A card request through a relay takes 19 ms, the slowest 32.7 ms; sealing and signing take 0.9 ms of it.

Through one relay, a request:

| Round | Per-sender | Total | Runtime | Slowest | Fastest | Average | Wait | Flight | Refused |
|---|---|---|---|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 180 | 3.6 s | 22 ms | 4 ms | 6.2 ms | 0.9 ms | 5.3 ms | 0 |
| ✅ 2 pairs at once | 180 | 360 | 3.8 s | 20 ms | 4 ms | 6.2 ms | 0.9 ms | 5.3 ms | 0 |
| ❌ 3 pairs at once | 180 | 540 | 4.1 s | 40 ms | 4 ms | 6.5 ms | 0.9 ms | 5.6 ms | ❌ 60 |
| ❌ 3 nodes each to all the others | 180 | 540 | 4.2 s | 33 ms | 4 ms | 7.3 ms | 0.8 ms | 6.5 ms | ❌ 180 |
| ❌ 4 nodes each to all the others | 180 | 720 | 4.7 s | 36 ms | 4 ms | 7.7 ms | 0.8 ms | 6.9 ms | ❌ 309 |
| ❌ 5 nodes each to all the others | 180 | 900 | 5.1 s | 34 ms | 4 ms | 7.6 ms | 0.8 ms | 6.8 ms | ❌ 360 |
| ❌ 6 nodes each to all the others | 180 | 1,080 | 5.8 s | 31 ms | 4 ms | 8.2 ms | 1 ms | 7.3 ms | ❌ 488 |

- The product tree, right now, has 170 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/engine/script.js, with 26 of them.
- The leading test suite contributing to the error count is spirit/app/desk/element/desk/test/script.js, with 26 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
