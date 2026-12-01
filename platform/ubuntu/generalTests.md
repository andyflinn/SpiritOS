# The general tests

**Written Tuesday, December 1, 2026, 15:30 UTC by publishData at `26be81590`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.1 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ❌ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.2 s | 0.1 s | 0.1 s | 12 | ❌ 6 | 0.333 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 109 s | 0 s | 2.3 s | 179 | ❌ 9 | 0.048 |
| ❌ `spirit/element/test/search-child-general.js` | 2 | 0.3 s | 0.3 s | 0.3 s | 26 | ❌ 2 | 0.071 |
| ❌ `spirit/testicle/run/browser/script.js` | 172 | 19 s | 0.1 s | 1.8 s | 2264 | ❌ 26 | 0.011 |
| ✅ `spirit/testicle/run/node/script.js` | 110 | 5.7 s | 0.2 s | 0.7 s | 612 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 194 | 6.9 s | 0.3 s | 2.7 s | 10572 | ❌ 30 | 0.003 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
