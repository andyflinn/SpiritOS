# The general tests

**Written Thursday, December 3, 2026, 00:25 UTC by publishData at `7d0d17986`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.1 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.2 s | 0.1 s | 0.1 s | 18 | 0 | 0 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 8.9 s | 0.1 s | 0.3 s | 179 | ❌ 51 | 0.222 |
| ❌ `spirit/element/test/search-child-general.js` | 2 | 0.7 s | 0.3 s | 0.5 s | 28 | ❌ 2 | 0.067 |
| ❌ `spirit/testicle/run/browser/script.js` | 174 | 15 s | 0.1 s | 1.8 s | 2589 | ❌ 26 | 0.01 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 89 s | 89 s | 89 s | 19 | ❌ 5 | 0.208 |
| ❌ `spirit/testicle/run/none/script.js` | 19 | 4.7 s | 0.9 s | 2.5 s | 185 | ❌ 38 | 0.17 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
