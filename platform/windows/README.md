# Info and Measurements on windows

Measurements were taken on **Tuesday, December 1, 2026, 09:23 UTC** for repository commit **3ac1eca81**

## The Machine the Measurements come from

- **OS/Platform**: Windows_NT (win32)
- **OS Version**: 10.0.26200
- **Node.js Version**: v24.20.0
- **Total RAM**: 114,383 MB
- **CPU**: Intel(R) Xeon(R) Gold 6234 CPU @ 3.30GHz, 32 cores
- **Architecture**: x64

## Summary

- A SpiritOS relay given 512 MB of RAM serves at least 1,914 members with every stream full, and up to 5,728 idle ones.
- A SpiritOS node at rest uses 100 MB of RAM.
- A call to a node on its own machine answers in 15.7 ms, the slowest in 16.8 ms.
- A card request through a relay takes 286 ms, the slowest 540.6 ms; sealing and signing take 1.1 ms of it.
- Two pairs posting at once through a relay, 100 card requests each, take 46 s; three members each posting 50 to both others take 72.2 s; 0 posts refused.
- The product tree, right now, has 417 outstanding issues in the test database.
- The leading module responsible for that count is spirit/app/file/element/script.js, with 59 of them.
- The leading test suite contributing to the error count is spirit/app/file/element/test/script.js, with 59 of them.

## Details

- [The test state](testState.md)
- [What a member costs a relay](relayMemory.md)
- [The general tests](generalTests.md)
- [The own suites](ownSuites.md)
