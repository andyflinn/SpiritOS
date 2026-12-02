# The general tests

**Written Wednesday, December 2, 2026, 17:50 UTC by publishData at `1b8e0eac8`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.1 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ❌ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.2 s | 0.1 s | 0.1 s | 12 | ❌ 6 | 0.333 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 8.4 s | 0.1 s | 0.3 s | 144 | ❌ 96 | 0.4 |
| ❌ `spirit/element/test/search-child-general.js` | 2 | 0.4 s | 0.3 s | 0.4 s | 26 | ❌ 2 | 0.071 |
| ❌ `spirit/testicle/run/browser/script.js` | 172 | 9.3 s | 0.1 s | 1.7 s | 2261 | ❌ 50 | 0.022 |
| ✅ `spirit/testicle/run/node/script.js` | 1 | 26 s | 26 s | 26 s | 24 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 18 | 4.6 s | 0.4 s | 1.7 s | 177 | ❌ 43 | 0.195 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
