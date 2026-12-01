# Info and Measurements on ubuntu

Measurements were taken on **Tuesday, December 1, 2026, 13:08 UTC** for repository commit **4c0c8ed85**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-42-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,307 members with every stream full, and up to 9,694 idle ones.
- A SpiritOS node at rest uses 87 MB of RAM.
- A call to a node on its own machine answers in 0.8 ms, the slowest in 2.8 ms.
- A card request through a relay takes 277 ms, the slowest 547.6 ms; sealing and signing take 0.6 ms of it.

Through one relay, a request:

| round | requests a sender | slowest | fastest | average | refused |
|---|---|---|---|---|---|
| ✅ 1 pair at once | 180 | 905.8 ms | 274.2 ms | 289.6 ms | 0 |
| ✅ 2 pairs at once | 180 | 1017 ms | 274.1 ms | 297.8 ms | 0 |
| ✅ 3 pairs at once | 180 | 933 ms | 273.3 ms | 300 ms | 0 |
| ✅ 3 nodes each to all the others | 180 | 1020.7 ms | 273.1 ms | 293.4 ms | 0 |
| ✅ 4 nodes each to all the others | 180 | 765 ms | 273.5 ms | 314.5 ms | 0 |
| ✅ 5 nodes each to all the others | 180 | 1043.8 ms | 274.1 ms | 337.8 ms | 0 |
| ✅ 6 nodes each to all the others | 180 | 1846.1 ms | 273.4 ms | 353.9 ms | 0 |

- The product tree, right now, has 233 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 87 of them.
- The leading test suite contributing to the error count is spirit/app/testicle/element/test/script.js, with 86 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
