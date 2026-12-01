# Info and Measurements on wsl

Measurements were taken on **Tuesday, December 1, 2026, 09:23 UTC** for repository commit **3ac1eca81**

## The Machine the Measurements come from

- **OS/Platform**: Linux (linux)
- **OS Version**: 6.18.33.2-microsoft-standard-WSL2
- **Node.js Version**: v24.21.0
- **Total RAM**: 56,084 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,954 members with every stream full, and up to 5,648 idle ones.
- A SpiritOS node at rest uses 119 MB of RAM.
- A call to a node on its own machine answers in 0.9 ms, the slowest in 2.6 ms.
- A card request through a relay takes 283.9 ms, the slowest 289.3 ms; sealing and signing take 0.9 ms of it.
- Two pairs posting at once through a relay, 100 card requests each, take 28.6 s; three members each posting 50 to both others take 28.6 s; 0 posts refused.
- The product tree, right now, has 184 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/testicle/engine/script.js, with 26 of them.
- The leading test suite contributing to the error count is spirit/testicle/run/browser/script.js, with 37 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
