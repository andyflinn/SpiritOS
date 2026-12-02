# The general tests

**Written Wednesday, December 2, 2026, 23:15 UTC by publishData at `7d0d17986`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.3 s | 0.1 s | 0.2 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.4 s | 0.1 s | 0.2 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.5 s | 0.2 s | 0.2 s | 18 | 0 | 0 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 0.8 s | 0.1 s | 0.2 s | 185 | ❌ 12 | 0.061 |
| ❌ `spirit/element/test/search-child-general.js` | 41 | 5.6 s | 0.5 s | 2.7 s | 571 | ❌ 3 | 0.005 |
| ❌ `spirit/testicle/run/browser/script.js` | 171 | 18 s | 0.1 s | 2.1 s | 2579 | ❌ 26 | 0.01 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 100 s | 100 s | 100 s | 19 | ❌ 5 | 0.208 |
| ❌ `spirit/testicle/run/none/script.js` | 19 | 7.5 s | 0.5 s | 1.9 s | 1152 | ❌ 20 | 0.017 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
