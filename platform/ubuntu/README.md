# Info and Measurements on ubuntu

Measurements were taken on **Tuesday, December 1, 2026, 09:25 UTC** for repository commit **6016cb5de**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 7.0.0-42-generic
- **Node.js Version**: v22.23.3
- **Total RAM**: 7,274 MB
- **CPU**: Intel(R) Core(TM) i5-8500 CPU @ 3.00GHz, 6 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 2,348 members with every stream full, and up to 10,332 idle ones.
- A SpiritOS node at rest uses 86 MB of RAM.
- A call to a node on its own machine answers in 0.8 ms, the slowest in 2.6 ms.
- A card request through a relay takes 276.2 ms, the slowest 392.1 ms; sealing and signing take 0.6 ms of it.
- Two pairs posting at once through a relay, 100 card requests each, take 32.8 s; three members each posting 50 to both others take 31.9 s; 0 posts refused.
- The product tree, right now, has 233 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/element/script.js, with 87 of them.
- The leading test suite contributing to the error count is spirit/app/testicle/element/test/script.js, with 86 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
